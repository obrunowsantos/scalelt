// Leitura da Biblioteca de Anúncios da Meta (página pública, sem login).
// Os dados vêm de duas fontes: o JSON embutido no HTML (1ª página de resultados)
// e as respostas GraphQL "AdLibrarySearchPaginationQuery" disparadas ao rolar.

const BASE = 'https://www.facebook.com/ads/library/';

export function searchUrl(country, q) {
  const p = new URLSearchParams({ active_status: 'active', ad_type: 'all', country, q, search_type: 'keyword_unordered', media_type: 'all' });
  return `${BASE}?${p}`;
}
export function pageUrl(country, pageId) {
  const p = new URLSearchParams({ active_status: 'active', ad_type: 'all', country, view_all_page_id: pageId, search_type: 'page', media_type: 'all' });
  return `${BASE}?${p}`;
}
export const adUrl = (id) => `${BASE}?id=${id}`;

// extrai o objeto JSON balanceado que começa em `start` (respeitando strings)
function balanced(text, start) {
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') { if (--depth === 0) return text.slice(start, i + 1); }
  }
  return null;
}

export function connectionsFromHtml(html) {
  const out = [];
  const key = '"search_results_connection":';
  let idx = html.indexOf(key);
  while (idx !== -1) {
    const s = idx + key.length;
    if (html[s] === '{') {
      const raw = balanced(html, s);
      if (raw) { try { out.push(JSON.parse(raw)); } catch {} }
    }
    idx = html.indexOf(key, s);
  }
  return out;
}

export function connectionsFromGraphql(text) {
  const out = [];
  for (const line of text.split('\n')) {
    if (!line.includes('search_results_connection')) continue;
    try {
      const j = JSON.parse(line);
      const c = j?.data?.ad_library_main?.search_results_connection;
      if (c) out.push(c);
    } catch {}
  }
  return out;
}

const tpl = (s) => (s && !/\{\{.*\}\}/.test(s) ? s : '');

// normaliza um resultado agrupado em um anúncio simples
export function normalize(node) {
  const r = node?.collated_results?.[0];
  if (!r || !r.snapshot) return null;
  const sn = r.snapshot;
  const card = sn.cards?.[0] || {};
  const img = sn.images?.[0];
  const vid = sn.videos?.[0];
  const link = sn.link_url || card.link_url || '';
  let domain = '';
  try { domain = new URL(link).hostname.replace(/^www\./, ''); } catch {}
  return {
    id: r.ad_archive_id,
    pageId: r.page_id || sn.page_id,
    pageName: r.page_name || sn.page_name || '',
    pageLikes: sn.page_like_count || 0,
    pagePic: sn.page_profile_picture_url || '',
    pageUri: sn.page_profile_uri || '',
    dupes: r.collation_count || 1,
    start: r.start_date || null,
    end: r.end_date || null,
    platforms: r.publisher_platform || [],
    format: sn.display_format || '',
    title: tpl(sn.title) || tpl(card.title) || '',
    body: tpl(sn.body?.text) || tpl(card.body) || '',
    cta: sn.cta_text || '',
    link,
    domain,
    caption: (sn.caption || '').replace(/^www\./, ''),
    thumb: vid?.video_preview_image_url || img?.resized_image_url || img?.original_image_url
      || card.video_preview_image_url || card.resized_image_url || card.original_image_url || '',
    video: vid?.video_sd_url || card.video_sd_url || '',
  };
}

export function adsFromConnections(conns) {
  const ads = [];
  for (const c of conns) for (const e of c.edges || []) { const a = normalize(e.node); if (a) ads.push(a); }
  return ads;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// abre uma URL da biblioteca, rola e devolve { count, ads }
// pageId: quando é a página de um anunciante, só aceita anúncios e contagem dessa página
export async function loadLibrary(page, url, scrolls, pageId = null) {
  const gql = [];
  const onResp = async (resp) => {
    if (!resp.url().includes('/api/graphql')) return;
    const post = resp.request().postData() || '';
    if (!post.includes('AdLibrarySearchPaginationQuery')) return;
    try { gql.push(await resp.text()); } catch {}
  };
  page.on('response', onResp);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(4500);
    for (let i = 0; i < scrolls; i++) {
      await page.mouse.wheel(0, 9000);
      await page.waitForTimeout(2200 + Math.random() * 1200);
    }
    await sleep(800);
    const html = await page.content();
    const htmlConns = connectionsFromHtml(html);
    const ownConn = (c) => {
      if (!pageId) return true;
      const ids = (c.edges || []).map((e) => e.node?.collated_results?.[0]?.page_id).filter(Boolean);
      return ids.length > 0 && ids.filter((id) => id === pageId).length / ids.length >= 0.6;
    };
    const count = htmlConns.find((c) => typeof c.count === 'number' && ownConn(c))?.count ?? null;
    const conns = [...htmlConns];
    for (const t of gql) conns.push(...connectionsFromGraphql(t));
    const seen = new Set();
    const ads = adsFromConnections(conns).filter((a) => (!pageId || a.pageId === pageId) && !seen.has(a.id) && seen.add(a.id));
    const blocked = !htmlConns.length && /login|entrar|log in/i.test(await page.title());
    return { count, ads, blocked };
  } finally {
    page.off('response', onResp);
  }
}
