// Vocabulário do jogo Idiomas ("Viagem do Leleco"): inglês (en) e espanhol (es), com o pt-BR de apoio.
// Módulo puro (sem DOM): também é lido por gerar-falas.mjs para montar falas-voz.json.
//
// Palavra: { id, tema, arte, pt, en, es, esArt ('el'|'la'|'los'|'las'), enPl?, esPl?, massa?, cor?, valor? }
//   arte     nome em assets/art (src/dados/arte.js) ou figura desenhada pelo jogo ('cor:<id>', 'num:<n>')
//   enPl/esPl plural (contar: "Find three cats!" / "¡Busca tres gatos!"; gostar: "I like cats")
//   massa    "I like bread" / "Me gusta el pan" (sem plural); sem massa: "I like apples" / "Me gustan las manzanas"
//
// Escolhas de vocabulário (espanhol neutro, o mais comum na América Latina; inglês dos EUA):
//   fresa (não frutilla), banana (não plátano/banano/guineo), piña (não ananá), durazno (não melocotón),
//   papa (não patata), aguacate (não palta), maíz (não elote/choclo), cerdo (não chancho/puerco),
//   pelota (não balón), globo, calcetines (não medias), abrigo (não chamarra/campera), gorra, sombrero,
//   pantalón, zapato (não tenis/zapatillas), naranja (cor; não anaranjado), morado (não violeta),
//   rosa (cor). Inglês: pants (não trousers), T-shirt, cap, hat, shoe.
//   A fruta "laranja" ficou de fora: em inglês e espanhol é igual à cor (orange/naranja) e confundiria.

export const TEMAS = {
  cumprimentos: { pt: 'cumprimentos', figura: 'aceno' },
  cores: { pt: 'cores', figura: 'cor:vermelho' },
  numeros: { pt: 'números', figura: 'num:3' },
  bichos: { pt: 'bichos', figura: 'cachorro' },
  frutas: { pt: 'frutas', figura: 'maca' },
  corpo: { pt: 'corpo', figura: 'mao' },
  roupas: { pt: 'roupas', figura: 'camiseta' },
  feira: { pt: 'comida da feira', figura: 'pao' },
};

// cores: hex da figura; es concorda com o gênero (esF) quando muda
export const CORES = {
  vermelho: '#E8473B', azul: '#3D7FE0', amarelo: '#FFD23F', verde: '#4CB944',
  laranja: '#FF9A2E', roxo: '#8E5CC9', rosa: '#FF7EB6',
};

const P = [
  // ---- cumprimentos (frases inteiras; sem artigo) ----
  { id: 'ola', tema: 'cumprimentos', arte: 'aceno', pt: 'Olá!', en: 'Hello!', es: '¡Hola!' },
  { id: 'bomdia', tema: 'cumprimentos', arte: 'sol-nascendo', pt: 'Bom dia!', en: 'Good morning!', es: '¡Buenos días!' },
  { id: 'boanoite', tema: 'cumprimentos', arte: 'lua', pt: 'Boa noite!', en: 'Good night!', es: '¡Buenas noches!' },
  { id: 'obrigado', tema: 'cumprimentos', arte: 'presente', pt: 'Obrigado!', en: 'Thank you!', es: '¡Gracias!' },

  // ---- cores ----
  { id: 'vermelho', tema: 'cores', arte: 'cor:vermelho', pt: 'vermelho', en: 'red', es: 'rojo', esF: 'roja', esArt: 'el' },
  { id: 'azul', tema: 'cores', arte: 'cor:azul', pt: 'azul', en: 'blue', es: 'azul', esArt: 'el' },
  { id: 'amarelo', tema: 'cores', arte: 'cor:amarelo', pt: 'amarelo', en: 'yellow', es: 'amarillo', esF: 'amarilla', esArt: 'el' },
  { id: 'verde', tema: 'cores', arte: 'cor:verde', pt: 'verde', en: 'green', es: 'verde', esArt: 'el' },
  { id: 'laranja', tema: 'cores', arte: 'cor:laranja', pt: 'laranja', en: 'orange', es: 'naranja', esArt: 'el' },
  { id: 'roxo', tema: 'cores', arte: 'cor:roxo', pt: 'roxo', en: 'purple', es: 'morado', esF: 'morada', esArt: 'el' },
  { id: 'rosa', tema: 'cores', arte: 'cor:rosa', pt: 'rosa', en: 'pink', es: 'rosa', esArt: 'el' },

  // ---- números ----
  { id: 'n1', tema: 'numeros', arte: 'num:1', valor: 1, pt: 'um', en: 'one', es: 'uno' },
  { id: 'n2', tema: 'numeros', arte: 'num:2', valor: 2, pt: 'dois', en: 'two', es: 'dos' },
  { id: 'n3', tema: 'numeros', arte: 'num:3', valor: 3, pt: 'três', en: 'three', es: 'tres' },
  { id: 'n4', tema: 'numeros', arte: 'num:4', valor: 4, pt: 'quatro', en: 'four', es: 'cuatro' },
  { id: 'n5', tema: 'numeros', arte: 'num:5', valor: 5, pt: 'cinco', en: 'five', es: 'cinco' },
  { id: 'n6', tema: 'numeros', arte: 'num:6', valor: 6, pt: 'seis', en: 'six', es: 'seis' },
  { id: 'n7', tema: 'numeros', arte: 'num:7', valor: 7, pt: 'sete', en: 'seven', es: 'siete' },
  { id: 'n8', tema: 'numeros', arte: 'num:8', valor: 8, pt: 'oito', en: 'eight', es: 'ocho' },
  { id: 'n9', tema: 'numeros', arte: 'num:9', valor: 9, pt: 'nove', en: 'nine', es: 'nueve' },
  { id: 'n10', tema: 'numeros', arte: 'num:10', valor: 10, pt: 'dez', en: 'ten', es: 'diez' },

  // ---- bichos ----
  { id: 'cachorro', tema: 'bichos', arte: 'cachorro', pt: 'cachorro', en: 'dog', enPl: 'dogs', es: 'perro', esPl: 'perros', esArt: 'el' },
  { id: 'gato', tema: 'bichos', arte: 'gato', pt: 'gato', en: 'cat', enPl: 'cats', es: 'gato', esPl: 'gatos', esArt: 'el' },
  { id: 'vaca', tema: 'bichos', arte: 'vaca', pt: 'vaca', en: 'cow', enPl: 'cows', es: 'vaca', esPl: 'vacas', esArt: 'la' },
  { id: 'pato', tema: 'bichos', arte: 'pato', pt: 'pato', en: 'duck', enPl: 'ducks', es: 'pato', esPl: 'patos', esArt: 'el' },
  { id: 'porco', tema: 'bichos', arte: 'porco', pt: 'porco', en: 'pig', enPl: 'pigs', es: 'cerdo', esPl: 'cerdos', esArt: 'el' },
  { id: 'cavalo', tema: 'bichos', arte: 'cavalo', pt: 'cavalo', en: 'horse', enPl: 'horses', es: 'caballo', esPl: 'caballos', esArt: 'el' },
  { id: 'peixe', tema: 'bichos', arte: 'peixe', pt: 'peixe', en: 'fish', enPl: 'fish', es: 'pez', esPl: 'peces', esArt: 'el' },
  { id: 'passarinho', tema: 'bichos', arte: 'passarinho', pt: 'passarinho', en: 'bird', enPl: 'birds', es: 'pájaro', esPl: 'pájaros', esArt: 'el' },
  { id: 'coelho', tema: 'bichos', arte: 'coelho', pt: 'coelho', en: 'rabbit', enPl: 'rabbits', es: 'conejo', esPl: 'conejos', esArt: 'el' },
  { id: 'leao', tema: 'bichos', arte: 'leao', pt: 'leão', en: 'lion', enPl: 'lions', es: 'león', esPl: 'leones', esArt: 'el' },
  { id: 'elefante', tema: 'bichos', arte: 'elefante', pt: 'elefante', en: 'elephant', enPl: 'elephants', es: 'elefante', esPl: 'elefantes', esArt: 'el' },
  { id: 'macaco', tema: 'bichos', arte: 'macaco', pt: 'macaco', en: 'monkey', enPl: 'monkeys', es: 'mono', esPl: 'monos', esArt: 'el' },
  { id: 'sapo', tema: 'bichos', arte: 'sapo', pt: 'sapo', en: 'frog', enPl: 'frogs', es: 'rana', esPl: 'ranas', esArt: 'la' },
  { id: 'urso', tema: 'bichos', arte: 'urso', pt: 'urso', en: 'bear', enPl: 'bears', es: 'oso', esPl: 'osos', esArt: 'el' },
  { id: 'ovelha', tema: 'bichos', arte: 'ovelha', pt: 'ovelha', en: 'sheep', enPl: 'sheep', es: 'oveja', esPl: 'ovejas', esArt: 'la' },
  { id: 'galinha', tema: 'bichos', arte: 'galinha', pt: 'galinha', en: 'chicken', enPl: 'chickens', es: 'gallina', esPl: 'gallinas', esArt: 'la' },

  // ---- frutas ----
  { id: 'maca', tema: 'frutas', arte: 'maca', pt: 'maçã', en: 'apple', enPl: 'apples', es: 'manzana', esPl: 'manzanas', esArt: 'la' },
  { id: 'banana', tema: 'frutas', arte: 'banana', pt: 'banana', en: 'banana', enPl: 'bananas', es: 'banana', esPl: 'bananas', esArt: 'la' },
  { id: 'uva', tema: 'frutas', arte: 'uva', pt: 'uva', en: 'grapes', es: 'uvas', esArt: 'las', plural: true },
  { id: 'morango', tema: 'frutas', arte: 'morango', pt: 'morango', en: 'strawberry', enPl: 'strawberries', es: 'fresa', esPl: 'fresas', esArt: 'la' },
  { id: 'pera', tema: 'frutas', arte: 'pera', pt: 'pera', en: 'pear', enPl: 'pears', es: 'pera', esPl: 'peras', esArt: 'la' },
  { id: 'melancia', tema: 'frutas', arte: 'melancia', pt: 'melancia', en: 'watermelon', es: 'sandía', esArt: 'la', massa: true },
  { id: 'abacaxi', tema: 'frutas', arte: 'abacaxi', pt: 'abacaxi', en: 'pineapple', es: 'piña', esArt: 'la', massa: true },
  { id: 'cereja', tema: 'frutas', arte: 'cereja', pt: 'cereja', en: 'cherries', es: 'cerezas', esArt: 'las', plural: true },
  { id: 'limao', tema: 'frutas', arte: 'limao', pt: 'limão', en: 'lemon', enPl: 'lemons', es: 'limón', esPl: 'limones', esArt: 'el' },
  { id: 'manga', tema: 'frutas', arte: 'manga', pt: 'manga', en: 'mango', enPl: 'mangoes', es: 'mango', esPl: 'mangos', esArt: 'el' },
  { id: 'pessego', tema: 'frutas', arte: 'pessego', pt: 'pêssego', en: 'peach', enPl: 'peaches', es: 'durazno', esPl: 'duraznos', esArt: 'el' },
  { id: 'coco', tema: 'frutas', arte: 'coco', pt: 'coco', en: 'coconut', es: 'coco', esArt: 'el', massa: true },

  // ---- corpo ----
  { id: 'mao', tema: 'corpo', arte: 'mao', pt: 'mão', en: 'hand', es: 'mano', esArt: 'la' },
  { id: 'pe', tema: 'corpo', arte: 'pe', pt: 'pé', en: 'foot', es: 'pie', esArt: 'el' },
  { id: 'olhos', tema: 'corpo', arte: 'olhos', pt: 'olhos', en: 'eyes', es: 'ojos', esArt: 'los', plural: true },
  { id: 'nariz', tema: 'corpo', arte: 'nariz', pt: 'nariz', en: 'nose', es: 'nariz', esArt: 'la' },
  { id: 'orelha', tema: 'corpo', arte: 'orelha', pt: 'orelha', en: 'ear', es: 'oreja', esArt: 'la' },
  { id: 'boca', tema: 'corpo', arte: 'boca', pt: 'boca', en: 'mouth', es: 'boca', esArt: 'la' },
  { id: 'perna', tema: 'corpo', arte: 'perna', pt: 'perna', en: 'leg', es: 'pierna', esArt: 'la' },
  { id: 'dente', tema: 'corpo', arte: 'dente', pt: 'dente', en: 'tooth', es: 'diente', esArt: 'el' },

  // ---- roupas ----
  { id: 'camiseta', tema: 'roupas', arte: 'camiseta', pt: 'camiseta', en: 'T-shirt', es: 'camiseta', esArt: 'la' },
  { id: 'calca', tema: 'roupas', arte: 'calca', pt: 'calça', en: 'pants', es: 'pantalón', esArt: 'el', enPlural: true },
  { id: 'tenis', tema: 'roupas', arte: 'tenis', pt: 'tênis', en: 'shoe', es: 'zapato', esArt: 'el' },
  { id: 'meias', tema: 'roupas', arte: 'meias', pt: 'meias', en: 'socks', es: 'calcetines', esArt: 'los', plural: true },
  { id: 'vestido', tema: 'roupas', arte: 'vestido', pt: 'vestido', en: 'dress', es: 'vestido', esArt: 'el' },
  { id: 'bone', tema: 'roupas', arte: 'bone', pt: 'boné', en: 'cap', es: 'gorra', esArt: 'la' },
  { id: 'chapeu', tema: 'roupas', arte: 'chapeu', pt: 'chapéu', en: 'hat', es: 'sombrero', esArt: 'el' },
  { id: 'luvas', tema: 'roupas', arte: 'luvas', pt: 'luvas', en: 'gloves', es: 'guantes', esArt: 'los', plural: true },
  { id: 'cachecol', tema: 'roupas', arte: 'cachecol', pt: 'cachecol', en: 'scarf', es: 'bufanda', esArt: 'la' },
  { id: 'casaco', tema: 'roupas', arte: 'casaco', pt: 'casaco', en: 'coat', es: 'abrigo', esArt: 'el' },

  // ---- comida da feira ----
  { id: 'pao', tema: 'feira', arte: 'pao', pt: 'pão', en: 'bread', es: 'pan', esArt: 'el', massa: true },
  { id: 'queijo', tema: 'feira', arte: 'queijo', pt: 'queijo', en: 'cheese', es: 'queso', esArt: 'el', massa: true },
  { id: 'ovo', tema: 'feira', arte: 'ovo', pt: 'ovo', en: 'egg', enPl: 'eggs', es: 'huevo', esPl: 'huevos', esArt: 'el' },
  { id: 'leite', tema: 'feira', arte: 'leite', pt: 'leite', en: 'milk', es: 'leche', esArt: 'la', massa: true },
  { id: 'cenoura', tema: 'feira', arte: 'cenoura', pt: 'cenoura', en: 'carrot', enPl: 'carrots', es: 'zanahoria', esPl: 'zanahorias', esArt: 'la' },
  { id: 'milho', tema: 'feira', arte: 'milho', pt: 'milho', en: 'corn', es: 'maíz', esArt: 'el', massa: true },
  { id: 'tomate', tema: 'feira', arte: 'tomate', pt: 'tomate', en: 'tomato', enPl: 'tomatoes', es: 'tomate', esPl: 'tomates', esArt: 'el' },
  { id: 'batata', tema: 'feira', arte: 'batata', pt: 'batata', en: 'potato', enPl: 'potatoes', es: 'papa', esPl: 'papas', esArt: 'la' },
  { id: 'mel', tema: 'feira', arte: 'mel', pt: 'mel', en: 'honey', es: 'miel', esArt: 'la', massa: true },
  { id: 'brocolis', tema: 'feira', arte: 'brocolis', pt: 'brócolis', en: 'broccoli', es: 'brócoli', esArt: 'el', massa: true },
  { id: 'abacate', tema: 'feira', arte: 'abacate', pt: 'abacate', en: 'avocado', es: 'aguacate', esArt: 'el', massa: true },
];

export const PALAVRAS = Object.fromEntries(P.map((p) => [p.id, p]));
export const LISTA = P;
export const doTema = (tema) => P.filter((p) => p.tema === tema).map((p) => p.id);

// objetos coloridos (desenhados pelo jogo) para "Touch the red ball!"
export const OBJETOS_COR = {
  bola: { pt: 'bola', en: 'ball', es: 'pelota', esArt: 'la', f: true },
  balao: { pt: 'balão', en: 'balloon', es: 'globo', esArt: 'el', f: false },
  estrela: { pt: 'estrela', en: 'star', es: 'estrella', esArt: 'la', f: true },
  coracao: { pt: 'coração', en: 'heart', es: 'corazón', esArt: 'el', f: false },
};

// coisas para contar ("Find three cats!"): palavras com plural
export const CONTAVEIS = ['gato', 'cachorro', 'pato', 'peixe', 'passarinho', 'maca', 'morango', 'ovo'];

// ---------------- frases montadas (en / es) ----------------

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** a palavra sozinha, como o Leleco diz: "Apple!", "¡Manzana!", "Hello!" */
export function palavraFalada(p, lang) {
  const w = p[lang];
  if (/[!?]$/.test(w)) return w;
  return lang === 'es' ? `¡${cap(w)}!` : `${cap(w)}!`;
}

/** a palavra escrita num cartão (sem exclamação): "apple", "manzana", "Hello!" */
export function palavraEscrita(p, lang) {
  return p[lang];
}

/** cor concordando com o objeto (es): "roja" para la pelota */
export function corConcorda(cor, lang, feminino) {
  if (lang !== 'es') return cor.en;
  return feminino && cor.esF ? cor.esF : cor.es;
}

/** "Touch the red ball!" / "¡Toca la pelota roja!" */
export function frasePedirCor(cor, obj, lang) {
  if (lang === 'es') return `¡Toca ${obj.esArt} ${obj.es} ${corConcorda(cor, 'es', obj.f)}!`;
  return `Touch the ${cor.en} ${obj.en}!`;
}

/** número antes de substantivo: "one" / "un" / "una" */
export function numeroAntes(n, lang, feminino) {
  if (lang === 'es' && n.valor === 1) return feminino ? 'una' : 'un';
  return n[lang];
}

const femininoEs = (p) => p.esArt === 'la' || p.esArt === 'las';

/** "three cats" / "tres gatos" / "one cat" / "un gato" */
export function quantidade(n, p, lang) {
  const um = n.valor === 1;
  if (lang === 'es') return `${numeroAntes(n, 'es', femininoEs(p))} ${um ? p.es : p.esPl}`;
  return `${n.en} ${um ? p.en : p.enPl}`;
}

/** "Find three cats!" / "¡Busca tres gatos!" */
export function frasePedirNumero(n, p, lang) {
  return lang === 'es' ? `¡Busca ${quantidade(n, p, 'es')}!` : `Find ${quantidade(n, p, 'en')}!`;
}

/** "Touch the nose!" / "¡Toca la nariz!" */
export function frasePedir(p, lang) {
  if (lang === 'es') return `¡Toca ${p.esArt} ${p.es}!`;
  return `Touch the ${p.en}!`;
}
export const podePedir = (p) => !!p.esArt && !['cumprimentos', 'cores', 'numeros'].includes(p.tema);

// ---- gostar ("I like apples" / "Me gustan las manzanas") ----
export const podeGostar = (p) => ['frutas', 'bichos', 'feira', 'cores'].includes(p.tema);

/** objeto do gostar: { en: 'apples', es: 'las manzanas', plural (es) } */
export function objetoGostar(p) {
  if (p.tema === 'cores') return { en: p.en, es: `el ${p.es}`, plural: false };
  if (p.massa) return { en: p.en, es: `${p.esArt} ${p.es}`, plural: false };
  if (p.plural) return { en: p.en, es: `${p.esArt} ${p.es}`, plural: true };
  const artPl = femininoEs(p) ? 'las' : 'los';
  return { en: p.enPl || p.en, es: `${artPl} ${p.esPl || p.es}`, plural: true };
}
/** começo da frase: "I like" / "Me gusta" / "Me gustan" */
export function inicioGostar(p, lang) {
  if (lang === 'es') return objetoGostar(p).plural ? 'Me gustan' : 'Me gusta';
  return 'I like';
}
/** "I like apples." / "Me gustan las manzanas." */
export function fraseGostar(p, lang) {
  return `${inicioGostar(p, lang)} ${objetoGostar(p)[lang]}.`;
}
/** blocos para montar: ["I", "like", "apples"] / ["Me", "gustan", "las manzanas"] */
export function blocosGostar(p, lang) {
  if (lang === 'es') return ['Me', objetoGostar(p).plural ? 'gustan' : 'gusta', objetoGostar(p).es];
  return ['I', 'like', objetoGostar(p).en];
}

// ---- ver e contar ("I see three cats." / "Veo tres gatos.") ----
export function fraseVer(n, p, lang) {
  return lang === 'es' ? `Veo ${quantidade(n, p, 'es')}.` : `I see ${quantidade(n, p, 'en')}.`;
}
export function blocosVer(n, p, lang) {
  const um = n.valor === 1;
  if (lang === 'es') return ['Veo', numeroAntes(n, 'es', femininoEs(p)), um ? p.es : p.esPl];
  return ['I', 'see', n.en, um ? p.en : p.enPl];
}

// ---------------- mini-diálogos (7–8 anos) ----------------
// pergunta do Leleco, resposta certa (dita pela Ivy) e duas erradas fixas (nunca respostas aceitáveis).
// figura: o que aparece na cena (nome de arte, 'cor:vermelho:bola', 'conta:3:gato').
export const DIALOGOS = [
  { id: 'nome', grupo: 1, figura: 'aceno',
    en: { p: "Hello! What's your name?", r: 'My name is Ivy.', e: ["I'm fine, thank you!", 'Good night!'] },
    es: { p: '¡Hola! ¿Cómo te llamas?', r: 'Me llamo Ivy.', e: ['¡Muy bien, gracias!', '¡Buenas noches!'] } },
  { id: 'comoesta', grupo: 1, figura: 'sol',
    en: { p: 'How are you?', r: "I'm fine, thank you!", e: ['My name is Ivy.', "It's a cat."] },
    es: { p: '¿Cómo estás?', r: '¡Muy bien, gracias!', e: ['Me llamo Ivy.', 'Es un gato.'] } },
  { id: 'obrigado', grupo: 1, figura: 'presente',
    en: { p: 'Thank you!', r: "You're welcome!", e: ['Good morning!', "I'm four years old."] },
    es: { p: '¡Gracias!', r: '¡De nada!', e: ['¡Buenos días!', 'Tengo cuatro años.'] } },
  { id: 'bomdia', grupo: 1, figura: 'sol-nascendo',
    en: { p: 'Good morning, Ivy!', r: 'Good morning, Leleco!', e: ['Good night, Leleco!', "You're welcome!"] },
    es: { p: '¡Buenos días, Ivy!', r: '¡Buenos días, Leleco!', e: ['¡Buenas noches, Leleco!', '¡De nada!'] } },
  { id: 'tchau', grupo: 1, figura: 'lua',
    en: { p: 'Goodbye! See you tomorrow!', r: 'Bye-bye! See you!', e: ["Hello! What's your name?", "It's red."] },
    es: { p: '¡Adiós! ¡Hasta mañana!', r: '¡Adiós! ¡Hasta luego!', e: ['¡Hola! ¿Cómo te llamas?', 'Es roja.'] } },
  { id: 'idade', grupo: 2, figura: 'bolo',
    en: { p: 'How old are you?', r: "I'm four years old.", e: ['My name is Ivy.', "It's a dog."] },
    es: { p: '¿Cuántos años tienes?', r: 'Tengo cuatro años.', e: ['Me llamo Ivy.', 'Es un perro.'] } },
  { id: 'oque', grupo: 2, figura: 'cachorro',
    en: { p: 'What is this?', r: "It's a dog.", e: ["It's a cat.", "I'm fine, thank you!"] },
    es: { p: '¿Qué es esto?', r: 'Es un perro.', e: ['Es un gato.', '¡Muy bien, gracias!'] } },
  { id: 'cor', grupo: 2, figura: 'cor:vermelho:bola',
    en: { p: 'What color is the ball?', r: "It's red.", e: ["It's blue.", "It's a dog."] },
    es: { p: '¿De qué color es la pelota?', r: 'Es roja.', e: ['Es azul.', 'Es un perro.'] } },
  { id: 'quantos', grupo: 2, figura: 'conta:3:gato',
    en: { p: 'How many cats?', r: 'Three cats.', e: ['Five cats.', 'Good morning!'] },
    es: { p: '¿Cuántos gatos hay?', r: 'Hay tres gatos.', e: ['Hay cinco gatos.', '¡Buenos días!'] } },
  { id: 'gosta', grupo: 2, figura: 'maca',
    en: { p: 'Do you like apples?', r: 'Yes, I like apples!', e: ["It's blue.", 'Good night!'] },
    es: { p: '¿Te gustan las manzanas?', r: '¡Sí, me gustan!', e: ['Es azul.', '¡Buenas noches!'] } },
];

// ---------------- falas do Leleco que não são palavras do vocabulário ----------------
export const LELECO = {
  ola: { en: 'Hello!', es: '¡Hola!' },
  tchau: { en: 'Bye-bye!', es: '¡Adiós!' },
  muitoBem: { en: 'Very good!', es: '¡Muy bien!' },
  denovo: { en: 'Try again!', es: '¡Otra vez!' },
};
