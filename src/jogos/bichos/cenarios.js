// Desenhos do jogo Bichos em SVG simples (contorno ameixa, cores da paleta):
// esconderijos (moita, pedra, nuvem), cenários dos ambientes e ícones das caixas de classificar.
// A união de círculos com contorno usa o truque "contorno por baixo, recheio por cima".

const A = '#3B2440'; // ameixa (contorno)

/** forma feita de círculos [cx, cy, r] com contorno externo de `borda` px */
function bolhas(circulos, cor, borda = 5) {
  const fundo = circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + borda}"/>`).join('');
  const frente = circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  return `<g fill="${A}">${fundo}</g><g fill="${cor}">${frente}</g>`;
}

// ---------------- esconderijos (viewBox 0 0 160 110; a base fica cortada embaixo) ----------------
const MOITA_C = [[22, 86, 26], [52, 58, 32], [92, 50, 36], [128, 66, 30], [146, 92, 22], [80, 92, 30]];
export const MOITA = `<svg viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
  ${bolhas(MOITA_C, '#5DB043')}
  <g fill="#7DCB5A"><circle cx="50" cy="52" r="16"/><circle cx="92" cy="42" r="18"/><circle cx="128" cy="62" r="13"/><circle cx="22" cy="82" r="11"/></g>
  <g fill="#9BE07A"><circle cx="86" cy="34" r="7"/><circle cx="46" cy="46" r="6"/><circle cx="124" cy="56" r="5"/></g>
  <g stroke="${A}" stroke-width="2.5"><circle cx="38" cy="74" r="6" fill="#F0508A"/><circle cx="112" cy="82" r="6" fill="#FFC93C"/><circle cx="70" cy="70" r="5" fill="#fff"/><circle cx="140" cy="86" r="5" fill="#F0508A"/></g>
  <rect x="0" y="104" width="160" height="6" fill="#5DB043"/>
</svg>`;

const PEDRA_C = [[30, 84, 28], [66, 62, 38], [108, 60, 36], [138, 86, 24], [86, 92, 30]];
export const PEDRA = `<svg viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
  ${bolhas(PEDRA_C, '#ADA3BC')}
  <g fill="#C9C1D6"><ellipse cx="62" cy="50" rx="20" ry="13"/><ellipse cx="106" cy="48" rx="18" ry="11"/><ellipse cx="28" cy="76" rx="11" ry="8"/></g>
  <g fill="#8F84A2"><ellipse cx="96" cy="88" rx="16" ry="6"/><ellipse cx="44" cy="96" rx="12" ry="5"/></g>
  <path d="M74 66 l8 10 l-4 9" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
  <rect x="0" y="104" width="160" height="6" fill="#ADA3BC"/>
</svg>`;

const NUVEM_C = [[24, 78, 24], [54, 56, 30], [92, 46, 34], [128, 62, 28], [146, 86, 18], [84, 84, 30]];
export const NUVEM = `<svg viewBox="0 0 160 110" preserveAspectRatio="none" aria-hidden="true">
  ${bolhas(NUVEM_C, '#FFFFFF')}
  <g fill="#E3F3FA"><circle cx="40" cy="92" r="16"/><circle cx="84" cy="96" r="20"/><circle cx="126" cy="92" r="16"/></g>
  <g fill="#fff"><circle cx="86" cy="36" r="9" opacity=".9"/></g>
  <rect x="0" y="104" width="160" height="6" fill="#E3F3FA"/>
</svg>`;

export const COBERTURAS = { moita: MOITA, pedra: PEDRA, nuvem: NUVEM };

// ---------------- cenários dos ambientes (decoração no pé do painel, viewBox 0 0 200 120) ----------------
const CELEIRO = `
  <rect x="-800" y="96" width="1800" height="40" fill="#7CC456"/>
  <g stroke="${A}" stroke-width="4" stroke-linejoin="round">
    <path d="M104 98 V58 L132 34 L160 58 V98 Z" fill="#E8574B"/>
    <path d="M98 60 L132 28 L166 60" fill="none" stroke-width="7" stroke-linecap="round"/>
    <path d="M98 60 L132 28 L166 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="120" y="70" width="24" height="28" fill="#fff"/>
    <path d="M120 70 L144 98 M144 70 L120 98" stroke-width="3"/>
    <rect x="126" y="44" width="12" height="10" fill="#FFC93C" stroke-width="3"/>
  </g>
  <g stroke="${A}" stroke-width="3.5" fill="#F7E2C0">
    <rect x="10" y="76" width="8" height="26" rx="2"/><rect x="38" y="76" width="8" height="26" rx="2"/><rect x="66" y="76" width="8" height="26" rx="2"/>
    <rect x="4" y="80" width="88" height="6" rx="2"/><rect x="4" y="92" width="88" height="6" rx="2"/>
  </g>
  <g fill="#fff" stroke="${A}" stroke-width="2"><circle cx="176" cy="104" r="4"/><circle cx="186" cy="110" r="3.5"/></g>`;

const FUNDO_MAR = `
  <rect x="-800" y="106" width="1800" height="40" fill="#F3DFA2"/><path d="M-800 106 H0 Q50 98 100 106 T200 104 H1000" fill="none" stroke="${A}" stroke-width="3"/>
  <g fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round">
    <path d="M28 106 Q20 92 30 80 Q40 68 30 56" />
    <path d="M28 106 Q20 92 30 80 Q40 68 30 56" stroke="#3FB27F" stroke-width="7"/>
    <path d="M164 106 Q174 90 164 78 Q154 66 164 58"/>
    <path d="M164 106 Q174 90 164 78 Q154 66 164 58" stroke="#3FB27F" stroke-width="7"/>
  </g>
  <path d="M96 112 l6 -12 l6 12 z" fill="#FF7A6B" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/>
  <g fill="#fff" fill-opacity=".75" stroke="${A}" stroke-width="2"><circle cx="58" cy="72" r="5"/><circle cx="66" cy="58" r="3.5"/><circle cx="140" cy="66" r="4.5"/></g>`;

const ARVORES = `
  <rect x="-800" y="100" width="1800" height="40" fill="#4E9A3B"/>
  <g stroke="${A}" stroke-width="4">
    <rect x="34" y="70" width="14" height="36" rx="3" fill="#9B6A43"/>
    <rect x="150" y="64" width="14" height="42" rx="3" fill="#9B6A43"/>
    <rect x="96" y="80" width="10" height="26" rx="3" fill="#9B6A43"/>
  </g>
  ${bolhas([[30, 58, 18], [50, 50, 20], [42, 36, 16]], '#3E9E46', 4)}
  ${bolhas([[148, 48, 20], [170, 54, 16], [158, 30, 18]], '#58B94A', 4)}
  ${bolhas([[94, 72, 13], [110, 70, 12], [102, 60, 12]], '#6CC456', 4)}
  <g fill="#FF7A6B" stroke="${A}" stroke-width="2"><circle cx="40" cy="44" r="4"/><circle cx="160" cy="40" r="4"/><circle cx="56" cy="58" r="3.5"/></g>`;

const GELO = `
  <rect x="-800" y="103" width="1800" height="40" fill="#fff"/><path d="M-800 104 H0 Q60 96 110 104 T200 100 H1000" fill="none" stroke="${A}" stroke-width="3"/>
  <g stroke="${A}" stroke-width="4" stroke-linejoin="round">
    <path d="M110 104 L136 52 L150 70 L164 46 L192 104 Z" fill="#F4FBFF"/>
    <path d="M136 52 L142 104 M164 46 L160 104" stroke="#9FD3EE" stroke-width="3"/>
    <path d="M10 104 L34 72 L58 104 Z" fill="#E6F5FD"/>
  </g>
  <g fill="#fff" stroke="#7FBEDF" stroke-width="2"><circle cx="70" cy="40" r="4"/><circle cx="96" cy="24" r="3"/><circle cx="30" cy="30" r="3.5"/><circle cx="182" cy="26" r="3"/></g>`;

const SAVANA = `
  <rect x="-800" y="100" width="1800" height="40" fill="#D9A441"/>
  <circle cx="170" cy="30" r="16" fill="#FFC93C" stroke="${A}" stroke-width="4"/>
  <g stroke="${A}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M52 104 V72 M52 80 L36 64 M52 76 L70 62" fill="none" stroke="#7A4E2D" stroke-width="7"/>
    <path d="M52 104 V72 M52 80 L36 64 M52 76 L70 62" fill="none" stroke-width="2"/>
    <path d="M10 64 Q20 48 52 50 Q90 46 98 62 Q60 70 10 64 Z" fill="#6BAE3E"/>
  </g>
  <g fill="none" stroke="#B9822E" stroke-width="3" stroke-linecap="round"><path d="M120 104 l-4 -10 M126 104 l0 -12 M132 104 l4 -10"/><path d="M160 104 l-3 -8 M166 104 l3 -8"/></g>`;

export const DECOR = { fazenda: CELEIRO, mar: FUNDO_MAR, floresta: ARVORES, gelo: GELO, savana: SAVANA };

/** ondas no topo do painel do mar */
export const ONDAS = `<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 10 Q12.5 0 25 10 T50 10 T75 10 T100 10 T125 10 T150 10 T175 10 T200 10 V20 H0 Z" fill="#fff" fill-opacity=".55"/>
</svg>`;

export function decorAmbiente(amb) {
  return `<svg class="bic-decor" viewBox="0 0 200 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${DECOR[amb] || ''}</svg>`;
}

// ---------------- ícones das caixas de classificar (viewBox 0 0 64 64) ----------------
const ico = (corpo) => `<svg class="bic-ico" viewBox="0 0 64 64" aria-hidden="true">${corpo}</svg>`;

export const ICONES = {
  // movimento
  anda: ico(`<g fill="${A}"><ellipse cx="20" cy="40" rx="8" ry="10"/><circle cx="11" cy="26" r="4"/><circle cx="19" cy="22" r="4"/><circle cx="27" cy="25" r="4"/>
    <ellipse cx="44" cy="30" rx="8" ry="10"/><circle cx="35" cy="16" r="4"/><circle cx="43" cy="12" r="4"/><circle cx="51" cy="15" r="4"/></g>`),
  voa: ico(`<path d="M6 40 Q18 14 46 12 Q40 20 56 20 Q46 28 54 32 Q40 36 40 44 Q24 40 6 40 Z" fill="#fff" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M18 36 Q30 30 40 30 M24 40 Q34 36 44 36" fill="none" stroke="${A}" stroke-width="2.5" stroke-linecap="round"/>`),
  nada: ico(`<g fill="none" stroke-linecap="round" stroke-width="6"><path d="M6 22 Q14 14 22 22 T38 22 T54 22" stroke="#3D6FD9"/><path d="M6 36 Q14 28 22 36 T38 36 T54 36" stroke="#5AAEE8"/><path d="M6 50 Q14 42 22 50 T38 50 T54 50" stroke="#8FD8E8"/></g>`),
  // classes
  mamifero: ico(`<rect x="22" y="22" width="20" height="34" rx="6" fill="#fff" stroke="${A}" stroke-width="4"/><path d="M26 14 h12 l-2 8 h-8 z" fill="#F0508A" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/><path d="M28 6 q4 -4 8 0 v8 h-8 z" fill="#FFC93C" stroke="${A}" stroke-width="3.5"/><rect x="26" y="34" width="12" height="18" rx="3" fill="#F3F0FF"/>`),
  ave: ico(`<path d="M16 56 Q12 30 34 12 Q52 4 54 8 Q50 30 26 48 Z" fill="#8FD8E8" stroke="${A}" stroke-width="4" stroke-linejoin="round"/><path d="M14 58 L44 18" stroke="${A}" stroke-width="3.5" stroke-linecap="round"/><path d="M24 44 l10 -2 M30 34 l10 -2 M36 25 l9 -2" stroke="${A}" stroke-width="2.5" stroke-linecap="round"/>`),
  peixe: ico(`<path d="M8 32 Q26 12 44 26 L58 16 L56 32 L58 48 L44 38 Q26 52 8 32 Z" fill="#FF9F43" stroke="${A}" stroke-width="4" stroke-linejoin="round"/><circle cx="20" cy="29" r="3.5" fill="${A}"/><path d="M28 24 q4 8 0 16 M34 25 q4 7 0 14" fill="none" stroke="${A}" stroke-width="2.5"/>`),
  inseto: ico(`<g stroke="${A}" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M22 28 l-12 -6 M22 36 l-14 0 M22 44 l-12 8 M42 28 l12 -6 M42 36 l14 0 M42 44 l12 8 M28 14 l-6 -8 M36 14 l6 -8"/></g>
    <circle cx="32" cy="18" r="7" fill="#6B4F9E" stroke="${A}" stroke-width="3.5"/><ellipse cx="32" cy="38" rx="11" ry="15" fill="#9CD66B" stroke="${A}" stroke-width="3.5"/>`),
  reptil: ico(`<path d="M6 40 Q14 26 30 30 Q44 18 56 26 Q52 34 44 34 Q40 46 22 44 Q14 50 6 40 Z" fill="#6CC456" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <g fill="#3E9E46"><circle cx="24" cy="36" r="3"/><circle cx="32" cy="38" r="3"/><circle cx="38" cy="32" r="3"/><circle cx="28" cy="31" r="2.5"/></g><circle cx="50" cy="26" r="2.5" fill="${A}"/>`),
  // comida
  plantas: ico(`<path d="M32 58 V30" stroke="${A}" stroke-width="4" stroke-linecap="round"/><path d="M32 34 Q10 34 8 12 Q30 10 32 34 Z" fill="#6CC456" stroke="${A}" stroke-width="4" stroke-linejoin="round"/><path d="M32 40 Q54 40 56 18 Q34 16 32 40 Z" fill="#9CD66B" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>`),
  carne: ico(`<path d="M44 20 Q56 26 50 40 Q42 54 26 46 Q14 40 22 26 Q30 12 44 20 Z" fill="#C8553D" stroke="${A}" stroke-width="4"/><path d="M30 28 Q36 24 40 30" fill="none" stroke="#F6B5A0" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M24 44 L12 56" stroke="${A}" stroke-width="10" stroke-linecap="round"/><path d="M24 44 L12 56" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="10" cy="52" r="4" fill="#fff" stroke="${A}" stroke-width="3"/><circle cx="16" cy="59" r="4" fill="#fff" stroke="${A}" stroke-width="3"/>`),
};

/** ícone de "patas": o número dentro de uma pegadinha */
export function iconePatas(n) {
  return ico(`<g fill="${A}"><ellipse cx="32" cy="40" rx="15" ry="13"/><circle cx="14" cy="22" r="6"/><circle cx="26" cy="13" r="6"/><circle cx="38" cy="13" r="6"/><circle cx="50" cy="22" r="6"/></g>
    <text x="32" y="47" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="inherit">${n}</text>`);
}

export const ALTO_FALANTE = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24 H20 L32 13 V51 L20 40 H10 Z" fill="#fff" stroke="${A}" stroke-width="5" stroke-linejoin="round"/><path d="M40 22 Q47 32 40 42 M46 16 Q57 32 46 48" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round"/></svg>`;
