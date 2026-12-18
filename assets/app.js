// Scalelt — front-end estático que lê data/*.json gerado pelo agente diário.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (n == null ? '—' : n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',') + ' mil' : String(n));
const flag = (cc) => `<img class="fl" src="https://flagcdn.com/w40/${cc.toLowerCase()}.png" alt="${cc}">`;
const dm = (d) => (d ? new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');
const RANGES = [['Todos', 0], ['10+', 10], ['50+', 50], ['100+', 100], ['300+', 300], ['1000+', 1000]];
const SAVED_KEY = 'scalelt:saved', FILTERS_KEY = 'scalelt:filters', HIDE_KEY = 'scalelt:filtersHidden';
const PRODUCTS = [['🎓 Infoproduto', 'infoproduto'], ['📦 Produto físico', 'produto físico'], ['📱 App/software', 'app/software'], ['🛠️ Serviço', 'serviço'], ['🏷️ Marca/varejo', 'marca/varejo']];

const state = { tab: 'hoje', dayData: null, allData: null, data: null, country: 'ALL', niche: 'ALL', product: 'ALL', min: 0, q: '', sort: 'score', onlyOffers: true, onlyNew: false, onlySaved: false };
// lembra os filtros escolhidos da última visita
const KEEP = ['country', 'niche', 'product', 'min', 'onlyOffers'];
try { Object.assign(state, Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(FILTERS_KEY) || '{}')).filter(([k]) => KEEP.includes(k)))); } catch {}
const persist = () => localStorage.setItem(FILTERS_KEY, JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, state[k]]))));
let saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '{}');

async function getJSON(u) { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(u); return r.json(); }

async function init() {
  let dates = [];
  try { dates = (await getJSON('data/index.json')).dates; } catch {}
  $('#date').innerHTML = dates.map((d, i) => `<option value="${d}">${new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })}${i === 0 ? ' · hoje' : ''}</option>`).join('');
  $('#date').onchange = () => load($('#date').value);
  for (const [id, key] of [['#onlyOffers', 'onlyOffers'], ['#onlyNew', 'onlyNew'], ['#onlySaved', 'onlySaved']]) { $(id).checked = state[key]; $(id).onchange = (e) => { state[key] = e.target.checked; render(); }; }
  $('#sort').onchange = (e) => { state.sort = e.target.value; render(); };
  $('#q').oninput = (e) => { state.q = e.target.value.toLowerCase(); render(); };
  $('#tabs').querySelectorAll('button').forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));
  $('#sort').querySelectorAll('[data-all]').forEach((op) => (op.hidden = true));
  await load(dates[0]);
}

async function load(date) {
  try { state.dayData = await getJSON(date ? `data/${date}.json` : 'data/latest.json'); }
  catch { $('#sub').textContent = 'Ainda não há dados. Rode o agente: npm run scrape'; return; }
  if (state.tab === 'hoje') { state.data = state.dayData; render(); }
}

async function setTab(tab) {
  state.tab = tab;
  $('#tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  $('#dateWrap').style.display = tab === 'todas' ? 'none' : '';
  $('#sort').querySelectorAll('[data-all]').forEach((op) => (op.hidden = tab !== 'todas'));
  if (tab !== 'todas' && $('#sort').selectedOptions[0]?.hasAttribute('data-all')) { $('#sort').value = 'score'; state.sort = 'score'; }
  if (tab === 'todas') {
    if (!state.allData) {
      try { state.allData = await getJSON('data/all.json'); }
      catch { $('#sub').textContent = 'A aba Todas aparece depois da próxima coleta.'; return; }
    }
    state.data = state.allData;
    if (state.sort === 'score') { state.sort = 'lastSeen'; $('#sort').value = 'lastSeen'; }
  } else state.data = state.dayData;
  render();
}

function pool() {
  const d = state.data;
  if (state.onlySaved) return Object.values(saved);
  return d.offers;
}

function filtered(ignore = '') {
  return pool().filter((o) =>
    (ignore === 'country' || state.country === 'ALL' || o.country === state.country) &&
    (ignore === 'niche' || state.niche === 'ALL' || o.niche === state.niche) &&
    (ignore === 'product' || state.product === 'ALL' || o.product === state.product) &&
    (ignore === 'min' || o.activeAds >= state.min) &&
    (!state.onlyOffers || state.onlySaved || o.isOffer !== false) &&
    (!state.onlyNew || o.isNew) &&
    (!state.q || [o.pageName, o.domain, o.summary, o.promise, o.hook, o.niche, ...(o.creatives || []).map((c) => c.title + ' ' + c.body)].join(' ').toLowerCase().includes(state.q)));
}

function chips(el, items, cur, onPick) {
  el.innerHTML = items.map(([label, val, n]) => `<button class="chip ${cur === val ? 'on' : ''}" data-v="${esc(val)}">${label}${n != null ? `<small>${n}</small>` : ''}</button>`).join('');
  el.querySelectorAll('.chip').forEach((b) => (b.onclick = () => onPick(isNaN(+b.dataset.v) || b.dataset.v === '' ? b.dataset.v : +b.dataset.v)));
}

function render() {
  const d = state.data; if (!d) return;
  const isAll = state.tab === 'todas';
  const when = new Date(d.generatedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  $('#sub').textContent = isAll ? `${d.offers.length} ofertas encontradas em ${d.days} dia(s) · atualizado em ${when}` : `${d.offers.length} ofertas escaladas · atualizado em ${when}`;
  persist();
  renderSummary();
  const forCountry = filtered('country'), forNiche = filtered('niche'), forProduct = filtered('product');
  const countBy = (list, k) => list.reduce((m, o) => ((m[o[k]] = (m[o[k]] || 0) + 1), m), {});
  const cc = countBy(forCountry, 'country'), nc = countBy(forNiche, 'niche');
  chips($('#countries'), [['🌎 Todos', 'ALL', forCountry.length], ...d.countries.map((c) => [`${flag(c.code)} ${esc(c.name)}`, c.code, cc[c.code] || 0])], state.country, (v) => { state.country = v; render(); });
  const niches = [...d.niches, 'Outro'].filter((n) => nc[n] || state.niche === n);
  chips($('#niches'), [['Todos os nichos', 'ALL', forNiche.length], ...niches.map((n) => [esc(n), n, nc[n] || 0])], state.niche, (v) => { state.niche = v; render(); });
  const pc = countBy(forProduct, 'product');
  chips($('#products'), [['Todos os tipos', 'ALL', forProduct.length], ...PRODUCTS.filter(([, v]) => pc[v] || state.product === v).map(([l, v]) => [l, v, pc[v] || 0])], state.product, (v) => { state.product = v; render(); });
  chips($('#ranges'), RANGES.map(([l, v]) => [v ? `${l} anúncios ativos` : 'Qualquer qtd. de anúncios', v]), state.min, (v) => { state.min = v; render(); });

  const growth = (o) => (o.prevActive ? (o.activeAds - o.prevActive) / Math.max(1, o.prevActive) : -1);
  const cmp = (a, b) => { const x = a[state.sort] ?? 0, y = b[state.sort] ?? 0; return typeof x === 'string' ? String(y).localeCompare(String(x)) : y - x; };
  const list = filtered().sort((a, b) => (state.sort === 'growth' ? growth(b) - growth(a) : cmp(a, b)) || b.score - a.score);

  const all = d.offers;
  const top = [...all].sort((a, b) => b.activeAds - a.activeAds)[0];
  const longest = [...all].sort((a, b) => b.daysRunning - a.daysRunning)[0];
  const radar = [...all].sort((a, b) => (b.daysOnRadar || 0) - (a.daysOnRadar || 0))[0];
  $('#kpis').innerHTML = (isAll ? [
    [all.length, 'ofertas no histórico'],
    [all.filter((o) => o.activeToday).length, 'apareceram hoje'],
    [d.days, 'dias de coleta'],
    [top ? fmt(top.activeAds) : '—', `máx. ativos · ${esc(top?.pageName || '')}`],
    [radar ? radar.daysOnRadar + 'd' : '—', `mais dias no radar · ${esc(radar?.pageName || '')}`],
  ] : [
    [all.length, 'ofertas hoje'],
    [all.filter((o) => o.isNew).length, 'novas no radar'],
    [fmt(d.stats.adsAnalyzed), 'anúncios analisados'],
    [top ? fmt(top.activeAds) : '—', `máx. ativos · ${esc(top?.pageName || '')}`],
    [longest ? longest.daysRunning + 'd' : '—', `mais tempo no ar · ${esc(longest?.pageName || '')}`],
  ]).map(([n, l]) => `<div class="kpi"><div class="num">${n}</div><div class="lab">${l}</div></div>`).join('');

  $('#count').textContent = `${list.length} ofertas${state.onlySaved ? ' salvas' : ''}`;
  $('#grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty">Nenhuma oferta com esses filtros.</div>`;
  $('#grid').querySelectorAll('[data-open]').forEach((el) => (el.onclick = () => openOffer(el.dataset.open)));
  $('#grid').querySelectorAll('[data-save]').forEach((el) => (el.onclick = (e) => { e.stopPropagation(); toggleSave(el.dataset.save); }));
}

const findOffer = (key) => state.data.offers.find((o) => o.key === key) || saved[key];
const radarBadge = (o) => state.tab === 'todas'
  ? `<span class="b ${o.activeToday ? 'new' : 'old'}">${o.activeToday ? 'vista hoje' : 'vista em ' + dm(o.lastSeen)}</span><span class="b">desde ${dm(o.firstSeen)} · ${o.daysOnRadar}d no radar</span>`
  : o.isNew ? '<span class="b new">NOVA</span>' : `<span class="b">${o.timesSeen || 1}º dia no radar</span>`;

function toggleSave(key) {
  if (saved[key]) delete saved[key]; else saved[key] = { ...findOffer(key), savedAt: state.data.date };
  localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  render();
}

function card(o) {
  const c = o.creatives?.[0] || {};
  const delta = o.prevActive != null ? o.activeAds - o.prevActive : null;
  const deltaHtml = delta ? `<div class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} ${state.tab === 'todas' ? 'vs. anterior' : 'vs. ontem'}</div>` : '';
  const initial = esc((o.pageName || '?').trim()[0] || '?');
  return `<article class="card">
    <div class="media" data-open="${esc(o.key)}">
      <div class="ph">${initial}</div>
      ${c.thumb ? `<img loading="lazy" src="${esc(c.thumb)}" alt="" onerror="this.remove()">` : ''}
      <div class="badges">
        <span class="b rank" title="${state.tab === 'todas' ? 'melhor posição' : 'posição do dia'}">#${o.rank}</span>
        <span class="b">${flag(o.country)}</span>
        ${radarBadge(o)}
        ${o.isOffer === false ? '<span class="b brand">marca</span>' : ''}
        <div class="score"><span class="num">${o.score}</span><span>escala</span></div>
      </div>
      ${o.creatives?.some((x) => x.video) ? '<span class="b play">▶ vídeo</span>' : ''}
      <button class="star ${saved[o.key] ? 'on' : ''}" data-save="${esc(o.key)}" title="Salvar para modelar">★</button>
    </div>
    <div class="body">
      <div class="who">
        ${o.pagePic ? `<img src="${esc(o.pagePic)}" alt="" onerror="this.style.visibility='hidden'">` : ''}
        <div><div class="n">${esc(o.pageName)}</div><div class="d">${esc(o.domain || 'sem domínio próprio')}${o.pagesCount > 1 ? ` · ${o.pagesCount} páginas` : ''}</div></div>
      </div>
      <div class="tags">
        <span class="tag niche">${esc(o.niche)}</span>
        ${o.product ? `<span class="tag ${o.product === 'infoproduto' ? 'info' : ''}">${esc(o.product)}</span>` : ''}
        ${o.checkout ? `<span class="tag co" title="plataforma de checkout">${esc(o.checkout)}</span>` : ''}
        ${(o.formats || []).slice(0, 2).map((f) => `<span class="tag">${esc(f.toLowerCase())}</span>`).join('')}
      </div>
      <div class="metrics">
        <div class="m"><div class="num">${fmt(o.activeAds)}${o.activeExact ? '' : '*'}</div><div class="lab">anúncios ativos</div>${deltaHtml}</div>
        <div class="m"><div class="num">${o.daysRunning}d</div><div class="lab">no ar (mais antigo)</div></div>
        <div class="m"><div class="num">${o.maxDupes}×</div><div class="lab">criativo duplicado</div></div>
      </div>
      ${o.summary ? `<div class="ai"><p>${esc(o.summary)}</p>${o.promise ? `<p><b>Promessa:</b> ${esc(o.promise)}</p>` : ''}${o.hook ? `<p><b>Gancho:</b> ${esc(o.hook)}</p>` : ''}</div>`
        : `<div class="copy">${esc(c.title ? c.title + '\n' : '')}${esc(c.body || '')}</div>`}
      <div class="actions">
        <button class="btn pri" data-open="${esc(o.key)}">Ver criativos</button>
        <a class="btn" href="${esc(o.libraryUrl)}" target="_blank" rel="noopener">Biblioteca</a>
        ${o.landing ? `<a class="btn" href="${esc(o.landing)}" target="_blank" rel="noopener noreferrer">Página</a>` : ''}
      </div>
    </div>
  </article>`;
}

function openOffer(key) {
  const o = findOffer(key);
  $('#mTitle').innerHTML = `<b>${flag(o.country)} ${esc(o.pageName)}</b> <span style="color:var(--mute)">· ${esc(o.niche)} · ${fmt(o.activeAds)} ativos · ${o.daysRunning} dias no ar</span>`;
  const info = o.summary ? `<div class="ai" style="margin-bottom:14px"><p>${esc(o.summary)}</p>${o.promise ? `<p><b>Promessa:</b> ${esc(o.promise)}</p>` : ''}${o.hook ? `<p><b>Gancho:</b> ${esc(o.hook)}</p>` : ''}</div>` : '';
  const extra = `<p style="color:var(--mute);font-size:12.5px;margin:0 0 14px">Encontrada com: ${esc((o.keywords || []).join(', '))}${o.otherPages?.length ? ` · também roda em: ${esc(o.otherPages.join(', '))}` : ''} · rodando desde ${new Date(o.oldestStart * 1000).toLocaleDateString('pt-BR')}</p>`;
  const crs = (o.creatives || []).map((c) => `<div class="cr">
      ${c.video ? `<video src="${esc(c.video)}" poster="${esc(c.thumb)}" controls preload="none"></video>` : c.thumb ? `<img src="${esc(c.thumb)}" alt="" onerror="this.remove()">` : ''}
      <div class="t">
        <div class="meta">${c.days} dias no ar · ${c.dupes} anúncio(s) com este criativo${c.cta ? ' · CTA: ' + esc(c.cta) : ''}</div>
        ${c.title ? `<b>${esc(c.title)}</b>` : ''}
        <div class="txt">${esc(c.body)}</div>
        <div class="actions"><a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">Abrir anúncio</a>${c.link ? `<a class="btn" href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">Link</a>` : ''}</div>
      </div></div>`).join('');
  const hist = o.history?.length ? `<div class="hist">${o.history.slice(-14).map((h) => `<span>${dm(h.date)} · <b>${fmt(h.activeAds)}</b> ativos · #${h.rank}</span>`).join('')}</div>` : '';
  $('#mBody').innerHTML = info + extra + hist + `<div class="creatives">${crs}</div>
    <div class="actions" style="margin-top:16px"><a class="btn pri" href="${esc(o.libraryUrl)}" target="_blank" rel="noopener">Ver todos os anúncios ativos na Biblioteca</a></div>`;
  $('#modal').showModal();
}

// botão flutuante no celular: volta aos filtros depois de rolar
const fab = $('#fab');
fab.onclick = () => $('#filters').scrollIntoView({ behavior: 'smooth' });
addEventListener('scroll', () => fab.classList.toggle('show', $('#filters').getBoundingClientRect().bottom < 0), { passive: true });

// ocultar/mostrar a barra de filtros (lembra a escolha)
function setFiltersHidden(hidden) {
  $('#filters').classList.toggle('collapsed', hidden);
  $('#fshow').setAttribute('aria-expanded', String(!hidden));
  localStorage.setItem(HIDE_KEY, hidden ? '1' : '');
}
function renderSummary() {
  const d = state.data; if (!d) return;
  const parts = [];
  if (state.country !== 'ALL') parts.push(d.countries.find((c) => c.code === state.country)?.name || state.country);
  if (state.niche !== 'ALL') parts.push(state.niche);
  if (state.product !== 'ALL') parts.push((PRODUCTS.find(([, v]) => v === state.product)?.[0] || state.product).replace(/^\S+\s/, ''));
  if (state.min) parts.push(`${state.min}+ anúncios ativos`);
  if (state.onlyNew) parts.push('só novas');
  if (state.onlySaved) parts.push('salvas');
  if (state.q) parts.push(`“${state.q}”`);
  const n = filtered().length;
  $('#fsum').innerHTML = `Filtros: <b>${esc(parts.length ? parts.join(' · ') : 'nenhum')}</b> · ${n} ofertas`;
}
$('#fhide').onclick = () => setFiltersHidden(true);
$('#fshow').onclick = () => { setFiltersHidden(false); $('#filters').scrollIntoView({ block: 'nearest' }); };
setFiltersHidden(!!localStorage.getItem(HIDE_KEY));

init();
