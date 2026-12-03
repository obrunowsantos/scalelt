// Agente diário do Scalelt: pesquisa a Biblioteca de Anúncios, agrupa por oferta,
// mede escala (anúncios ativos, tempo no ar, duplicação de criativos) e grava data/*.json.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTRIES, NICHES, SCROLLS_PER_SEARCH, DETAIL_PER_COUNTRY, MIN_OFFERS, MAX_OFFERS, GENERIC_DOMAINS, INFO_EXTRA, INFO_KEYWORDS, CHECKOUTS, INFO_CHECKOUTS } from './config.mjs';
import { searchUrl, pageUrl, adUrl, loadLibrary } from './adlibrary.mjs';
import { enrich } from './ai.mjs';
import { buildAll } from './build-all.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
fs.mkdirSync(DATA, { recursive: true });

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const countries = args.countries ? COUNTRIES.filter((c) => args.countries.split(',').includes(c.code)) : COUNTRIES;
const nicheNames = args.niches ? Object.keys(NICHES).filter((n) => args.niches.split(',').includes(n)) : Object.keys(NICHES);
const kwOverride = args.kw ? Number(args.kw) : null;

const now = new Date();
const today = new Date(now.getTime() - 3 * 3600e3).toISOString().slice(0, 10); // dia em horário de Brasília
const dayOfYear = Math.floor((now - new Date(now.getUTCFullYear(), 0, 0)) / 864e5);
const nowSec = Math.floor(now / 1000);
const daysSince = (s) => (s ? Math.max(0, Math.round((nowSec - s) / 86400)) : 0);

const checkoutOf = (url) => { const u = (url || '').toLowerCase(); for (const [k, v] of Object.entries(CHECKOUTS)) if (u.includes(k)) return v; return ''; };
const INFO_RE = /\b(curso|cursos|e-?book|aula|aulas|masterclass|mentoria|m[ée]todo|treinamento|apostila|webin[aá]r(io)?|workshop|imers[aã]o|course|class|training|program|guide|workbook|clase|gu[ií]a|formaci[oó]n|desaf[ií]o|challenge|receit[aá]rio|recetario|pdf)\b/i;
// genérico = vazio, não parece domínio ("WhatsApp", "Saiba mais") ou é rede social/marketplace/checkout
const isGeneric = (d) => {
  d = (d || '').toLowerCase().trim();
  return !d || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) || GENERIC_DOMAINS.some((g) => d === g || d.endsWith('.' + g));
};

function keywordsFor(niche, lang, kwPerNiche) {
  const list = NICHES[niche][lang] || [];
  if (!list.length) return [];
  const picks = [list[0]];
  if (kwPerNiche > 1 && list.length > 1) picks.push(list[1 + (dayOfYear % (list.length - 1))]);
  return picks;
}

// nichos do dia para o país: todos, ou um bloco em rodízio quando o país tem nichesPerDay
function nichesFor(c) {
  const n = c.nichesPerDay;
  if (!n || n >= nicheNames.length || args.niches) return nicheNames;
  const startAt = (dayOfYear * n + COUNTRIES.findIndex((x) => x.code === c.code) * n) % nicheNames.length; // cada país começa num ponto diferente
  return Array.from({ length: n }, (_, i) => nicheNames[(startAt + i) % nicheNames.length]);
}

function browserPath() {
  if (process.env.BROWSER_PATH) return process.env.BROWSER_PATH;
  const brave = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'BraveSoftware/Brave-Browser/Application/brave.exe');
  if (brave && fs.existsSync(brave)) return brave;
  return undefined; // usa o Chromium instalado pelo playwright (CI)
}

function score(o) {
  const a = Math.min(1, Math.log10(o.activeAds + 1) / Math.log10(300));
  const d = Math.min(1, o.daysRunning / 120);
  const x = Math.min(1, Math.log10(o.maxDupes + 1) / Math.log10(50));
  return Math.round(55 * a + 30 * d + 15 * x);
}

async function main() {
  const t0 = Date.now();
  const browser = await chromium.launch({ headless: true, executablePath: browserPath(), args: ['--disable-blink-features=AutomationControlled'] });
  const ctx = await browser.newContext({
    locale: 'pt-BR', viewport: { width: 1366, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  await ctx.route(/\.(woff2?|ttf)(\?|$)/, (r) => r.abort());
  const page = await ctx.newPage();

  const groups = new Map();
  let searches = 0, blockedCount = 0;

  async function search(c, niche, kw, info = false) {
    searches++;
    let res;
    try { res = await loadLibrary(page, searchUrl(c.code, kw), SCROLLS_PER_SEARCH); }
    catch (e) { console.log(`  ! ${c.code} "${kw}": ${e.message}`); return; }
    if (res.blocked) blockedCount++;
    console.log(`${c.code} · ${info ? 'Infoproduto' : niche} · "${kw}" → ${res.ads.length} anúncios (${res.count ?? '?'} no total)`);
    for (const ad of res.ads) {
      const dom = !isGeneric(ad.domain) ? ad.domain.toLowerCase() : !isGeneric(ad.caption) ? ad.caption.toLowerCase() : '';
      const key = `${c.code}:${dom || 'p' + ad.pageId}`;
      let g = groups.get(key);
      if (!g) groups.set(key, (g = { key, country: c.code, domain: dom, niches: {}, keywords: new Set(), pages: new Map(), ads: new Map(), info: false }));
      if (niche) g.niches[niche] = (g.niches[niche] || 0) + 1;
      if (info) g.info = true;
      g.keywords.add(kw);
      if (!g.pages.has(ad.pageId)) g.pages.set(ad.pageId, { id: ad.pageId, name: ad.pageName, likes: ad.pageLikes, pic: ad.pagePic, uri: ad.pageUri, dupes: 0 });
      g.pages.get(ad.pageId).dupes += ad.dupes;
      g.ads.set(ad.id, ad);
    }
  }

  for (const c of countries) {
    for (const niche of nichesFor(c)) for (const kw of keywordsFor(niche, c.lang, kwOverride ?? c.kw ?? 1)) await search(c, niche, kw);
    if (!('noinfo' in args)) {
      const list = INFO_KEYWORDS[c.lang] || [];
      const n = Math.min(list.length, kwOverride ?? 2);
      for (let i = 0; i < n; i++) await search(c, null, list[(dayOfYear * n + i) % list.length], true);
    }
  }
  if (searches && blockedCount === searches) throw new Error('A Meta bloqueou todas as buscas (pediu login). Tente rodar localmente.');

  // pré-ranking para decidir quem recebe a contagem exata de anúncios ativos
  const pre = (g) => {
    const ads = [...g.ads.values()];
    const dupes = ads.reduce((s, a) => s + a.dupes, 0);
    const oldest = Math.max(...ads.map((a) => daysSince(a.start)));
    return dupes + ads.length * 2 + Math.min(oldest, 120) / 6;
  };
  const byCountry = {};
  for (const g of groups.values()) (byCountry[g.country] ||= []).push(g);

  for (const [code, list] of Object.entries(byCountry)) {
    list.sort((a, b) => pre(b) - pre(a));
    const chosen = [];
    const mainNiche = (g) => Object.entries(g.niches).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Outro';
    for (const n of nicheNames) { const best = list.find((g) => mainNiche(g) === n && !chosen.includes(g)); if (best && pre(best) >= 4) chosen.push(best); }
    for (const g of list.filter((g) => g.info).slice(0, 4)) if (!chosen.includes(g)) chosen.push(g);
    let extra = 0;
    for (const g of list) { if (extra >= DETAIL_PER_COUNTRY) break; if (!chosen.includes(g)) { chosen.push(g); extra++; } }
    for (const g of chosen) {
      const pages = [...g.pages.values()].sort((a, b) => b.dupes - a.dupes).slice(0, 2);
      let total = 0, ok = false;
      for (const p of pages) {
        try {
          const res = await loadLibrary(page, pageUrl(code, p.id), 1, p.id);
          if (typeof res.count === 'number') { total += res.count; ok = true; }
          for (const ad of res.ads) if (!g.ads.has(ad.id)) g.ads.set(ad.id, ad);
          console.log(`  ${code} página "${p.name}" → ${res.count ?? '?'} anúncios ativos`);
        } catch (e) { console.log(`  ! página ${p.id}: ${e.message}`); }
      }
      if (ok) g.exactActive = total;
    }
  }
  await browser.close();

  // monta as ofertas
  let offers = [...groups.values()].map((g) => {
    const ads = [...g.ads.values()];
    const sorted = ads.sort((a, b) => b.dupes - a.dupes || (a.start || 0) - (b.start || 0));
    const pages = [...g.pages.values()].sort((a, b) => b.dupes - a.dupes);
    const main = pages[0];
    const niche = Object.entries(g.niches).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Outro';
    const checkout = ads.map((a) => checkoutOf(a.link) || checkoutOf(a.caption)).find(Boolean) || '';
    const infoText = ads.slice(0, 6).map((a) => `${a.title} ${a.body} ${a.cta}`).join(' ');
    const est = ads.reduce((s, a) => s + a.dupes, 0);
    const o = {
      key: g.key, country: g.country, niche, keywordNiche: niche, keywords: [...g.keywords],
      domain: g.domain || '', checkout,
      infoHint: INFO_CHECKOUTS.includes(checkout) || g.info || INFO_RE.test(infoText),
      pageName: main.name, pageId: main.id, pageLikes: main.likes, pagePic: main.pic, pageUri: main.uri,
      pagesCount: pages.length, otherPages: pages.slice(1, 4).map((p) => p.name),
      activeAds: g.exactActive ?? est, activeExact: g.exactActive != null,
      adsSeen: ads.length,
      maxDupes: Math.max(...ads.map((a) => a.dupes)),
      daysRunning: Math.max(...ads.map((a) => daysSince(a.start))),
      oldestStart: Math.min(...ads.map((a) => a.start || nowSec)),
      formats: [...new Set(ads.map((a) => a.format).filter(Boolean))],
      platforms: [...new Set(ads.flatMap((a) => a.platforms))],
      libraryUrl: pageUrl(g.country, main.id),
      landing: sorted.find((a) => a.link && !/whatsapp|facebook\.com|instagram|m\.me/.test(a.link))?.link || sorted[0]?.link || '',
      creatives: sorted.slice(0, 4).map((a) => ({
        id: a.id, url: adUrl(a.id), title: a.title, body: a.body.slice(0, 900), cta: a.cta, format: a.format,
        thumb: a.thumb, video: a.video, dupes: a.dupes, days: daysSince(a.start), link: a.link,
      })),
    };
    o.score = score(o);
    return o;
  });

  // descarta ruído: 1 anúncio só, recém-criado e sem duplicação
  offers = offers.filter((o) => o.activeAds >= 3 || o.daysRunning >= 30 || o.maxDupes >= 3);

  // seleciona por país e garante o mínimo diário
  const perCountry = Math.max(Math.ceil(MAX_OFFERS / countries.length), Math.ceil(MIN_OFFERS / countries.length) + 2);
  const pick = [];
  for (const c of countries) {
    const list = offers.filter((o) => o.country === c.code).sort((a, b) => b.score - a.score);
    const top = list.slice(0, perCountry + 4);
    const info = list.filter((o) => o.infoHint && !top.includes(o)).slice(0, INFO_EXTRA + 4);
    pick.push(...top, ...info);
  }

  // IA: nicho, resumo, promessa, gancho; tira o que não é oferta modelável
  const ai = await enrich(pick, nicheNames).catch((e) => (console.log('[ia]', e.message), null));
  for (const o of pick) o.product = INFO_CHECKOUTS.includes(o.checkout) ? 'infoproduto' : ''; // sem IA, só o checkout decide
  if (ai) {
    for (const o of pick) {
      const r = ai[o.key];
      if (!r) continue;
      if (r.niche && (nicheNames.includes(r.niche) || r.niche === 'Outro')) o.niche = r.niche;
      Object.assign(o, { summary: r.summary || '', promise: r.promise || '', hook: r.hook || '', product: r.product || o.product, isOffer: r.isOffer !== false });
    }
  }
  const isInfo = (o) => o.product === 'infoproduto' || (!ai && o.infoHint);
  let final = [];
  for (const c of countries) {
    const list = pick.filter((o) => o.country === c.code).sort((a, b) => b.score - a.score);
    const good = list.filter((o) => o.isOffer !== false);
    const fill = list.filter((o) => o.isOffer === false);
    const base = [...good, ...fill].slice(0, perCountry);
    const extra = good.filter((o) => isInfo(o) && !base.includes(o)).slice(0, INFO_EXTRA);
    final.push(...base, ...extra);
  }
  for (const o of final) delete o.infoHint;
  final.sort((a, b) => b.score - a.score);
  if (final.length < MIN_OFFERS) {
    const extra = offers.filter((o) => !final.includes(o)).sort((a, b) => b.score - a.score);
    final.push(...extra.slice(0, MIN_OFFERS - final.length));
  }

  // histórico: ofertas novas x recorrentes e variação de anúncios ativos
  const seenFile = path.join(DATA, 'seen.json');
  const seen = fs.existsSync(seenFile) ? JSON.parse(fs.readFileSync(seenFile, 'utf8')) : {};
  for (const o of final) {
    const s = seen[o.key];
    o.firstSeen = s?.firstSeen || today;
    o.timesSeen = (s?.timesSeen || 0) + (s?.lastSeen === today ? 0 : 1);
    o.prevActive = s?.lastSeen !== today ? s?.activeAds ?? null : s?.prevActive ?? null;
    o.isNew = o.firstSeen === today;
    seen[o.key] = { firstSeen: o.firstSeen, lastSeen: today, timesSeen: o.timesSeen, activeAds: o.activeAds, prevActive: o.prevActive, page: o.pageName };
  }
  final.forEach((o, i) => (o.rank = i + 1));

  const out = {
    date: today, generatedAt: now.toISOString(),
    stats: { searches, offers: final.length, adsAnalyzed: [...groups.values()].reduce((s, g) => s + g.ads.size, 0), minutes: +((Date.now() - t0) / 60000).toFixed(1), ai: !!ai },
    countries: countries.map(({ code, name }) => ({ code, name })),
    niches: nicheNames,
    offers: final,
  };
  if (args.dry) { console.log(JSON.stringify(out.stats)); return; }
  fs.writeFileSync(path.join(DATA, `${today}.json`), JSON.stringify(out));
  fs.writeFileSync(path.join(DATA, 'latest.json'), JSON.stringify(out));
  fs.writeFileSync(seenFile, JSON.stringify(seen));
  const dates = fs.readdirSync(DATA).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 10)).sort().reverse();
  fs.writeFileSync(path.join(DATA, 'index.json'), JSON.stringify({ dates }));
  buildAll();
  console.log(`\n✔ ${final.length} ofertas salvas em data/${today}.json (${out.stats.minutes} min)`);
}

main().catch((e) => { console.error('✖', e); process.exit(1); });
