// Níveis do jogo Memória, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8).
// Cada nível tem um `modo` (a mecânica) e os parâmetros dela:
//
//   modo 'pares'      pares: quantos pares no tabuleiro (2 a 10) · tipos: lista de tipos de par
//                     ('igual' | 'frutas' | 'sombra' | 'numero' | 'letra' | 'figura' | 'conta')
//                     espiar: ms com as cartas abertas no começo (0 = sem espiadinha)
//                     ate: maior número (numero) · contas: 'mais' | 'misto' (conta) · letras: 'vogais' | 'todas'
//   modo 'sumiu'      figuras: quantas aparecem · opcoes: quantos botões · olhar: ms até a cortina fechar
//                     sozinha (a criança pode tocar em "pronto!" antes; ~3 s na faixa 0, ~2 s na faixa 2)
//                     distratores: 'novos' (só figuras que não estavam) | 'misto' (algumas estavam)
//   modo 'sequencia'  tamanhos: comprimento da sequência em cada um dos 5 desafios · passo: ms por nota
//   modo 'casinhas'   casas: quantas casinhas · perguntas: quantos bichos achar por desafio · olhar: ms
//
// Ids estáveis e descritivos (o progresso salvo usa o id; a ordem pode mudar). Os 3 primeiros de cada faixa
// são grátis e mostram brincadeiras diferentes; o `nome` começa pela brincadeira (Pares, Quem sumiu?...).

const P = (id, nome, pares, tipos, extra = {}) => ({ id, nome, modo: 'pares', pares, tipos, ...extra });
const S = (id, nome, figuras, opcoes, olhar, distratores = 'novos') => ({ id, nome, modo: 'sumiu', figuras, opcoes, olhar, distratores, desafios: 5 });
const Q = (id, nome, tamanhos, passo) => ({ id, nome, modo: 'sequencia', tamanhos, passo, desafios: tamanhos.length });
const C = (id, nome, casas, perguntas, olhar) => ({ id, nome, modo: 'casinhas', casas, perguntas, olhar, desafios: 5 });

export const NIVEIS = [
  // ---------------- 3 e 4 anos (até 6 pares; espiadinha curta, pulável com um toque) ----------------
  // os 3 primeiros (grátis) já mostram três brincadeiras; sombras ficam para o fim da faixa
  [
    P('pares-2-bichos', 'Pares: dois bichos', 2, ['igual'], { espiar: 1500 }),
    S('sumiu-3', 'Quem sumiu? 3 figuras', 3, 3, 3000),
    C('casinhas-3', 'Onde estava? 3 casinhas', 3, 1, 3000),
    P('pares-3-bichos', 'Pares: três bichos', 3, ['igual'], { espiar: 1500 }),
    Q('sequencia-2', 'Sequência da Amora: 2 notas', [2, 2, 2, 2, 2], 700),
    P('pares-3-frutas', 'Pares: frutas', 3, ['frutas'], { espiar: 1500 }),
    S('sumiu-4', 'Quem sumiu? 4 figuras', 4, 3, 3000),
    P('pares-4-bichos', 'Pares: quatro bichos', 4, ['igual'], { espiar: 1500 }),
    C('casinhas-4', 'Onde estava? 4 casinhas', 4, 1, 3000),
    P('pares-4-numero', 'Pares: número e quantidade até 4', 4, ['numero'], { espiar: 1500, ate: 4 }),
    Q('sequencia-3', 'Sequência da Amora: até 3 notas', [2, 2, 3, 3, 3], 700),
    P('pares-5-bichos', 'Pares: cinco bichos', 5, ['igual'], { espiar: 1500 }),
    S('sumiu-5', 'Quem sumiu? 5 figuras', 5, 3, 3000),
    P('pares-3-sombra', 'Pares: bicho e sombra', 3, ['sombra'], { espiar: 1500 }),
    P('pares-6-bichos', 'Pares: seis bichos', 6, ['igual'], { espiar: 1500 }),
    P('pares-4-sombra', 'Pares: mais sombras', 4, ['sombra'], { espiar: 1500 }),
    P('pares-6-mistura', 'Pares: grande tabuleiro', 6, ['igual', 'frutas'], { espiar: 1500 }),
  ],
  // ---------------- 5 e 6 anos (até 4×4) ----------------
  [
    P('pares-4-bichos', 'Pares: quatro bichos', 4, ['igual'], { espiar: 1500 }),
    S('sumiu-4', 'Quem sumiu? 4 figuras', 4, 3, 2600),
    C('casinhas-4', 'Onde estava? 4 casinhas', 4, 1, 2600),
    P('pares-4-sombra', 'Pares: bicho e sombra', 4, ['sombra'], { espiar: 1500 }),
    Q('sequencia-4', 'Sequência da Amora: até 4 notas', [3, 3, 3, 4, 4], 600),
    P('pares-6-bichos', 'Pares: seis bichos', 6, ['igual'], { espiar: 1500 }),
    S('sumiu-5', 'Quem sumiu? 5 figuras', 5, 4, 2600),
    P('pares-5-numero', 'Pares: número e quantidade até 5', 5, ['numero'], { espiar: 1500, ate: 5 }),
    C('casinhas-5', 'Onde estava? 5 casinhas', 5, 1, 2600),
    P('pares-6-letra', 'Pares: letra grande e pequena', 6, ['letra'], { letras: 'vogais-e-mais' }),
    Q('sequencia-5', 'Sequência da Amora: até 5 notas', [3, 4, 4, 5, 5], 600),
    P('pares-6-figura', 'Pares: letra e figura', 6, ['figura']),
    S('sumiu-6', 'Quem sumiu? 6 figuras', 6, 4, 2800, 'misto'),
    P('pares-8-bichos', 'Pares: oito bichos', 8, ['igual']),
    P('pares-8-sombra', 'Pares: oito sombras', 8, ['sombra']),
    P('pares-6-numero', 'Pares: número e quantidade até 6', 6, ['numero'], { ate: 6 }),
    P('pares-8-mistura', 'Pares: grande mistura', 8, ['igual', 'sombra', 'numero', 'letra'], { ate: 6 }),
  ],
  // ---------------- 7 e 8 anos (até 4×5) ----------------
  [
    P('pares-6-bichos', 'Pares: seis bichos', 6, ['igual']),
    S('sumiu-5', 'Quem sumiu? 5 figuras', 5, 4, 2000, 'misto'),
    Q('sequencia-5', 'Sequência da Amora: até 5 notas', [3, 4, 4, 5, 5], 520),
    C('casinhas-5', 'Onde estava? 5 casinhas, 2 bichos', 5, 2, 2200),
    P('pares-6-figura', 'Pares: letra e figura', 6, ['figura']),
    S('sumiu-6', 'Quem sumiu? 6 figuras', 6, 4, 2200, 'misto'),
    P('pares-8-numero', 'Pares: número e quantidade até 10', 8, ['numero'], { ate: 10 }),
    C('casinhas-6', 'Onde estava? 6 casinhas, 2 bichos', 6, 2, 2400),
    P('pares-6-conta', 'Pares: conta e resultado', 6, ['conta'], { contas: 'mais' }),
    Q('sequencia-6', 'Sequência da Amora: até 6 notas', [4, 5, 5, 6, 6], 480),
    P('pares-8-letra', 'Pares: letra grande e pequena', 8, ['letra'], { letras: 'todas' }),
    P('pares-10-bichos', 'Pares: dez bichos', 10, ['igual']),
    Q('sequencia-7', 'Sequência da Amora: até 7 notas', [5, 6, 6, 7, 7], 450),
    P('pares-8-conta', 'Pares: contas de mais e de menos', 8, ['conta'], { contas: 'misto' }),
    P('pares-10-sombra', 'Pares: dez sombras', 10, ['sombra']),
    P('pares-10-figura', 'Pares: dez letras e figuras', 10, ['figura']),
    P('pares-10-mistura', 'Pares: grande mistura', 10, ['igual', 'sombra', 'numero', 'figura', 'conta'], { ate: 10, contas: 'misto' }),
  ],
];

export function niveisDaFaixa(faixa) {
  const lista = NIVEIS[Math.max(0, Math.min(2, faixa ?? 0))];
  return lista.map((n) => ({ ...n }));
}
