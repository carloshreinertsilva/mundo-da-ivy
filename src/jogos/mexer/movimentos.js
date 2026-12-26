// Catálogo dos movimentos do Mexe-Mexe. Só movimentos seguros para criança: nada de rolar no chão,
// nada de pular de lugar alto; os pulos são pequenos e no lugar.
//
// Campos:
//   nome      rótulo curto (aparece na plaquinha da cena)
//   emoji     dica visual (e substituto enquanto a arte da pose não chega)
//   quem      'ivy' | 'amora' (quem aparece fazendo a pose)
//   poses     uma pose (fica parada/animada) ou duas (alterna a cada batida: polichinelo_a / _b)
//   anim      animação CSS que sugere o movimento (classe .mex-anim-<anim>)
//   tipo      'vezes' (contagem por batidas) | 'segurar' (fica na pose enquanto as estrelas enchem)
//   fala      instrução da Ivy/Amora (por faixa: [3–4, 5–6, 7–8]; uma string vale para todas)
//   bom       elogio específico depois do "Consegui!"
//   faixaMin  faixa mínima (polichinelo só a partir de 5–6)
//   ordem     comando curto para "A Amora mandou" (sem o "A Amora mandou")
// Quem dá as instruções é a Ivy; no "A Amora mandou" quem manda é a Amora (os movimentos em que a figura
// é a própria Amora ficam fora do "mandou", para não aparecerem duas Amoras).

export const MOVIMENTOS = {
  cachorro: {
    nome: 'Cachorrinho', emoji: '🐶', quem: 'amora', poses: ['espreguicar'], anim: 'alongar', tipo: 'segurar',
    fala: ['Espreguiça como a Amora! Mãos no chão e bumbum para cima!', 'Espreguiça como a Amora! Mãos no chão e bumbum para cima!',
      'Alongamento de cachorro: mãos no chão, bumbum para cima e estica as costas!'],
    bom: 'Au au! Que espreguiçada gostosa!',
    ordem: 'espreguiça como cachorro',
  },
  espreguicar: {
    nome: 'Espreguiçar', emoji: '🙆', quem: 'ivy', poses: ['espreguicar'], anim: 'esticar', tipo: 'segurar',
    fala: 'Espreguiça bem gostoso! Estica os braços para cima!',
    bom: 'Que preguiça boa!',
    ordem: 'estica os braços para cima',
  },
  leleco: {
    nome: 'Voar como o Leleco', emoji: '🐦', quem: 'ivy', poses: ['aviao', 'bracos_cima'], anim: 'voar', tipo: 'vezes',
    fala: ['Voa como o Leleco! Abre as asas e bate, bate!', 'Voa como o Leleco! Bate as asas!',
      'Voa como o Leleco! Bate as asas bem devagar e depois bem rápido!'],
    bom: 'Piu piu! Você voou alto!',
    ordem: 'bate as asas como o Leleco',
  },
  girafa: {
    nome: 'Girafa', emoji: '🦒', quem: 'ivy', poses: ['girafa'], anim: 'esticar', tipo: 'segurar',
    fala: ['Fica alto como a girafa! Na ponta dos pés!', 'Fica bem alto como a girafa! Na ponta dos pés e braços para cima!',
      'Girafa! Na ponta dos pés, braços bem altos, e tenta não balançar!'],
    bom: 'Que girafa alta!',
    ordem: 'fica na ponta dos pés como a girafa',
  },
  sapo: {
    nome: 'Sapo', emoji: '🐸', quem: 'ivy', poses: ['sapo'], anim: 'pular', tipo: 'vezes',
    fala: ['Agacha como um sapo... e pula!', 'Agacha como um sapo, mãos nos joelhos... e pula!',
      'Sapo! Agacha, mãos nos joelhos, e dá um pulinho no lugar!'],
    bom: 'Croac! Que sapo pulador!',
    ordem: 'pula como o sapo',
  },
  tatu: {
    nome: 'Tatu-bola', emoji: '🦔', quem: 'ivy', poses: ['tatu'], anim: 'encolher', tipo: 'segurar',
    fala: ['Vira uma bolinha como o tatu! Abraça os joelhos.', 'Vira uma bolinha como o tatu-bola! Abraça os joelhos.',
      'Tatu-bola! Senta, abraça os joelhos e fica bem redondinho.'],
    bom: 'Que bolinha fofa!',
    ordem: 'vira uma bolinha como o tatu',
  },
  arvore: {
    nome: 'Árvore', emoji: '🌳', quem: 'ivy', poses: ['arvore'], anim: 'balancar', tipo: 'segurar',
    fala: ['Vira uma árvore! Levanta um pezinho. Se balançar, tudo bem!', 'Vira uma árvore! Um pé no chão e as mãos juntinhas.',
      'Árvore! Um pé apoiado na perna, mãos juntinhas, e respira devagar.'],
    bom: 'Que árvore forte!',
    ordem: 'vira uma árvore',
  },
  estatua: {
    nome: 'Estátua', emoji: '🗿', quem: 'ivy', poses: ['estatua'], anim: 'parado', tipo: 'segurar',
    fala: 'Estátua! Fica paradinho, paradinho!',
    bom: 'Nem mexeu! Que estátua!',
    ordem: 'fica parado como estátua',
  },
  polichinelo: {
    nome: 'Polichinelo', emoji: '⭐', quem: 'ivy', poses: ['polichinelo_a', 'polichinelo_b'], anim: 'polichinelo', tipo: 'vezes', faixaMin: 1,
    fala: ['Polichinelo! Abre e fecha!', 'Polichinelo! Abre e fecha, abre e fecha!', 'Polichinelo! Pula abrindo braços e pernas, e fecha!'],
    bom: 'Uau, que polichinelo!',
    ordem: 'faz polichinelo',
  },
  tocar_pes: {
    nome: 'Céu e pés', emoji: '🦶', quem: 'ivy', poses: ['bracos_cima', 'tocar_pes'], anim: 'sobe-desce', tipo: 'vezes',
    fala: ['Estica para o céu... e toca nos pés!', 'Mãos no céu... e agora toca nos pés!',
      'Estica para o céu e desce devagar até tocar nos pés!'],
    bom: 'Do céu até o chão!',
    ordem: 'toca nos pés',
  },
  marchar: {
    nome: 'Marchar', emoji: '🥁', quem: 'ivy', poses: ['marchar'], anim: 'marchar', tipo: 'vezes',
    fala: ['Marcha como soldadinho! Joelho para cima!', 'Marcha como soldadinho! Um, dois, joelho para cima!',
      'Marcha! Joelho bem alto e braço balançando!'],
    bom: 'Que marcha bonita!',
    ordem: 'marcha como soldadinho',
  },
  girar_bracos: {
    nome: 'Moinho', emoji: '🌀', quem: 'ivy', poses: ['girar_bracos'], anim: 'girar', tipo: 'vezes',
    fala: ['Gira os braços como um moinho!', 'Gira os braços como um moinho de vento!', 'Moinho! Gira os braços para frente... e para trás!'],
    bom: 'Que vento gostoso!',
    ordem: 'gira os braços',
  },
  pular_amora: {
    nome: 'Pular como a Amora', emoji: '🐕', quem: 'amora', poses: ['pulando'], anim: 'pular', tipo: 'vezes',
    fala: 'Pula como a Amora! Pulinho, pulinho!',
    bom: 'Au au! Pula muito!',
    ordem: 'dá pulinhos como a Amora',
  },
};

/** só para o "A Amora mandou": gestos rápidos que não precisam de arte própria */
export const GESTOS = {
  palmas: { nome: 'Palmas', emoji: '👏', quem: 'ivy', poses: ['bracos_cima'], anim: 'palmas', tipo: 'vezes', ordem: 'bate palmas', bom: 'Clap clap!' },
  cabeca: { nome: 'Mão na cabeça', emoji: '🙋', quem: 'ivy', poses: ['estatua'], anim: 'balancar', tipo: 'segurar', ordem: 'põe a mão na cabeça', bom: 'Isso!' },
  barriga: { nome: 'Mão na barriga', emoji: '🤲', quem: 'ivy', poses: ['respirar'], anim: 'respirar', tipo: 'segurar', ordem: 'põe a mão na barriga', bom: 'Isso!' },
  pe_um: { nome: 'Num pé só', emoji: '🦩', quem: 'ivy', poses: ['aviao'], anim: 'balancar', tipo: 'segurar', ordem: 'fica num pé só', faixaMin: 1, bom: 'Que equilíbrio!' },
};

export const RESPIRAR = { nome: 'Respirar', emoji: '🌸', quem: 'ivy', poses: ['respirar'], anim: 'respirar' };
export const DANCAR = { nome: 'Dança', emoji: '💃', quem: 'ivy', poses: ['bracos_cima', 'marchar'], anim: 'dancar' };

/** movimento (ou gesto) pelo id */
export function movimento(id) { return MOVIMENTOS[id] || GESTOS[id] || null; }

/** instrução do movimento para a faixa */
export function falaDe(mov, faixa) {
  const f = mov.fala;
  if (!f) return '';
  return Array.isArray(f) ? f[Math.min(faixa, f.length - 1)] : f;
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** "A Amora mandou: pula como o sapo!" */
export const ordemMandou = (mov) => `A Amora mandou: ${mov.ordem}!`;
/** pegadinha: "Pula como o sapo!" (sem o "A Amora mandou") */
export const ordemPegadinha = (mov) => `${cap(mov.ordem)}!`;
