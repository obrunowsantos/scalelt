// Agente de IA gratuito: classifica o nicho e resume cada oferta.
// Usa Gemini (Google AI Studio, camada grátis) ou Groq (camada grátis), o que tiver chave.
// Sem chave nenhuma, o Scalelt funciona do mesmo jeito, só sem os resumos.

const SYSTEM = `Você é um analista de marketing de resposta direta. Recebe ofertas encontradas na Biblioteca de Anúncios da Meta.
Para cada oferta devolva, em português do Brasil:
- "niche": um destes nichos exatos: {NICHES}, ou "Outro".
- "summary": 1 frase curta dizendo o que é vendido e para quem.
- "promise": a grande promessa da oferta (até 12 palavras).
- "hook": o gancho/ângulo usado no anúncio (até 12 palavras).
- "product": um de "infoproduto", "produto físico", "app/software", "serviço", "marca/varejo".
- "isOffer": false se for marca grande, varejo comum, órgão público ou anúncio institucional (não modelável); true se for oferta de resposta direta.
Responda SOMENTE com JSON no formato {"items":[{"id":"...","niche":"...","summary":"...","promise":"...","hook":"...","product":"...","isOffer":true}]}.`;

function compact(offers) {
  return offers.map((o) => ({
    id: o.key,
    page: o.pageName,
    domain: o.domain,
    country: o.country,
    keywordNiche: o.niche,
    titles: [...new Set(o.creatives.map((c) => c.title).filter(Boolean))].slice(0, 2),
    texts: o.creatives.map((c) => c.body).filter(Boolean).slice(0, 2).map((t) => t.slice(0, 380)),
  }));
}

async function gemini(prompt, key) {
  const models = [process.env.GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash'].filter(Boolean);
  let last;
  for (const m of models) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } }),
    });
    if (r.ok) { const j = await r.json(); return j.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''; }
    last = `${m}: ${r.status} ${(await r.text()).slice(0, 200)}`;
    if (r.status !== 404 && r.status !== 400) break;
  }
  throw new Error(`Gemini falhou (${last})`);
}

async function groq(prompt, key) {
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, temperature: 0.2, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!r.ok) throw new Error(`Groq falhou: ${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content || '';
}

export async function enrich(offers, nicheNames) {
  const gKey = process.env.GEMINI_API_KEY, qKey = process.env.GROQ_API_KEY;
  if (!gKey && !qKey) { console.log('[ia] sem GEMINI_API_KEY/GROQ_API_KEY — pulando resumos'); return null; }
  const sys = SYSTEM.replace('{NICHES}', nicheNames.map((n) => `"${n}"`).join(', '));
  const out = {};
  const BATCH = 15;
  for (let i = 0; i < offers.length; i += BATCH) {
    const chunk = offers.slice(i, i + BATCH);
    const prompt = `${sys}\n\nOFERTAS:\n${JSON.stringify(compact(chunk))}`;
    let text = '';
    try { text = gKey ? await gemini(prompt, gKey) : await groq(prompt, qKey); }
    catch (e) {
      console.log('[ia]', e.message);
      if (gKey && qKey) { try { text = await groq(prompt, qKey); } catch (e2) { console.log('[ia]', e2.message); } }
    }
    try {
      const j = JSON.parse(text.replace(/^```json|```$/g, '').trim());
      for (const it of j.items || j) if (it?.id) out[it.id] = it;
    } catch { if (text) console.log('[ia] resposta não era JSON'); }
    await new Promise((r) => setTimeout(r, 4000)); // respeita o limite por minuto da camada grátis
  }
  console.log(`[ia] ${Object.keys(out).length}/${offers.length} ofertas analisadas`);
  return out;
}
