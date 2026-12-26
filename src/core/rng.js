// Gerador de números pseudoaleatórios com semente (mulberry32).
// Uso: const rng = criarRng(123); rng(); rng.int(1, 6); rng.escolher(lista); rng.embaralhar(lista);

export function sementeDeTexto(texto) {
  // hash FNV-1a de 32 bits
  let h = 2166136261 >>> 0;
  for (const c of String(texto)) {
    h ^= c.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function criarRng(semente = Date.now()) {
  let a = (typeof semente === 'number' ? semente : sementeDeTexto(semente)) >>> 0;
  function rng() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** inteiro entre a e b, inclusive */
  rng.int = (min, max) => min + Math.floor(rng() * (max - min + 1));
  rng.escolher = (lista) => lista[Math.floor(rng() * lista.length)];
  /** devolve uma cópia embaralhada (não altera a original) */
  rng.embaralhar = (lista) => {
    const c = [...lista];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };
  /** n itens distintos */
  rng.amostra = (lista, n) => rng.embaralhar(lista).slice(0, n);
  rng.chance = (p) => rng() < p;
  return rng;
}
