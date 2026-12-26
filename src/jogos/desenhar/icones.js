// Ícones desenhados do Desenhar (SVG embutido, sem texto).
// `var(--cor-atual)` pinta a ponta dos pincéis com a cor escolhida.

const A = '#3B2440';
const svg = (corpo) => `<svg viewBox="0 0 64 64" aria-hidden="true">${corpo}</svg>`;

export const ICONES = {
  // setinha "tem mais para o lado" (aponta para a direita; o CSS gira para baixo na paisagem)
  seta: svg(`<circle cx="32" cy="32" r="27" fill="#fff" stroke="${A}" stroke-width="4"/>
    <path d="M26 19 L39 32 L26 45" fill="none" stroke="${A}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),

  lapis: svg(`<g transform="rotate(-45 32 32)">
    <rect x="8" y="23" width="34" height="18" rx="4" fill="var(--cor-atual)" stroke="${A}" stroke-width="4"/>
    <path d="M14 23 V41" stroke="rgba(255,255,255,.55)" stroke-width="4"/>
    <path d="M42 23 L58 32 L42 41 Z" fill="#F6D9A8" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52.5 28.9 L58 32 L52.5 35.1 Z" fill="var(--cor-atual)" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/></g>`),

  arco: svg(`<path d="M8 48 A24 24 0 0 1 56 48" fill="none" stroke="#E53935" stroke-width="6" stroke-linecap="round"/>
    <path d="M14 48 A18 18 0 0 1 50 48" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"/>
    <path d="M20 48 A12 12 0 0 1 44 48" fill="none" stroke="#34B254" stroke-width="6" stroke-linecap="round"/>
    <path d="M26 48 A6 6 0 0 1 38 48" fill="none" stroke="#2F6FE4" stroke-width="6" stroke-linecap="round"/>
    <path d="M4 52 H60" stroke="${A}" stroke-width="4" stroke-linecap="round"/>`),

  giz: svg(`<g transform="rotate(-40 32 32)">
    <rect x="8" y="22" width="36" height="20" rx="6" fill="var(--cor-atual)" stroke="${A}" stroke-width="4"/>
    <path d="M16 22 V42 M24 22 V42" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="3 3"/>
    <path d="M44 24 Q58 27 58 32 Q58 37 44 40 Z" fill="var(--cor-atual)" stroke="${A}" stroke-width="4" stroke-linejoin="round"/></g>`),

  canetinha: svg(`<g transform="rotate(-45 32 32)">
    <rect x="6" y="22" width="16" height="20" rx="5" fill="var(--cor-atual)" stroke="${A}" stroke-width="4"/>
    <rect x="20" y="20" width="24" height="24" rx="5" fill="#fff" stroke="${A}" stroke-width="4"/>
    <path d="M44 25 L54 28 Q59 32 54 36 L44 39 Z" fill="var(--cor-atual)" stroke="${A}" stroke-width="4" stroke-linejoin="round"/></g>`),

  brilho: svg(`<path d="M28 6 Q31 24 48 27 Q31 30 28 50 Q25 30 8 27 Q25 24 28 6 Z" fill="#FFE27A" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M49 36 Q50 44 58 45 Q50 46 49 55 Q48 46 40 45 Q48 44 49 36 Z" fill="var(--cor-atual)" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="50" cy="13" r="3.5" fill="#F0508A"/><circle cx="14" cy="50" r="3" fill="#8FD8E8"/><circle cx="34" cy="57" r="2.5" fill="#A77BCB"/>`),

  spray: svg(`<rect x="10" y="24" width="22" height="34" rx="6" fill="var(--cor-atual)" stroke="${A}" stroke-width="4"/>
    <rect x="15" y="14" width="12" height="10" rx="2" fill="#fff" stroke="${A}" stroke-width="4"/>
    <path d="M27 18 H33" stroke="${A}" stroke-width="4" stroke-linecap="round"/>
    <g fill="var(--cor-atual)" stroke="${A}" stroke-width="1.5"><circle cx="42" cy="12" r="3"/><circle cx="50" cy="18" r="3.5"/><circle cx="44" cy="24" r="2.5"/>
    <circle cx="56" cy="10" r="2.5"/><circle cx="57" cy="26" r="3"/><circle cx="49" cy="31" r="2.2"/></g>`),

  espelho: svg(`<path d="M32 30 C24 10 8 8 8 20 C8 30 20 32 30 32 C18 34 10 42 16 50 C22 56 30 46 32 38" fill="var(--cor-atual)" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 30 C40 10 56 8 56 20 C56 30 44 32 34 32 C46 34 54 42 48 50 C42 56 34 46 32 38" fill="var(--cor-atual)" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 4 V60" stroke="${A}" stroke-width="2.5" stroke-dasharray="3 4"/>
    <circle cx="18" cy="20" r="3.5" fill="#fff" opacity=".8"/><circle cx="46" cy="20" r="3.5" fill="#fff" opacity=".8"/>`),

  carimbador: svg(`<path d="M6 46 Q20 30 32 40 T58 26" fill="none" stroke="${A}" stroke-width="2.5" stroke-dasharray="2 5" stroke-linecap="round"/>
    <path d="M14 50 c-6 -5 -6 -11 -1 -12 c2 0 3 1 3.5 2.5 c.5 -1.5 1.5 -2.5 3.5 -2.5 c5 1 4 7 -2 12 l-2 1.5 z" fill="var(--cor-atual)" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M33 26 l2.6 5.4 5.9 .8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -.8 z" fill="#FFC93C" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 26 c-5 -4 -5 -9 -1 -10 c1.6 0 2.5 .8 3 2 c.4 -1.2 1.3 -2 3 -2 c4 .8 3.4 6 -1.6 10 l-1.7 1.2 z" fill="var(--cor-atual)" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/>`),

  borracha: svg(`<g transform="rotate(-35 32 32)">
    <rect x="8" y="20" width="48" height="24" rx="6" fill="#FF9EBB" stroke="${A}" stroke-width="4"/>
    <path d="M30 20 V44" stroke="${A}" stroke-width="4"/>
    <rect x="30" y="20" width="26" height="24" rx="6" fill="#8FD8E8" stroke="${A}" stroke-width="4"/></g>
    <path d="M10 58 H34" stroke="${A}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 5"/>`),

  carimbos: svg(`<rect x="10" y="40" width="44" height="12" rx="4" fill="#FFC93C" stroke="${A}" stroke-width="4"/>
    <path d="M22 40 V30 H42 V40" fill="#F0508A" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="32" cy="18" r="10" fill="#F0508A" stroke="${A}" stroke-width="4"/>
    <path d="M24 58 c-2 -2 -2 -4 0 -4 c1 0 1.5 .5 2 1 c.5 -.5 1 -1 2 -1 c2 0 2 2 0 4 l-2 1.5 z" fill="#F0508A"/>
    <circle cx="28" cy="15" r="3" fill="#fff" opacity=".7"/>`),

  desfazer: svg(`<path d="M22 14 L8 26 L22 38" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 26 H36 C48 26 56 34 56 44 C56 52 50 56 44 56 H30" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round"/>`),

  refazer: svg(`<g transform="translate(64 0) scale(-1 1)"><path d="M22 14 L8 26 L22 38" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 26 H36 C48 26 56 34 56 44 C56 52 50 56 44 56 H30" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round"/></g>`),

  lixeira: svg(`<path d="M14 20 H50 L46 56 Q45.5 59 42 59 H22 Q18.5 59 18 56 Z" fill="#fff" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M10 18 H54" stroke="${A}" stroke-width="5" stroke-linecap="round"/>
    <path d="M25 18 V12 Q25 9 28 9 H36 Q39 9 39 12 V18" fill="none" stroke="${A}" stroke-width="4"/>
    <path d="M26 28 V50 M32 28 V50 M38 28 V50" stroke="${A}" stroke-width="3.5" stroke-linecap="round"/>`),

  lixeiraCerteza: svg(`<path d="M14 20 H50 L46 56 Q45.5 59 42 59 H22 Q18.5 59 18 56 Z" fill="#fff" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M10 18 H54" stroke="${A}" stroke-width="5" stroke-linecap="round"/>
    <path d="M25 18 V12 Q25 9 28 9 H36 Q39 9 39 12 V18" fill="none" stroke="${A}" stroke-width="4"/>
    <path d="M27 33 Q27 27 32 27 Q37 27 37 32 Q37 36 32 38 V42" fill="none" stroke="#E53935" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="32" cy="50" r="3" fill="#E53935"/>`),

  papel: svg(`<rect x="16" y="8" width="38" height="44" rx="5" fill="#CDEFF5" stroke="${A}" stroke-width="4" transform="rotate(8 35 30)"/>
    <g transform="rotate(-6 28 36)"><rect x="8" y="14" width="38" height="44" rx="5" fill="#8FD8E8" stroke="${A}" stroke-width="4"/>
    <path d="M10 46 Q20 38 30 44 T44 42 V54 Q44 56 42 56 H12 Q10 56 10 54 Z" fill="#9CD66B"/>
    <circle cx="35" cy="26" r="5" fill="#FFC93C"/>
    <rect x="8" y="14" width="38" height="44" rx="5" fill="none" stroke="${A}" stroke-width="4"/></g>`),

  ideia: svg(`<path d="M32 8 C20 8 13 17 13 26 C13 34 19 38 22 43 V48 H42 V43 C45 38 51 34 51 26 C51 17 44 8 32 8 Z" fill="#FFE27A" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="22" y="48" width="20" height="10" rx="4" fill="#B7C3D6" stroke="${A}" stroke-width="4"/>
    <path d="M26 30 Q32 38 38 30" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="25" cy="21" r="3.5" fill="#fff"/>`),

  pronto: svg(`<path d="M12 33 L26 47 L53 17" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),

  fechar: svg(`<path d="M18 18 L46 46 M46 18 L18 46" stroke="${A}" stroke-width="8" stroke-linecap="round"/>`),

  semGuia: svg(`<rect x="12" y="8" width="40" height="48" rx="6" fill="#fff" stroke="${A}" stroke-width="4"/>
    <path d="M20 20 L44 44 M44 20 L20 44" stroke="#C9CFDA" stroke-width="5" stroke-linecap="round"/>`),

  cadeado: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 30 V22 A12 12 0 0 1 44 22 V30" fill="none" stroke="${A}" stroke-width="7"/><rect x="13" y="28" width="38" height="28" rx="9" fill="#FFC93C" stroke="${A}" stroke-width="5"/><circle cx="32" cy="40" r="4.5" fill="${A}"/><rect x="30" y="41" width="4" height="8" rx="2" fill="${A}"/></svg>`,
};
