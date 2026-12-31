// Dados do jogo Cozinha ("Feira e Cozinha da Ivy"): cores dos alimentos, frutas da feira e receitas.
//
// Abordagem: Guia Alimentar para a População Brasileira (Ministério da Saúde, 2014) — comida de verdade
// (in natura e minimamente processada) é "de todo dia"; doces e ultraprocessados são "de vez em quando".
// Nada de "proibido", "ruim", culpa, calorias, peso ou corpo. A Amora (cachorro) não come comida de gente:
// só ração ou petisco de cachorro.
//
// Figuras: Fluent Emoji (Flat) de assets/art — ver src/dados/arte.js (categorias 'comida' e 'cozinha').

/** cores do "prato arco-íris": nome (substantivo, para comentar), feminino (para "uma comida ___") e tom */
export const CORES = {
  vermelho: { nome: 'vermelho', fem: 'vermelha', hex: '#F2545B' },
  laranja: { nome: 'laranja', fem: 'laranja', hex: '#FF9F45' },
  amarelo: { nome: 'amarelo', fem: 'amarela', hex: '#FFD23F' },
  verde: { nome: 'verde', fem: 'verde', hex: '#7CC96B' },
  roxo: { nome: 'roxo', fem: 'roxa', hex: '#9B6BCB' },
  branco: { nome: 'branco', fem: 'branca', hex: '#FFFFFF' },
  marrom: { nome: 'marrom', fem: 'marrom', hex: '#A0694B' },
};
export const ARCO_IRIS = ['vermelho', 'laranja', 'amarelo', 'verde', 'roxo'];

/** alimentos de todo dia, por cor (só os de cor bem clara na figura) */
export const POR_COR = {
  vermelho: ['maca', 'morango', 'tomate', 'melancia', 'cereja'],
  laranja: ['cenoura', 'laranja', 'pessego'],
  amarelo: ['banana', 'milho', 'manga'],
  verde: ['brocolis', 'alface', 'pepino', 'kiwi', 'abacate', 'ervilha', 'maca-verde', 'pimentao', 'pera'],
  roxo: ['uva', 'berinjela', 'mirtilo'],
  branco: ['arroz'],
  marrom: ['feijao'],
};
export const COR_DE = Object.fromEntries(Object.entries(POR_COR).flatMap(([cor, l]) => l.map((n) => [n, cor])));

/** "de vez em quando" (dia de festa): aparecem no prato das faixas maiores; tocar não é erro */
export const FESTA = ['bolo', 'sorvete', 'pirulito', 'biscoito', 'chocolate', 'rosquinha', 'bolinho'];

/** frutas e legumes da feira: plural e gênero (para "três bananas", "dois tomates") */
export const FEIRA = {
  banana: { plural: 'bananas', fem: true },
  maca: { plural: 'maçãs', fem: true },
  laranja: { plural: 'laranjas', fem: true },
  morango: { plural: 'morangos', fem: false },
  pera: { plural: 'peras', fem: true },
  kiwi: { plural: 'kiwis', fem: false },
  manga: { plural: 'mangas', fem: true },
  abacate: { plural: 'abacates', fem: false },
  cenoura: { plural: 'cenouras', fem: true },
  tomate: { plural: 'tomates', fem: false },
  pepino: { plural: 'pepinos', fem: false },
  batata: { plural: 'batatas', fem: true },
};
export const FEIRA_FACIL = ['banana', 'maca', 'laranja', 'morango', 'cenoura', 'tomate']; // 3–4 anos

// ---------------- receitas ----------------
// Cada passo: { id, texto (falado; aparece escrito para 7–8 anos), curto (rótulo do cartão), figuras
// (nomes de arte; 'ivy_maos' e 'liquidificador' são figuras próprias), adulto (faca, liquidificador,
// palito: "com um adulto"), acao (animação ao fazer: lavar | descascar | cortar | por | misturar | bater | servir) }.
const LAVAR_MAOS = {
  id: 'maos', texto: 'Primeiro, lavar as mãos com água e sabonete!', curto: 'Lavar as mãos',
  figuras: ['ivy_maos'], acao: 'lavar',
};

export const RECEITAS = {
  salada: {
    nome: 'Salada de frutas', falaNome: 'salada de frutas',
    prato: { base: 'tigela', em_cima: ['banana', 'morango', 'maca', 'uva'] },
    intro: 'Vamos fazer salada de frutas!',
    fim: 'Hum! A salada de frutas ficou pronta!',
    passos: [
      LAVAR_MAOS,
      { id: 'lavar', texto: 'Lavar as frutas na água.', curto: 'Lavar as frutas', figuras: ['torneira', 'maca', 'morango'], acao: 'lavar' },
      { id: 'cortar', texto: 'Um adulto corta as frutas em pedacinhos.', curto: 'Cortar', figuras: ['faca', 'banana'], adulto: true, acao: 'cortar' },
      { id: 'por', texto: 'Pôr as frutas na tigela.', curto: 'Pôr na tigela', figuras: ['tigela', 'morango', 'uva'], acao: 'por' },
      { id: 'misturar', texto: 'Misturar com a colher.', curto: 'Misturar', figuras: ['colher', 'tigela'], acao: 'misturar' },
      { id: 'servir', texto: 'Servir e comer juntos!', curto: 'Servir', figuras: ['tigela', 'colher', 'coracao'], acao: 'servir' },
    ],
  },
  vitamina: {
    nome: 'Vitamina de banana', falaNome: 'vitamina de banana',
    prato: { base: 'copo', em_cima: ['banana'] },
    intro: 'Vamos fazer vitamina de banana!',
    fim: 'Hum! A vitamina de banana ficou pronta!',
    extra: { depois: 'bater', texto: 'Não precisa de açúcar: a banana já é docinha!' },
    passos: [
      LAVAR_MAOS,
      { id: 'descascar', texto: 'Descascar a banana.', curto: 'Descascar a banana', figuras: ['banana'], acao: 'descascar' },
      { id: 'por', texto: 'Com um adulto, pôr a banana e o leite no liquidificador.', curto: 'Pôr no liquidificador', figuras: ['banana', 'leite', 'liquidificador'], adulto: true, acao: 'por' },
      { id: 'bater', texto: 'Um adulto liga o liquidificador e bate tudo.', curto: 'Bater', figuras: ['liquidificador'], adulto: true, acao: 'bater' },
      { id: 'servir', texto: 'Servir no copo e beber!', curto: 'Servir no copo', figuras: ['copo'], acao: 'servir' },
    ],
  },
  sanduiche: {
    nome: 'Sanduíche natural', falaNome: 'sanduíche natural',
    prato: { base: 'prato', em_cima: ['sanduiche'] },
    intro: 'Vamos fazer sanduíche natural!',
    fim: 'Hum! O sanduíche natural ficou pronto!',
    passos: [
      LAVAR_MAOS,
      { id: 'lavar', texto: 'Lavar a alface e o tomate.', curto: 'Lavar a alface e o tomate', figuras: ['torneira', 'alface', 'tomate'], acao: 'lavar' },
      { id: 'cortar', texto: 'Um adulto corta o tomate em rodelas.', curto: 'Cortar', figuras: ['faca', 'tomate'], adulto: true, acao: 'cortar' },
      { id: 'queijo', texto: 'Pôr o queijo no pão.', curto: 'Queijo no pão', figuras: ['pao', 'queijo'], acao: 'por', livre: 'recheio' },
      { id: 'salada', texto: 'Pôr a alface e o tomate.', curto: 'Alface e tomate', figuras: ['alface', 'tomate'], acao: 'por', livre: 'recheio' },
      { id: 'fechar', texto: 'Fechar com a outra fatia de pão!', curto: 'Fechar o sanduíche', figuras: ['sanduiche'], acao: 'servir' },
    ],
  },
  espetinho: {
    nome: 'Espetinho de frutas', falaNome: 'espetinho de frutas',
    prato: { base: 'prato', em_cima: ['morango', 'kiwi', 'banana', 'uva'], espeto: true },
    intro: 'Vamos fazer espetinho de frutas!',
    fim: 'Hum! O espetinho de frutas ficou pronto!',
    passos: [
      LAVAR_MAOS,
      { id: 'lavar', texto: 'Lavar as frutas na água.', curto: 'Lavar as frutas', figuras: ['torneira', 'morango', 'uva'], acao: 'lavar' },
      { id: 'cortar', texto: 'Um adulto corta as frutas em pedaços.', curto: 'Cortar', figuras: ['faca', 'banana', 'kiwi'], adulto: true, acao: 'cortar' },
      { id: 'espetar', texto: 'Com um adulto, pôr as frutas no palito, uma de cada cor.', curto: 'Pôr no palito', figuras: ['morango', 'kiwi', 'banana'], adulto: true, acao: 'por' },
      { id: 'servir', texto: 'Servir no prato e comer juntos!', curto: 'Servir', figuras: ['prato', 'coracao'], acao: 'servir' },
    ],
  },
};

// ---------------- figuras próprias (personagens da cozinha e liquidificador) ----------------
// Personagens: arte do agente Arte em assets/chars/cozinha/; se o arquivo ainda não existir, a Ivy/Amora
// parada de assets/chars/ entra no lugar com uma figurinha de dica ao lado.
export const PERSONAGENS = {
  ivy_chef: { src: 'assets/chars/cozinha/ivy_chef.webp', reserva: 'assets/chars/ivy.webp', dica: 'tigela' },
  ivy_maos: { src: 'assets/chars/cozinha/ivy_maos.webp', reserva: 'assets/chars/ivy.webp', dica: 'sabonete' },
  ivy_prato: { src: 'assets/chars/cozinha/ivy_prato.webp', reserva: 'assets/chars/ivy.webp', dica: 'prato' },
  amora_feira: { src: 'assets/chars/cozinha/amora_feira.webp', reserva: 'assets/chars/amora.webp', dica: 'cesta' },
};

/** liquidificador (não existe no Fluent Emoji): desenho simples no mesmo traço */
export const SVG_LIQUIDIFICADOR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<path d="M9 4h14l-2 15H11z" fill="#CDEBF7" stroke="#5A8CA8" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M10.2 11h11.6l-1 8H11.2z" fill="#FFE27A"/>
<rect x="8" y="2.5" width="16" height="3" rx="1.5" fill="#7A6F87"/>
<path d="M9.5 19h13l1.5 9.5H8z" fill="#F2545B" stroke="#B83A41" stroke-width="1.2" stroke-linejoin="round"/>
<circle cx="16" cy="24" r="2" fill="#fff"/>
</svg>`;

/** "com um adulto": adulto e criança de mãos dadas */
export const SVG_ADULTO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<circle cx="11" cy="7" r="4" fill="#C98A5E"/><path d="M5.5 29v-9a5.5 5.5 0 0 1 11 0v9z" fill="#3D6FD9"/>
<circle cx="23" cy="14" r="3.2" fill="#E8B48A"/><path d="M18.6 29v-6.5a4.4 4.4 0 0 1 8.8 0V29z" fill="#F0508A"/>
<path d="M16.5 22.5h2.6" stroke="#C98A5E" stroke-width="2" stroke-linecap="round"/>
</svg>`;
