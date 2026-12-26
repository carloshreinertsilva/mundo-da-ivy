// Paleta do Colorir: cores vivas primeiro (as que a criança mais usa), depois tons de pele e branco.
// `fala` é a frase que a Ivy diz ao escolher a cor (ensina o nome das cores).

export const CORES = [
  { id: 'vermelho', hex: '#E8343B', fala: 'Vermelho!' },
  { id: 'laranja', hex: '#FF8A2B', fala: 'Laranja!' },
  { id: 'amarelo', hex: '#FFD23F', fala: 'Amarelo!' },
  { id: 'verde-claro', hex: '#9CD66B', fala: 'Verde-claro!' },
  { id: 'verde', hex: '#2FA84F', fala: 'Verde!' },
  { id: 'azul-claro', hex: '#6FCBF0', fala: 'Azul-claro!' },
  { id: 'azul', hex: '#3D6FD9', fala: 'Azul!' },
  { id: 'roxo', hex: '#8A4FC8', fala: 'Roxo!' },
  { id: 'rosa', hex: '#F0508A', fala: 'Rosa!' },
  { id: 'rosa-claro', hex: '#FFB3CF', fala: 'Rosa-claro!' },
  { id: 'lilas', hex: '#C7A0E8', fala: 'Lilás!' },
  { id: 'turquesa', hex: '#22BFB0', fala: 'Turquesa!' },
  { id: 'marrom', hex: '#8B5A2B', fala: 'Marrom!' },
  { id: 'cinza', hex: '#A9A3AD', fala: 'Cinza!' },
  { id: 'preto', hex: '#2F2433', fala: 'Preto!' },
  // tons de pele
  { id: 'pele-1', hex: '#FBDCC4', fala: 'Bege!', pele: true },
  { id: 'pele-2', hex: '#E9B48A', fala: 'Pêssego!', pele: true },
  { id: 'pele-3', hex: '#C98D5E', fala: 'Caramelo!', pele: true },
  { id: 'pele-4', hex: '#8D5A3B', fala: 'Chocolate!', pele: true },
  { id: 'branco', hex: '#FFFFFF', fala: 'Branco!' },
];

/** sequência do arco-íris mágico (cada toque usa a próxima) */
export const ARCO_IRIS = ['#E8343B', '#FF8A2B', '#FFD23F', '#2FA84F', '#6FCBF0', '#3D6FD9', '#8A4FC8', '#F0508A'];

export const BRANCO = '#ffffff';

export function corPorHex(hex) {
  const h = String(hex || '').toLowerCase();
  return CORES.find((c) => c.hex.toLowerCase() === h) || null;
}

/** luminância relativa aproximada (0 escuro … 1 claro) */
export function luminancia(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return 1;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** mistura duas cores hex (t = 0 → a, 1 → b) */
export function misturar(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (s) => {
    const x = (pa >> s) & 255, y = (pb >> s) & 255;
    return Math.round(x + (y - x) * t);
  };
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
