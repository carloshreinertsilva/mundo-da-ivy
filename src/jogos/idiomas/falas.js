// Falas em pt-BR do jogo Idiomas (Ivy explica; o Leleco fala no idioma da rodada).
// Módulo puro: também é lido por gerar-falas.mjs (falas-voz.json).

export const NOME_IDIOMA = { en: 'inglês', es: 'espanhol' };

export const FALAS_IDIOMAS = {
  // abertura da rodada (a Ivy apresenta; o Leleco diz "Hello!"/"¡Hola!")
  chegouEn: 'O Leleco voltou de viagem! Ele trouxe palavras em inglês.',
  chegouEs: 'O Leleco voltou de viagem! Ele trouxe palavras em espanhol.',
  // instruções por mecânica
  ouvir: 'Escuta o Leleco e toca na figura!',
  pedir: 'O Leleco vai pedir. Escuta e toca!',
  memoria: 'Acha os pares: a figura e o som!',
  lerFigura: 'Lê a palavra e toca na figura!',
  lerPalavra: 'Qual é a palavra dessa figura?',
  completar: 'Completa a frase! Toca no bloquinho certo.',
  montar: 'Monta a frase! Toca os bloquinhos na ordem.',
  dialogo: 'O Leleco perguntou. Toca na resposta!',
  // ajuda
  tocaLeleco: 'Toca no Leleco para ouvir de novo!',
  ouvirDeNovo: 'Ouvir de novo',
  dicaMemoria: 'Vira duas cartas: uma figura e um som.',
};

/** pt de apoio ("Maçã…") antes da palavra no idioma, nas primeiras vezes */
export function apoioPt(p) {
  const w = p.pt.replace(/[!?.]+$/, '');
  return `${w.charAt(0).toUpperCase()}${w.slice(1)}…`;
}
