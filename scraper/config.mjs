// Configuração do agente diário do Scalelt.
// Cada país usa as palavras-chave no idioma local. Edite à vontade.

export const COUNTRIES = [
  { code: 'BR', name: 'Brasil', lang: 'pt', kw: 2 },
  { code: 'US', name: 'Estados Unidos', lang: 'en', kw: 1 },
  { code: 'MX', name: 'México', lang: 'es', kw: 1 },
  { code: 'ES', name: 'Espanha', lang: 'es', kw: 1 },
];

// nicho -> palavras-chave por idioma (1ª é a principal; as demais entram em rodízio diário)
export const NICHES = {
  'Emagrecimento':   { pt: ['emagrecer', 'perder barriga', 'gordura localizada'], en: ['weight loss', 'lose belly fat'], es: ['bajar de peso', 'quemar grasa'] },
  'Renda extra':     { pt: ['renda extra', 'ganhar dinheiro online', 'trabalhar em casa'], en: ['make money online', 'side hustle'], es: ['ganar dinero desde casa', 'ingresos extra'] },
  'Relacionamento':  { pt: ['reconquistar', 'conquistar homem', 'casamento'], en: ['get your ex back', 'make him obsessed'], es: ['recuperar a tu ex', 'enamorar'] },
  'Saúde e dores':   { pt: ['dor nas articulações', 'dor no joelho', 'ciático'], en: ['joint pain', 'back pain relief'], es: ['dolor de rodilla', 'dolor articular'] },
  'Diabetes e pressão': { pt: ['diabetes', 'glicose alta', 'pressão alta'], en: ['blood sugar', 'high blood pressure'], es: ['diabetes', 'azúcar en la sangre'] },
  'Saúde masculina': { pt: ['saúde masculina', 'próstata', 'testosterona'], en: ['prostate', 'testosterone'], es: ['próstata', 'testosterona'] },
  'Beleza':          { pt: ['queda de cabelo', 'rugas', 'skincare'], en: ['hair loss', 'wrinkles'], es: ['caída del cabello', 'arrugas'] },
  'Espiritualidade': { pt: ['oração', 'salmo', 'espiritualidade'], en: ['prayer', 'manifestation'], es: ['oración', 'manifestar'] },
  'Receitas':        { pt: ['receitas', 'doces para vender', 'marmitas'], en: ['recipes', 'meal plan'], es: ['recetas', 'postres para vender'] },
  'Pets':            { pt: ['adestramento', 'cachorro', 'gato'], en: ['dog training', 'puppy'], es: ['adiestramiento canino', 'perro'] },
  'Educação':        { pt: ['curso online', 'concurso público', 'inglês'], en: ['online course', 'learn english'], es: ['curso online', 'aprender inglés'] },
  'Maternidade':     { pt: ['bebê', 'maternidade', 'sono do bebê'], en: ['baby sleep', 'toddler'], es: ['bebé', 'maternidad'] },
  'Artesanato e DIY':{ pt: ['artesanato', 'crochê', 'moldes'], en: ['crochet pattern', 'woodworking plans'], es: ['manualidades', 'crochet'] },
};

export const SCROLLS_PER_SEARCH = Number(process.env.SCROLLS || 4); // cada rolagem traz ~10–30 anúncios
export const DETAIL_PER_COUNTRY = 14;        // candidatos por país que recebem contagem exata
export const MIN_OFFERS = 15;                // mínimo exibido por dia
export const MAX_OFFERS = 60;                // máximo salvo por dia

// domínios genéricos: não servem para agrupar oferta
export const GENERIC_DOMAINS = [
  'api.whatsapp.com', 'wa.me', 'whatsapp.com', 'facebook.com', 'fb.me', 'm.me', 'instagram.com',
  'messenger.com', 'linktr.ee', 'bit.ly', 'youtube.com', 'youtu.be', 'tiktok.com', 'google.com',
  'pay.hotmart.com', 'hotmart.com', 'go.hotmart.com', 'kiwify.app', 'pay.kiwify.com.br', 'kiwify.com.br',
  'eduzz.com', 'sun.eduzz.com', 'monetizze.com.br', 'app.monetizze.com.br', 'perfectpay.com.br',
  'clickbank.net', 'hop.clickbank.net', 'shopee.com.br', 'mercadolivre.com.br', 'amazon.com', 'amazon.com.br',
  'play.google.com', 'apple.com', 'fb.com', 't.me', 'telegram.me', 'forms.gle', 'docs.google.com',
];
