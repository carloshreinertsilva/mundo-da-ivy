// Juntinhos: uma missão por dia para criança e adulto, longe da tela (telas/juntinhos.js).
// Textos em docs/juntinhos/roteiros.json. `fala` precisa ser igual ao gravado; treina e cuidado são só para o adulto ler.
// artes: nome em assets/art ou caminho de uma imagem. A ordem alterna os tipos de brincadeira.
export const MISSOES = [
  { id: 'caca-ao-vermelho', nome: 'Caça ao vermelho', min: 3, artes: ['maca', 'coracao', 'morango'], treina: 'cores e atenção', fala: 'Missão de hoje: vocês dois vão procurar três coisas vermelhas pela casa. Quando achar, encosta a mão e grita: vermelho!' },
  { id: 'espelho-magico', nome: 'Espelho mágico', min: 3, artes: ['assets/chars/mexer/ivy_girafa.webp', 'assets/chars/mexer/ivy_girafa.webp'], treina: 'atenção e movimento', fala: 'Fiquem um na frente do outro. Um é a pessoa, o outro é o espelho. O espelho copia tudo! Depois vocês trocam.' },
  { id: 'rosa-espinho-e-semente', nome: 'Rosa, espinho e semente', min: 4, artes: ['rosa', 'cacto', 'muda'], treina: 'falar do que sente', fala: 'Cada um conta três coisas. Uma coisa boa de hoje, uma coisa chata de hoje e uma coisa que quer fazer amanhã.' },
  { id: 'ajudante-da-mesa', nome: 'Ajudante da mesa', min: 4, artes: ['prato', 'colher', 'copo'], treina: 'contar e ajudar', fala: 'Hoje você é o ajudante da mesa! Quantas pessoas vão comer? Conta e coloca uma colher para cada uma.' },
  { id: 'restaurante-da-casa', nome: 'Restaurante da casa', min: 5, artes: ['prato', 'assets/chars/cozinha/ivy_chef.webp', 'pizza'], treina: 'papéis e linguagem', fala: 'Abriu um restaurante na sua casa! Um é o cliente, o outro é o garçom. O que tem de bom para comer hoje?' },
  { id: 'redondo-redondo', nome: 'Redondo, redondo', min: 3, artes: ['prato', 'bola', 'laranja'], treina: 'formas', fala: 'Vamos procurar coisas redondas! Pode ser um prato, um botão, uma bola. Será que vocês acham quatro?' },
  { id: 'estatua-a-dois', nome: 'Estátua a dois', min: 3, artes: ['nota-musical', 'assets/chars/mexer/ivy_estatua.webp', 'nota-musical'], treina: 'autocontrole', fala: 'Cantem uma música juntos e dancem bastante. Quando a música parar, todo mundo vira estátua. Quem vai se mexer primeiro?' },
  { id: 'quando-voce-era-pequeno', nome: 'Quando você era pequeno', min: 5, artes: ['ioio', 'pipa', 'bola'], treina: 'escuta e memória', fala: 'Pergunta para o adulto: do que você brincava quando era do meu tamanho? Depois, brinquem disso um pouquinho!' },
  { id: 'prova-de-olhos-fechados', nome: 'Prova de olhos fechados', min: 4, artes: ['nariz', 'boca', 'mao'], treina: 'sentidos e vocabulário', cuidado: 'Use pedacinhos macios de algo que a criança já come sempre.', fala: 'Fecha os olhos! O adulto coloca na sua mão uma comida que você já conhece. Cheira e morde um pedacinho. Que comida é essa?' },
  { id: 'doutor-dos-brinquedos', nome: 'Doutor dos brinquedos', min: 5, artes: ['ursinho', 'coracao'], treina: 'cuidar do outro', fala: 'Um brinquedo está dodói! Escolham quem é o doutor. Escuta o coração dele, pergunta onde dói e faz um carinho.' },
  { id: 'comeca-igual', nome: 'Começa igual', min: 4, artes: ['boca', 'livro', 'orelha'], treina: 'sons das letras', fala: 'Escolhe uma pessoa da sua casa. Qual é o primeiro som do nome dela? Agora procurem duas coisas que começam com esse mesmo som.' },
  { id: 'andar-de-bicho', nome: 'Andar de bicho', min: 3, artes: ['sapo', 'elefante', 'pinguim'], treina: 'coordenação', fala: 'Cada um escolhe um bicho e anda igual a ele até a porta. O outro tem que adivinhar qual é o bicho!' },
  { id: 'tres-elogios', nome: 'Três elogios', min: 3, artes: ['coracao', 'estrela', 'coracao'], treina: 'carinho e autoestima', fala: 'Olhem um para o outro. Cada um fala três coisas de que gosta no outro. No final, um abraço bem apertado!' },
  { id: 'salada-de-cores', nome: 'Salada de cores', min: 5, artes: ['tomate', 'brocolis', 'cenoura'], treina: 'cores e alimentação', fala: 'Olhem as frutas e as verduras que tem em casa. Quantas cores diferentes vocês encontram? Escolham uma para comer juntos.' },
  { id: 'teatro-de-sombras', nome: 'Teatro de sombras', min: 5, artes: ['passarinho', 'lampada', 'coelho'], treina: 'criatividade', cuidado: 'Deixe uma luzinha acesa se a criança não gosta do escuro.', fala: 'Apaguem a luz e acendam uma lanterna na parede. Façam bichos de sombra com as mãos. Que bicho apareceu?' },
  { id: 'pares-de-meia', nome: 'Pares de meia', min: 5, artes: ['meias', 'meias'], treina: 'comparar e contar', fala: 'As meias se perderam! Peguem um montinho de meias e achem os pares. Depois contem: quantos pares vocês formaram?' },
  { id: 'chao-de-rio', nome: 'Chão de rio', min: 5, artes: ['peixe', 'pe', 'pe'], treina: 'equilíbrio', cuidado: 'Deixe o caminho longe de quinas e segure a mão: almofada escorrega.', fala: 'O chão virou um rio! Coloquem almofadas no chão para fazer um caminho e atravessem devagar, de mãos dadas.' },
  { id: 'historia-de-dois', nome: 'História de dois', min: 5, artes: ['pato', 'chapeu', 'livro'], treina: 'imaginação e fala', fala: 'Vamos inventar uma história! Um fala um pedacinho, o outro continua. Começa assim: era uma vez um pato que tinha um chapéu...' },
  { id: 'maior-e-menor', nome: 'Maior e menor', min: 4, artes: ['ursinho', 'ursinho', 'ursinho'], treina: 'tamanhos', fala: 'Cada um pega três brinquedos. Agora coloquem todos em fila, do menorzinho até o maior.' },
  { id: 'meia-na-cesta', nome: 'Meia na cesta', min: 4, artes: ['meias', 'cesta'], treina: 'mira e contagem', fala: 'Façam uma bolinha com uma meia. Agora joguem na cesta, um de cada vez. Quantas vocês acertam juntos, até dez?' },
];

const DIA = 86400000;
/** a missão muda a cada dia e só repete depois de passar por todas */
export function missaoDoDia(data) {
  const n = Math.round(Date.parse(`${data}T00:00:00Z`) / DIA);
  return MISSOES[((n % MISSOES.length) + MISSOES.length) % MISSOES.length];
}

export const FALAS_JUNTINHOS = { chama: 'Chama um adulto! Vocês dois têm uma missão.', feito: 'Deu certo? Oba! Vocês ganharam um carimbo!', dupla: 'Vocês formam uma dupla incrível!' };
