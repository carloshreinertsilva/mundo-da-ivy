// Música da dança da estátua: uma marchinha alegre sintetizada com som.nota (mesmo estilo de
// src/core/som.js: sininho na melodia, triângulo no baixo). Toca em loop até parar() — e para NA HORA
// (as notas são disparadas uma a uma, nada fica agendado para depois).

// 16 colcheias por compasso duplo, em Dó maior. null = pausa.
const MELODIAS = [
  [72, 76, 79, 76, 77, 81, 79, null, 76, 79, 84, 79, 77, 74, 72, null],
  [79, 77, 76, 74, 72, 74, 76, 79, 81, 79, 77, 76, 74, null, 72, null],
  [72, 72, 79, 79, 81, 81, 79, null, 77, 77, 76, 76, 74, 74, 72, null],
];
const BAIXO = [48, 55, 53, 55]; // Dó, Sol, Fá, Sol (uma por tempo)

export function criarMusicaDanca(som, { bpm = 132 } = {}) {
  const colcheia = 60000 / bpm / 2;
  let timer = 0;
  let passo = 0;
  let melodia = 0;
  let tocando = false;

  function batida() {
    if (!tocando) return;
    const m = MELODIAS[melodia % MELODIAS.length];
    const i = passo % 16;
    const n = m[i];
    if (n) som.nota(n, 0.28, { tipo: 'sino', vol: 0.13 });
    if (i % 2 === 0) som.nota(BAIXO[(i / 2) % BAIXO.length], 0.22, { tipo: 'triangle', vol: 0.12 });
    if (i % 4 === 2) som.nota(100, 0.04, { tipo: 'square', vol: 0.018 }); // chimbal
    passo++;
    if (passo % 16 === 0) melodia++;
    timer = setTimeout(batida, colcheia);
  }

  return {
    tocar() {
      if (tocando) return;
      tocando = true;
      batida();
    },
    parar() {
      tocando = false;
      clearTimeout(timer);
      timer = 0;
    },
    get tocando() { return tocando; },
  };
}
