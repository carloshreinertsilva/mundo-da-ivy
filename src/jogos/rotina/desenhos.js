// Boca com dentinhos e as duas mãos (SVG da casa: contorno ameixa). PONTOS: onde a sujeira pode ficar (em %).
const A = '#3B2440';
const dentes = (y, h, n, x0, w) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * w}" y="${y}" width="${w - 3}" height="${h}" rx="11" fill="#fff" stroke="${A}" stroke-width="4"/>`).join('');
export const BOCA = `<svg viewBox="0 0 400 260" aria-hidden="true">
  <path d="M20 60 Q200 -10 380 60 Q392 200 200 248 Q8 200 20 60 Z" fill="#F2708F" stroke="${A}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M42 72 Q200 18 358 72 Q362 184 200 226 Q38 184 42 72 Z" fill="#8E2F4F" stroke="${A}" stroke-width="4"/>
  <ellipse cx="200" cy="190" rx="82" ry="30" fill="#F48BA6"/>
  ${dentes(52, 62, 6, 62, 47)}${dentes(142, 48, 5, 92, 44)}
</svg>`;
const mao = (x, esp) => `<g transform="translate(${x} 0)${esp ? ' scale(-1 1)' : ''}" stroke="${A}" stroke-width="6" stroke-linejoin="round" fill="#F9CFA8">
  <path d="M34 244 Q28 200 30 164 L-4 132 Q-18 114 -4 102 Q10 94 24 108 L42 126 L38 48 Q38 30 53 30 Q68 30 69 48 L73 102 L77 28 Q78 11 93 11 Q108 12 108 29 L107 103 L118 40 Q122 25 136 28 Q150 32 147 48 L138 112 L152 74 Q158 61 170 66 Q182 72 178 86 L156 162 Q152 206 146 244 Z"/>
  <path d="M60 172 Q92 156 124 172" fill="none" stroke="#E3A877" stroke-width="5" stroke-linecap="round"/></g>`;
export const MAOS = `<svg viewBox="0 0 400 260" aria-hidden="true">${mao(205, true)}${mao(212, false)}<rect x="0" y="238" width="400" height="22" rx="11" fill="#8FD8E8" stroke="${A}" stroke-width="5"/></svg>`;
export const PONTOS = {
  dentes: [[21, 31], [33, 34], [45, 30], [56, 35], [68, 31], [79, 33], [28, 63], [39, 65], [50, 62], [61, 66], [72, 63]],
  maos: [[14, 50], [21, 64], [30, 58], [37, 72], [24, 82], [27, 30], [69, 58], [77, 66], [84, 54], [66, 74], [78, 82], [76, 30]],
};
