// Níveis do jogo Cozinha, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8). Os 3 primeiros de cada faixa são
// grátis (a trilha cuida do cadeado); cada faixa começa com uma atividade de cada tipo.
//
// tipos       'prato' | 'feira' | 'receita' (receita não se mistura com as outras: a rodada é a receita inteira)
// --- prato ---
//   modo      'livre' (toca e põe; toda comida vale) | 'cor' (uma cor por vez) | 'meta' (prato com lugares)
//   opcoes    quantas comidas na bancada (livre/cor)
//   metas     'arco' (5 cores) | 'almoco' (arroz, feijão, verde, laranja) | número de cores sorteadas
//   pratos    no modo meta: lista de tamanhos (ex.: [3, 3] = dois pratos de 3 cores)
//   festa     quantos doces "de vez em quando" aparecem na bancada (tocar não é erro)
//   nomes     escreve o nome da cor nos lugares do prato (7–8 anos)
// --- feira ---
//   modo      'contar' (põe N na cestinha) | 'dois' (dois pedidos juntos) | 'falta' (quantos faltam?) |
//             'soma' (quantos ao todo?) | 'lista' (completa a lista da receita)
//   max       maior número pedido; frutas: quantas frutas diferentes na banca; faceis: só frutas conhecidas
// --- receita ---
//   receita   'salada' | 'vitamina' | 'sanduiche' | 'espetinho' | 'sorteio'
//   modo      'tocar' (toca para fazer cada passo) | 'qual' (o que vem agora? entre `opcoes` cartões) |
//             'ordem' (todos os passos embaralhados, com o texto escrito)

export const NIVEIS = [
  // ---------------- 3 e 4 anos ----------------
  [
    { id: 'prato-livre', nome: 'Prato colorido: toca e põe', tipos: ['prato'], modo: 'livre', opcoes: 4 },
    { id: 'feira-ate3', nome: 'Feira: contar até 3', tipos: ['feira'], modo: 'contar', max: 3, frutas: 1, faceis: true },
    { id: 'receita-salada-tocar', nome: 'Salada de frutas (toca para fazer)', tipos: ['receita'], receita: 'salada', modo: 'tocar' },
    { id: 'prato-cor-2', nome: 'Prato: uma comida de cada cor (2 opções)', tipos: ['prato'], modo: 'cor', opcoes: 2 },
    { id: 'feira-ate3-mistura', nome: 'Feira: até 3, duas frutas na banca', tipos: ['feira'], modo: 'contar', max: 3, frutas: 2, faceis: true },
    { id: 'receita-vitamina-tocar', nome: 'Vitamina de banana (toca para fazer)', tipos: ['receita'], receita: 'vitamina', modo: 'tocar' },
    { id: 'prato-cor-3', nome: 'Prato: uma comida de cada cor (3 opções)', tipos: ['prato'], modo: 'cor', opcoes: 3 },
    { id: 'feira-ate4', nome: 'Feira: contar até 4', tipos: ['feira'], modo: 'contar', max: 4, frutas: 2, faceis: true },
    { id: 'receita-espetinho-tocar', nome: 'Espetinho de frutas (toca para fazer)', tipos: ['receita'], receita: 'espetinho', modo: 'tocar' },
    { id: 'prato-2cores', nome: 'Prato com duas cores', tipos: ['prato'], modo: 'meta', pratos: [2, 2, 2], opcoes: 4 },
    { id: 'feira-ate4-3frutas', nome: 'Feira: até 4, três frutas na banca', tipos: ['feira'], modo: 'contar', max: 4, frutas: 3, faceis: true },
    { id: 'receita-sanduiche-tocar', nome: 'Sanduíche natural (toca para fazer)', tipos: ['receita'], receita: 'sanduiche', modo: 'tocar' },
    { id: 'prato-cor-4', nome: 'Prato: uma comida de cada cor (4 opções)', tipos: ['prato'], modo: 'cor', opcoes: 4 },
    { id: 'receita-salada-qual', nome: 'Salada de frutas: o que vem agora?', tipos: ['receita'], receita: 'salada', modo: 'qual', opcoes: 2 },
    { id: 'mistura', nome: 'Feira e prato misturados', tipos: ['prato', 'feira'], modo: 'cor', opcoes: 3, max: 3, frutas: 2, faceis: true },
  ],
  // ---------------- 5 e 6 anos ----------------
  [
    { id: 'prato-3cores', nome: 'Prato: uma coisa vermelha, uma amarela e uma verde', tipos: ['prato'], modo: 'meta', pratos: [3, 3], metasFixas: ['vermelho', 'amarelo', 'verde'], opcoes: 6 },
    { id: 'feira-ate5', nome: 'Feira: contar até 5', tipos: ['feira'], modo: 'contar', max: 5, frutas: 2 },
    { id: 'receita-salada-qual', nome: 'Salada de frutas: o que vem agora?', tipos: ['receita'], receita: 'salada', modo: 'qual', opcoes: 3 },
    { id: 'prato-3cores-festa', nome: 'Prato de 3 cores (com doce de festa)', tipos: ['prato'], modo: 'meta', pratos: [3, 3], opcoes: 6, festa: 1 },
    { id: 'feira-dois', nome: 'Feira: dois pedidos juntos', tipos: ['feira'], modo: 'dois', max: 3, frutas: 3 },
    { id: 'receita-vitamina-qual', nome: 'Vitamina de banana: o que vem agora?', tipos: ['receita'], receita: 'vitamina', modo: 'qual', opcoes: 3 },
    { id: 'prato-4cores', nome: 'Prato de 4 cores', tipos: ['prato'], modo: 'meta', pratos: [4, 2], opcoes: 7, festa: 1 },
    { id: 'feira-ate6', nome: 'Feira: contar até 6', tipos: ['feira'], modo: 'contar', max: 6, frutas: 3 },
    { id: 'receita-espetinho-qual', nome: 'Espetinho de frutas: o que vem agora?', tipos: ['receita'], receita: 'espetinho', modo: 'qual', opcoes: 3 },
    { id: 'prato-arco', nome: 'Comer o arco-íris (5 cores)', tipos: ['prato'], modo: 'meta', pratos: ['arco'], opcoes: 8, festa: 1 },
    { id: 'feira-dois-4', nome: 'Feira: dois pedidos até 4', tipos: ['feira'], modo: 'dois', max: 4, frutas: 3 },
    { id: 'receita-sanduiche-qual', nome: 'Sanduíche natural: o que vem agora?', tipos: ['receita'], receita: 'sanduiche', modo: 'qual', opcoes: 3 },
    { id: 'prato-almoco', nome: 'Prato de almoço: arroz, feijão e salada', tipos: ['prato'], modo: 'meta', pratos: ['almoco', 2], opcoes: 7, festa: 1 },
    { id: 'mistura', nome: 'Feira e prato misturados', tipos: ['prato', 'feira'], modo: 'meta', pratos: [3], opcoes: 6, festa: 1, max: 5, frutas: 3 },
    { id: 'receita-sorteio-ordem', nome: 'Receita surpresa: põe em ordem', tipos: ['receita'], receita: 'sorteio', modo: 'ordem' },
  ],
  // ---------------- 7 e 8 anos ----------------
  [
    { id: 'prato-4cores', nome: 'Prato de 4 cores (com doce de festa)', tipos: ['prato'], modo: 'meta', pratos: [4, 2], opcoes: 8, festa: 2, nomes: true },
    { id: 'feira-falta', nome: 'Feira: quantos faltam para a receita?', tipos: ['feira'], modo: 'falta', max: 8 },
    { id: 'receita-salada-ordem', nome: 'Salada de frutas: põe em ordem', tipos: ['receita'], receita: 'salada', modo: 'ordem' },
    { id: 'prato-almoco', nome: 'Prato de almoço: arroz, feijão e salada', tipos: ['prato'], modo: 'meta', pratos: ['almoco', 2], opcoes: 8, festa: 2, nomes: true },
    { id: 'feira-soma', nome: 'Feira: quantos ao todo?', tipos: ['feira'], modo: 'soma', max: 8 },
    { id: 'receita-vitamina-ordem', nome: 'Vitamina de banana: põe em ordem', tipos: ['receita'], receita: 'vitamina', modo: 'ordem' },
    { id: 'prato-arco', nome: 'Comer o arco-íris', tipos: ['prato'], modo: 'meta', pratos: ['arco'], opcoes: 8, festa: 2, nomes: true },
    { id: 'feira-lista', nome: 'Feira: o que falta para a receita', tipos: ['feira'], modo: 'lista', max: 5, frutas: 3 },
    { id: 'receita-espetinho-ordem', nome: 'Espetinho de frutas: põe em ordem', tipos: ['receita'], receita: 'espetinho', modo: 'ordem' },
    { id: 'feira-falta-10', nome: 'Feira: quantos faltam (até 10)?', tipos: ['feira'], modo: 'falta', max: 10 },
    { id: 'prato-arco-almoco', nome: 'Arco-íris e almoço', tipos: ['prato'], modo: 'meta', pratos: ['arco', 1], opcoes: 8, festa: 2, nomes: true },
    { id: 'receita-sanduiche-ordem', nome: 'Sanduíche natural: põe em ordem', tipos: ['receita'], receita: 'sanduiche', modo: 'ordem' },
    { id: 'feira-soma-10', nome: 'Feira: quantos ao todo (até 10)?', tipos: ['feira'], modo: 'soma', max: 10 },
    { id: 'feira-lista-6', nome: 'Feira: lista grande da receita', tipos: ['feira'], modo: 'lista', max: 6, frutas: 3 },
    { id: 'mistura', nome: 'Grande feira: soma, falta e lista', tipos: ['feira'], modo: 'misto', max: 10, frutas: 3 },
    { id: 'receita-sorteio-ordem', nome: 'Receita surpresa: põe em ordem', tipos: ['receita'], receita: 'sorteio', modo: 'ordem' },
  ],
];

const DESAFIOS_PADRAO = [5, 6, 6];

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({ desafios: DESAFIOS_PADRAO[f], ...n }));
}
