# Scalelt

Radar pessoal de ofertas escaladas. Todo dia, um agente pesquisa a Biblioteca de Anúncios da Meta (BR, US, MX, ES) por nicho, agrupa os anúncios por oferta e mede a escala (anúncios ativos, dias no ar, criativos duplicados). Uma IA gratuita (Gemini ou Groq) classifica o nicho e resume promessa e gancho.

- `npm run scrape` roda o agente localmente (usa o Brave instalado) e grava `data/AAAA-MM-DD.json`
- `npm run scrape:teste` faz uma rodada rápida (BR, 2 nichos)
- `npm run dev` abre o site em http://localhost:5173
- Nichos, palavras-chave e países ficam em `scraper/config.mjs`
- GitHub Actions (`.github/workflows/daily.yml`) começa todo dia às 04:00 (Brasília), termina por volta das 06:00, e faz commit dos dados; a Vercel publica sozinha

Chaves de IA (opcionais, gratuitas), configuradas como secrets do repositório:
- `GEMINI_API_KEY`: https://aistudio.google.com/apikey
- `GROQ_API_KEY`: https://console.groq.com/keys

## Score de escala (0–100)
55% anúncios ativos da página (escala log, teto 300) + 30% dias no ar do anúncio mais antigo (teto 120) + 15% maior duplicação de um criativo (teto 50).
