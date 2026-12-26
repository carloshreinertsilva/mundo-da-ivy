// Habilidades em linguagem de família: o que cada jogo treina, como contar isso aos pais e o que fazer junto,
// longe da tela. Só aparece na Área dos pais (texto escrito, sem voz).
// Não supõe se é menino ou menina. Não promete resultado: descreve o que aconteceu nos jogos.
//
//   HABILIDADES[id] = { bem(itensDominados) -> frase, treino: frase, item?(item, troca) -> frase }

const listar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
const porAlfabeto = (l) => [...l].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const maior = (l) => Math.max(...l.map(Number));
/** frase com as letras, quando são poucas; com a quantidade, quando são muitas */
const comLetras = (base, l) => (!l.length ? base : l.length <= 6 ? `${base}: ${listar(porAlfabeto(l))}` : `${base} (${l.length} letras)`);
const letraDificil = (l, troca) => (troca ? `A letra ${l}, que às vezes troca por ${troca}` : `A letra ${l}`);
const ateNumero = (base, l) => (l.length ? `${base} até ${maior(l)}` : base);

export const HABILIDADES = {
  'letras.reconhecer': { bem: (l) => comLetras('Reconhece letras pelo nome', l), treino: 'Reconhecer as letras pelo nome', item: letraDificil },
  'letras.inicial': { bem: (l) => comLetras('Percebe com que letra a palavra começa', l), treino: 'Perceber com que letra a palavra começa', item: letraDificil },
  'letras.par': { bem: () => 'Liga a letra grande com a pequena', treino: 'Ligar a letra grande com a pequena' },
  'letras.completar': { bem: () => 'Descobre a letra que falta na palavra', treino: 'Descobrir a letra que falta na palavra' },
  'letras.montar': { bem: () => 'Monta palavras letra por letra', treino: 'Montar palavras letra por letra' },
  'letras.ordem': { bem: () => 'Sabe a ordem do alfabeto', treino: 'A ordem do alfabeto' },

  'letras.rimar': { bem: () => 'Percebe palavras que rimam', treino: 'Perceber palavras que rimam' },

  'numeros.padrao': { bem: () => 'Descobre o que vem depois numa sequência de figuras', treino: 'Descobrir o que vem depois numa sequência' },
  'numeros.contar': { bem: (l) => ateNumero('Conta objetos', l), treino: 'Contar objetos, um por um', item: (n) => `Contar grupos de ${n}` },
  'numeros.reconhecer': { bem: (l) => ateNumero('Reconhece os números escritos', l), treino: 'Reconhecer os números escritos', item: (n, t) => (t ? `O número ${n}, que às vezes troca por ${t}` : `O número ${n}`) },
  'numeros.comparar': { bem: () => 'Vê onde tem mais e onde tem menos', treino: 'Comparar onde tem mais e onde tem menos' },
  'numeros.ordem': { bem: () => 'Sabe que número vem antes e depois', treino: 'Que número vem antes e depois' },
  'numeros.somar': { bem: () => 'Junta quantidades e faz somas', treino: 'Juntar quantidades e somar' },
  'numeros.subtrair': { bem: () => 'Tira quantidades e diz quanto sobra', treino: 'Tirar quantidades e dizer quanto sobra' },
  'numeros.dezenas': { bem: () => 'Entende dezenas e unidades', treino: 'Dezenas e unidades' },
  'numeros.grupos': { bem: () => 'Soma grupos iguais, o começo da multiplicação', treino: 'Somar grupos iguais' },

  'bichos.reconhecer': { bem: () => 'Reconhece os bichos pela sombra e pelo som', treino: 'Reconhecer os bichos pela sombra e pelo som' },
  'bichos.mora': { bem: () => 'Sabe onde os bichos vivem', treino: 'Onde os bichos vivem' },
  'bichos.classificar': { bem: () => 'Agrupa os bichos pelas características', treino: 'Agrupar os bichos pelas características' },
  'bichos.pistas': { bem: () => 'Junta pistas para descobrir o bicho', treino: 'Juntar pistas para descobrir o bicho' },

  'idiomas.en': { bem: (l) => palavras(l, 'inglês'), treino: 'As primeiras palavras em inglês' },
  'idiomas.es': { bem: (l) => palavras(l, 'espanhol'), treino: 'As primeiras palavras em espanhol' },
};
function palavras(l, lingua) {
  return l.length > 1 ? `Reconhece ${l.length} palavras em ${lingua}` : `Reconhece as primeiras palavras em ${lingua}`;
}

/** jogos que treinam sem pergunta e resposta: entram em "Também praticou" */
export const PRATICAS = {
  memoria: 'memória e atenção',
  quebracabeca: 'encaixe e observação',
  tracar: 'firmeza da mão para escrever',
  musica: 'ritmo e escuta',
  mexer: 'equilíbrio e movimento',
  cozinha: 'alimentação e ordem das coisas',
  colorir: 'cores e capricho',
  desenhar: 'criatividade',
  amora: 'cuidado com a Amora',
  cade: 'atenção e observação',
  sentir: 'nomear o que sente',
  rotina: 'os cuidados do dia a dia',
  junto: 'esperar a vez e jogar junto',
  karaoke: 'cantar no ritmo',
};

// ---------------- fazer junto (sem tela, poucos minutos, com o que há em casa) ----------------
const LETRAS_RARAS = 'HKQWXYZ';

const POR_HABILIDADE = {
  'letras.par': ['Escrevam o nome da família com letras grandes e, embaixo, com letras pequenas. Quais mudam mais?'],
  'letras.completar': ['Escreva uma palavra curta, cubra uma letra com o dedo e peça para adivinhar qual é. Depois troquem.'],
  'letras.montar': ['Recortem letras de uma embalagem e montem juntos o nome de alguém da casa.'],
  'letras.ordem': ['Cantem o alfabeto andando pela casa: um passo para cada letra.'],
  'letras.rimar': ['Digam palavras que rimam com pão, uma de cada vez. Vale palavra inventada!'],
  'numeros.padrao': ['Façam uma fila de colheres e garfos: colher, garfo, colher, garfo. O que vem depois?'],
  'numeros.contar': ['Contem juntos os degraus, os talheres ou os botões da roupa, tocando em cada um.', 'Peça ajuda para pôr a mesa: quantos pratos? E quantos copos?'],
  'numeros.reconhecer': ['Procurem números pela casa: no relógio, no controle remoto, nas embalagens.'],
  'numeros.comparar': ['Façam dois montinhos de feijão. Qual tem mais? Contem para conferir.'],
  'numeros.ordem': ['Um diz um número e o outro diz o que vem depois. Depois, tentem o que vem antes.'],
  'numeros.somar': ['Na hora do lanche: duas uvas mais três uvas, quantas são? Juntem, contem e comam.'],
  'numeros.subtrair': ['Ponham cinco tampinhas na mesa. Escondam duas na mão. Quantas ficaram?'],
  'numeros.dezenas': ['Juntem palitos em grupos de dez. Quantos grupos deu? E quantos sobraram?'],
  'numeros.grupos': ['Ponham três biscoitos em cada prato, em dois pratos. Quantos são ao todo?'],
  'bichos.reconhecer': ['Um imita o som ou o jeito de um bicho e o outro adivinha. Depois troquem.'],
  'bichos.mora': ['Escolham um bicho e conversem: onde ele dorme? O que ele come?'],
  'bichos.classificar': ['Digam bichos que voam, um de cada vez. Quem repetir, imita o bicho.'],
  'bichos.pistas': ['Pense num bicho e dê três pistas. Depois é a sua vez de adivinhar.'],
  'idiomas.en': ['Pergunte como se diz em inglês o nome de uma fruta ou de um bicho. Deixe a criança ensinar você.'],
  'idiomas.es': ['Pergunte como se diz em espanhol o nome de uma fruta ou de um bicho. Deixe a criança ensinar você.'],
};
const POR_JOGO = {
  memoria: ['Ponham cinco objetos na mesa. Um fecha os olhos, o outro tira um. Qual sumiu?'],
  quebracabeca: ['Recortem a foto de um folheto em quatro pedaços e montem de novo.'],
  tracar: ['Desenhem letras com o dedo na farinha, na areia ou no vapor do espelho.'],
  musica: ['Um bate palmas num ritmo curto e o outro repete. Depois troquem.'],
  mexer: ['Brinquem de estátua: dancem juntos e parem quando a música parar.'],
  cozinha: ['Deixe a criança lavar uma fruta e montar um pratinho com três cores.'],
  colorir: ['Escolham uma cor e procurem cinco coisas dessa cor pela casa.'],
  desenhar: ['Façam um desenho a dois: cada um desenha um pedacinho de cada vez.'],
  cade: ['Escondam um brinquedo e deem dicas: está quente, está frio!'],
  sentir: ['Façam caretas no espelho: feliz, triste, brava, com medo. O que deixa cada um assim?'],
  rotina: ['Escovem os dentes juntos hoje, em cima, embaixo e atrás.'],
  junto: ['Joguem de novo com cartas de verdade ou tampinhas: quem acha o par?'],
  karaoke: ['Cantem juntos a música preferida no caminho ou no banho.'],
  amora: ['Conversem: o que a Amora precisa todo dia? E o que a gente precisa?'],
};
const GERAIS = [
  ['Um começa uma história com uma frase e o outro continua. Vejam até onde ela vai.'],
  ['Antes de dormir, cada um conta a parte mais legal do dia.'],
  ['Procurem em casa uma coisa redonda, uma quadrada e uma triangular.'],
].flat();

/** uma ideia por dia: primeiro o que está sendo treinado, depois o que foi jogado, depois uma geral */
export function escolherJunto({ faixa, treinando, jogos, data }) {
  const n = Math.floor(Date.parse(`${data}T00:00:00Z`) / 86400000);
  const opcoes = [];
  for (const t of treinando) {
    if (t.item && t.hab.startsWith('letras.')) {
      opcoes.push(LETRAS_RARAS.includes(t.item)
        ? `Procurem a letra ${t.item} em nomes de pessoas, placas e embalagens.`
        : `Procurem juntos três coisas em casa que começam com ${t.item}.`);
    } else if (t.item && t.hab === 'numeros.contar') {
      opcoes.push(`Separem ${t.item} tampinhas ou feijões e contem juntos, tocando em cada um.`);
    } else opcoes.push(...(POR_HABILIDADE[t.hab] || []));
  }
  if (!opcoes.length) for (const j of jogos) opcoes.push(...(POR_JOGO[j] || []));
  if (!opcoes.length) opcoes.push(...GERAIS);
  return opcoes[n % opcoes.length];
}
