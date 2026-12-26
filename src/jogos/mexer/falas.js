// Frases fixas do Mexe-Mexe (gravação em lote: a lista completa vai em falas-voz.json, gerada a partir
// daqui e de movimentos.js). Toda frase é inteira (nada montado de pedaços), para soar natural gravada.
// quem: 'ivy' (padrão) ou 'amora'.

export const FALAS_MEXER = {
  // segurança (início de cada sessão)
  aviso: 'Antes de mexer: afasta das coisas ao redor!',
  avisoBracos: 'Abre os braços. Não pode bater em nada!',
  avisoPronto: 'Pronto? Então vamos!',

  // convite e instruções gerais
  comecar: ['Vamos mexer o corpo!', 'Hora de mexer!', 'Bora mexer o corpo!'],
  agoraVoce: 'Agora você! Faz junto comigo!',
  tocaConsegui: 'Conseguiu? Toca no Consegui!',
  elogios: ['Isso!', 'Muito bem!', 'Que demais!', 'Mandou bem!', 'Uau!', 'Que força!'],

  // A Amora mandou (quem fala é a Amora)
  mandouIntro0: 'Faz o que a Amora mandar!',
  mandouIntro: 'Só faz quando eu disser: A Amora mandou!',
  pegadinha: 'Hihi! Pegadinha! A Amora não mandou!',
  pegadinhaBem: 'Isso! A Amora não mandou! Você ficou paradinho!',
  mandouSim: 'A Amora mandou sim! Vamos fazer?',

  // dança da estátua
  estatuaIntro: 'Dança da estátua! Quando a música parar, congela!',
  dancar: ['Dança, dança!', 'Mexe, mexe!', 'Dança bem gostoso!'],
  estatua: 'Estátua!',
  congelou: ['Congelou! Fica paradinho!', 'Que estátua bonita! Paradinho!', 'Ninguém mexe!'],
  descongela: 'Descongela! Vamos dançar de novo!',
  tocaCongelei: 'Congelou? Toca no Congelei!',
  // 7–8 anos (e o fim da faixa 5–6): a estátua tem pose
  estatuaPose: {
    girafa: 'Estátua de girafa!', arvore: 'Estátua de árvore!', sapo: 'Estátua de sapo!', leleco: 'Estátua de passarinho!',
    espreguicar: 'Estátua espreguiçando!',
  },

  // sequência (7–8 anos)
  sequenciaIntro: 'Presta atenção na sequência!',
  sequenciaLembra: 'Lembra da sequência? Vamos lá!',

  // respiração (fim de cada sessão)
  respirarIntro: 'Agora vamos acalmar. Mãos na barriga.',
  cheiraFlor: 'Cheira a flor...',
  sopraVela: 'Sopra a vela...',
  respirarFim: 'Que calma gostosa!',

  // fim
  fim: ['Você mexeu muito! Parabéns!', 'Corpo acordado! Muito bem!'],

  // pausa ativa (convite da Ivy depois de um tempo de tela)
  pausaConvite: 'Vamos mexer o corpo? Só um minutinho!',
  pausaFim: 'Pronto! Corpo acordado! Vamos voltar a brincar?',
  pausaDepois: 'Tudo bem! Depois a gente mexe!',
};

/** frases que a Amora diz (o resto é da Ivy) */
export const DA_AMORA = new Set([
  FALAS_MEXER.mandouIntro0, FALAS_MEXER.mandouIntro, FALAS_MEXER.pegadinha, FALAS_MEXER.pegadinhaBem, FALAS_MEXER.mandouSim,
]);

/** sorteia uma frase de uma lista (ou devolve o texto) */
export const uma = (x, rng) => (Array.isArray(x) ? (rng ? rng.escolher(x) : x[Math.floor(Math.random() * x.length)]) : x);
