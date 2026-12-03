// Configuração do agente diário do Scalelt.
// Cada país usa as palavras-chave no idioma local. Edite à vontade.

export const COUNTRIES = [
  // nichesPerDay: quantos nichos o país pesquisa por dia (em rodízio). Sem o campo, pesquisa todos.
  { code: 'BR', name: 'Brasil', lang: 'pt', kw: 2 },
  { code: 'US', name: 'Estados Unidos', lang: 'en', kw: 1, nichesPerDay: 9 },
  { code: 'MX', name: 'México', lang: 'es', kw: 1, nichesPerDay: 9 },
  { code: 'ES', name: 'Espanha', lang: 'es', kw: 1, nichesPerDay: 9 },
];

// nicho -> palavras-chave por idioma. A 1ª é pesquisada todo dia; as demais entram em rodízio diário.
// Quanto mais palavras na lista, mais variada fica a busca ao longo da semana.
export const NICHES = {
  'Emagrecimento': {
    pt: ['emagrecer', 'perder barriga', 'secar barriga', 'mounjaro natural', 'gelatina mounjaro', 'chá para emagrecer', 'inchaço', 'lipedema', 'emagrecer depois dos 40', 'efeito sanfona'],
    en: ['weight loss', 'lose belly fat', 'natural mounjaro', 'ozempic alternative', 'metabolism', 'lipedema'],
    es: ['bajar de peso', 'quemar grasa', 'mounjaro natural', 'abdomen plano', 'metabolismo'],
  },
  'Fitness e treino': {
    pt: ['treino em casa', 'pilates em casa', 'ganhar massa', 'calistenia', 'glúteos', 'treino para mulheres'],
    en: ['home workout', 'wall pilates', 'build muscle', 'calisthenics', 'glute workout'],
    es: ['ejercicio en casa', 'pilates en casa', 'ganar masa muscular', 'glúteos'],
  },
  'Renda extra': {
    pt: ['renda extra', 'ganhar dinheiro online', 'trabalhar em casa', 'dinheiro no pix', 'renda com celular', 'afiliado', 'tiktok shop', 'vender pela internet', 'ganhar dinheiro com ia'],
    en: ['make money online', 'side hustle', 'work from home', 'passive income', 'affiliate marketing', 'make money with ai'],
    es: ['ganar dinero desde casa', 'ingresos extra', 'trabajar desde casa', 'ganar dinero con el celular', 'ingresos pasivos'],
  },
  'Negócios e marketing': {
    pt: ['marketing digital', 'tráfego pago', 'inteligência artificial', 'chatgpt', 'empreender', 'confeitaria lucrativa', 'delivery', 'mei'],
    en: ['digital marketing', 'facebook ads', 'chatgpt', 'start a business', 'ecommerce'],
    es: ['marketing digital', 'inteligencia artificial', 'emprender', 'negocio rentable'],
  },
  'Finanças e dívidas': {
    pt: ['sair das dívidas', 'limpar nome', 'investimentos', 'empréstimo', 'day trade', 'cartão de crédito', 'educação financeira', 'bitcoin'],
    en: ['debt relief', 'credit score', 'investing', 'trading', 'personal finance'],
    es: ['salir de deudas', 'invertir', 'trading', 'educación financiera', 'préstamo'],
  },
  'Benefícios e INSS': {
    pt: ['inss', 'aposentadoria', 'bpc loas', 'revisão da aposentadoria', 'auxílio', 'fgts', 'restituição', 'bolsa família'],
    en: ['social security', 'medicare', 'senior benefits', 'stimulus'],
    es: ['pensión', 'jubilación', 'apoyo del gobierno', 'subsidio'],
  },
  'Relacionamento': {
    pt: ['reconquistar', 'fazer ele voltar', 'conquistar homem', 'casamento', 'traição', 'homem apaixonado', 'atração', 'sedução', 'conquistar mulher', 'ex voltar', 'carência', 'ciúmes'],
    en: ['get your ex back', 'make him obsessed', 'his secret obsession', 'relationship advice', 'attract women', 'save your marriage'],
    es: ['recuperar a tu ex', 'enamorar', 'conquistar a un hombre', 'salvar mi matrimonio', 'seducción'],
  },
  'Vida sexual': {
    pt: ['disfunção erétil', 'ejaculação precoce', 'ereção', 'impotência', 'libido', 'desempenho na cama', 'potência masculina', 'ginástica íntima', 'pompoarismo', 'libido feminina'],
    en: ['erectile dysfunction', 'premature ejaculation', 'libido', 'last longer in bed', 'male performance'],
    es: ['disfunción eréctil', 'eyaculación precoz', 'libido', 'potencia masculina', 'rendimiento sexual'],
  },
  'Saúde da mulher': {
    pt: ['menopausa', 'calorões', 'climatério', 'tpm', 'candidíase', 'endometriose', 'flacidez íntima', 'reposição hormonal', 'cólica'],
    en: ['menopause', 'hot flashes', 'perimenopause', 'pcos', 'hormone balance'],
    es: ['menopausia', 'sofocos', 'equilibrio hormonal', 'candidiasis'],
  },
  'Saúde masculina': {
    pt: ['próstata', 'testosterona', 'calvície', 'saúde masculina', 'andropausa'],
    en: ['prostate', 'testosterone', 'mens health', 'balding'],
    es: ['próstata', 'testosterona', 'salud masculina', 'calvicie'],
  },
  'Saúde e dores': {
    pt: ['dor nas articulações', 'dor no joelho', 'ciático', 'artrose', 'fibromialgia', 'neuropatia', 'zumbido no ouvido', 'varizes', 'visão cansada', 'má circulação', 'gastrite', 'intestino preso'],
    en: ['joint pain', 'back pain relief', 'sciatica', 'neuropathy', 'tinnitus', 'gut health', 'eyesight'],
    es: ['dolor de rodilla', 'dolor articular', 'ciática', 'neuropatía', 'zumbido de oídos', 'várices'],
  },
  'Diabetes e pressão': {
    pt: ['diabetes', 'glicose alta', 'pressão alta', 'colesterol', 'triglicerídeos', 'resistência à insulina', 'fígado gordo'],
    en: ['blood sugar', 'high blood pressure', 'type 2 diabetes', 'cholesterol', 'fatty liver'],
    es: ['diabetes', 'azúcar en la sangre', 'presión alta', 'colesterol', 'hígado graso'],
  },
  'Saúde mental': {
    pt: ['ansiedade', 'depressão', 'insônia', 'autoestima', 'tdah', 'crise de pânico', 'vício em pornografia', 'parar de fumar', 'parar de beber'],
    en: ['anxiety', 'insomnia', 'adhd', 'self esteem', 'quit smoking', 'stop drinking'],
    es: ['ansiedad', 'insomnio', 'depresión', 'autoestima', 'dejar de fumar'],
  },
  'Beleza': {
    pt: ['queda de cabelo', 'rugas', 'skincare', 'manchas no rosto', 'cabelo crescer', 'flacidez', 'celulite', 'estrias', 'olheiras', 'unhas'],
    en: ['hair loss', 'wrinkles', 'skincare', 'dark spots', 'hair growth', 'cellulite'],
    es: ['caída del cabello', 'arrugas', 'manchas en la cara', 'crecimiento del cabello', 'celulitis'],
  },
  'Espiritualidade': {
    pt: ['oração', 'oração poderosa', 'salmo', 'simpatia', 'tarot', 'signos', 'numerologia', 'lei da atração', 'ho’oponopono', 'anjo da guarda', 'prosperidade'],
    en: ['prayer', 'manifestation', 'law of attraction', 'tarot', 'astrology', 'numerology', 'bible study'],
    es: ['oración', 'oración poderosa', 'manifestar', 'tarot', 'signos', 'ley de la atracción'],
  },
  'Receitas e confeitaria': {
    pt: ['receitas', 'doces para vender', 'marmitas', 'bolo de pote', 'air fryer', 'low carb', 'receitas fit', 'páscoa lucrativa', 'salgados para vender'],
    en: ['recipes', 'meal plan', 'air fryer recipes', 'keto recipes', 'baking business'],
    es: ['recetas', 'postres para vender', 'recetas saludables', 'freidora de aire', 'repostería'],
  },
  'Pets': {
    pt: ['adestramento', 'cachorro', 'gato', 'comportamento do cachorro', 'ração natural'],
    en: ['dog training', 'puppy', 'cat', 'dog behavior'],
    es: ['adiestramiento canino', 'perro', 'gato', 'cachorro'],
  },
  'Educação e concursos': {
    pt: ['concurso público', 'inglês', 'enem', 'curso online', 'redação', 'informática', 'excel', 'oratória', 'curso técnico'],
    en: ['online course', 'learn english', 'learn spanish', 'certification', 'excel course'],
    es: ['curso online', 'aprender inglés', 'oposiciones', 'curso de excel', 'certificado'],
  },
  'Maternidade e família': {
    pt: ['bebê', 'sono do bebê', 'gravidez', 'engravidar', 'desfralde', 'autismo', 'introdução alimentar', 'birra', 'educação dos filhos'],
    en: ['baby sleep', 'toddler', 'get pregnant', 'potty training', 'autism', 'parenting'],
    es: ['bebé', 'embarazo', 'quedar embarazada', 'sueño del bebé', 'crianza'],
  },
  'Artesanato e DIY': {
    pt: ['artesanato', 'crochê', 'moldes', 'costura', 'amigurumi', 'sabonete artesanal', 'velas aromáticas', 'bordado', 'papelaria personalizada'],
    en: ['crochet pattern', 'woodworking plans', 'sewing pattern', 'candle making', 'cricut'],
    es: ['manualidades', 'crochet', 'costura', 'velas artesanales', 'jabones artesanales'],
  },
  'Apostas e jogos': {
    pt: ['apostas esportivas', 'palpites', 'cassino online', 'bet', 'futebol apostas'],
    en: ['sports betting', 'casino', 'betting tips'],
    es: ['apuestas deportivas', 'casino online', 'pronósticos'],
  },
  'Fofoca e páginas virais': {
    pt: ['choquei', 'alfinetei', 'hugo gloss', 'fofoquei', 'gossip do dia', 'babado', 'famosos', 'notícia urgente'],
    en: ['celebrity news', 'breaking news', 'shocking', 'viral video'],
    es: ['chisme', 'famosos', 'noticia urgente', 'impactante'],
  },
  'Achadinhos e físicos': {
    pt: ['achadinhos', 'frete grátis', 'promoção relâmpago', 'compre 1 leve 2', 'últimas unidades', 'pague na entrega'],
    en: ['free shipping', 'limited stock', 'buy 1 get 1', 'gadget'],
    es: ['envío gratis', 'pago contra entrega', 'oferta relámpago', 'últimas unidades'],
  },
};

export const SCROLLS_PER_SEARCH = Number(process.env.SCROLLS || 4); // cada rolagem traz ~10–30 anúncios
export const DETAIL_PER_COUNTRY = 8;         // candidatos extras por país que recebem contagem exata (além do melhor de cada nicho)
export const MIN_OFFERS = 15;                // mínimo exibido por dia
export const MAX_OFFERS = 80;                // ofertas por dia (dividido entre os países), fora os infoprodutos extras
export const INFO_EXTRA = 8;                 // infoprodutos a mais por país, além das ofertas normais

// buscas extras voltadas a infoproduto (2 por dia, em rodízio); o nicho é decidido pela IA
export const INFO_KEYWORDS = {
  pt: ['ebook', 'aula gratuita', 'masterclass gratuita', 'método comprovado', 'curso completo', 'desafio de 21 dias', 'mentoria', 'treinamento online', 'pdf', 'por apenas', '10 reais', 'pdf por apenas'],
  en: ['ebook', 'free masterclass', 'online course', 'digital guide', 'free training', 'step-by-step program'],
  es: ['ebook', 'clase gratuita', 'masterclass gratis', 'curso completo', 'método probado', 'guía digital'],
};

// plataformas de checkout/afiliados: aparecem no card e indicam infoproduto
export const CHECKOUTS = {
  'hotmart': 'Hotmart', 'kiwify': 'Kiwify', 'eduzz': 'Eduzz', 'monetizze': 'Monetizze', 'perfectpay': 'PerfectPay',
  'braip': 'Braip', 'ticto': 'Ticto', 'greenn': 'Greenn', 'cakto': 'Cakto', 'kirvano': 'Kirvano', 'lastlink': 'Lastlink',
  'pepper': 'Pepper', 'clickbank': 'ClickBank', 'digistore24': 'Digistore24', 'buygoods': 'BuyGoods', 'maxweb': 'MaxWeb',
  'gumroad': 'Gumroad', 'stan.store': 'Stan', 'teachable': 'Teachable', 'kajabi': 'Kajabi', 'thinkific': 'Thinkific',
  'systeme.io': 'Systeme.io', 'samcart': 'SamCart', 'thrivecart': 'ThriveCart', 'payhip': 'Payhip',
};
export const INFO_CHECKOUTS = ['Hotmart', 'Kiwify', 'Eduzz', 'Monetizze', 'PerfectPay', 'Braip', 'Ticto', 'Greenn', 'Cakto', 'Kirvano', 'Lastlink', 'Pepper', 'ClickBank', 'Digistore24', 'Gumroad', 'Stan', 'Teachable', 'Kajabi', 'Thinkific', 'Systeme.io', 'Payhip'];

// domínios genéricos: não servem para agrupar oferta
export const GENERIC_DOMAINS = [
  'api.whatsapp.com', 'wa.me', 'whatsapp.com', 'facebook.com', 'fb.me', 'm.me', 'instagram.com',
  'messenger.com', 'linktr.ee', 'bit.ly', 'youtube.com', 'youtu.be', 'tiktok.com', 'google.com',
  'pay.hotmart.com', 'hotmart.com', 'go.hotmart.com', 'kiwify.app', 'pay.kiwify.com.br', 'kiwify.com.br',
  'eduzz.com', 'sun.eduzz.com', 'monetizze.com.br', 'app.monetizze.com.br', 'perfectpay.com.br',
  'clickbank.net', 'hop.clickbank.net', 'shopee.com.br', 'mercadolivre.com.br', 'amazon.com', 'amazon.com.br',
  'play.google.com', 'apple.com', 'fb.com', 't.me', 'telegram.me', 'forms.gle', 'docs.google.com',
];
