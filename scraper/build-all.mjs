// Junta todos os dias (data/AAAA-MM-DD.json) em data/all.json: uma linha por oferta,
// com a versão mais recente dela, a 1ª e a última vez em que apareceu e o histórico de anúncios ativos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const KEEP_DAYS = 180; // ofertas não vistas há mais tempo saem da aba "Todas"

export function buildAll() {
  const dates = fs.readdirSync(DATA).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 10)).sort();
  const all = new Map();
  let meta = null;
  for (const date of dates) {
    const day = JSON.parse(fs.readFileSync(path.join(DATA, `${date}.json`), 'utf8'));
    meta = day;
    for (const o of day.offers) {
      const prev = all.get(o.key);
      const history = prev?.history || [];
      history.push({ date, activeAds: o.activeAds, rank: o.rank, score: o.score });
      all.set(o.key, {
        ...o,
        creatives: (o.creatives || []).slice(0, 3).map((c) => ({ ...c, body: (c.body || '').slice(0, 500) })),
        summary: o.summary || prev?.summary, promise: o.promise || prev?.promise, hook: o.hook || prev?.hook,
        product: o.product || prev?.product, isOffer: o.isOffer ?? prev?.isOffer,
        firstSeen: prev?.firstSeen || date, lastSeen: date, daysOnRadar: history.length,
        peakActive: Math.max(prev?.peakActive || 0, o.activeAds), bestRank: Math.min(prev?.bestRank || 999, o.rank),
        history,
      });
    }
  }
  if (!meta) return;
  const latest = dates[dates.length - 1];
  const cutoff = new Date(new Date(latest) - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  const offers = [...all.values()].filter((o) => o.lastSeen >= cutoff)
    .map(({ rank, isNew, timesSeen, prevActive, ...o }) => ({ ...o, rank: o.bestRank, isNew: o.firstSeen === latest, timesSeen: o.daysOnRadar,
      prevActive: o.history.length > 1 ? o.history[o.history.length - 2].activeAds : null, activeToday: o.lastSeen === latest }));
  offers.sort((a, b) => b.lastSeen.localeCompare(a.lastSeen) || b.score - a.score);
  const out = { date: latest, generatedAt: meta.generatedAt, days: dates.length, countries: meta.countries, niches: meta.niches,
    stats: { offers: offers.length, adsAnalyzed: meta.stats.adsAnalyzed }, offers };
  fs.writeFileSync(path.join(DATA, 'all.json'), JSON.stringify(out));
  console.log(`✔ data/all.json: ${offers.length} ofertas de ${dates.length} dia(s)`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) buildAll();
