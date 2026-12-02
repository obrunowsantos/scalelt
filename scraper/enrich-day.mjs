// Roda a IA de novo nas ofertas de um dia já coletado (padrão: o mais recente).
// Uso: GEMINI_API_KEY=... node scraper/enrich-day.mjs [AAAA-MM-DD]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { enrich } from './ai.mjs';
import { buildAll } from './build-all.mjs';

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const latest = JSON.parse(fs.readFileSync(path.join(DATA, 'latest.json'), 'utf8'));
const date = process.argv[2] || latest.date;
const file = path.join(DATA, `${date}.json`);
const day = JSON.parse(fs.readFileSync(file, 'utf8'));
const ai = await enrich(day.offers, day.niches);
if (!ai) process.exit(1);
for (const o of day.offers) {
  const r = ai[o.key];
  if (!r) continue;
  if (r.niche && (day.niches.includes(r.niche) || r.niche === 'Outro')) o.niche = r.niche;
  Object.assign(o, { summary: r.summary || '', promise: r.promise || '', hook: r.hook || '', product: r.product || '', isOffer: r.isOffer !== false });
}
day.stats.ai = true;
fs.writeFileSync(file, JSON.stringify(day));
if (date === latest.date) fs.writeFileSync(path.join(DATA, 'latest.json'), JSON.stringify(day));
buildAll();
console.log(`✔ ${date}: ${day.offers.filter((o) => o.summary).length} resumos, ${day.offers.filter((o) => o.isOffer === false).length} marcas marcadas`);
