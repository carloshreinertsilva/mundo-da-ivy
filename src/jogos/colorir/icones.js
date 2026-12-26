// Ícones próprios do Colorir (SVG 64×64, contorno ameixa). `.cl-tinta` recebe a cor escolhida via CSS.

const A = '#3B2440';

export const ICONES = {
  // lupa com "−": volta o desenho ao tamanho normal depois do zoom de pinça
  tamanhoNormal: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="27" cy="27" r="17" fill="#fff" stroke="${A}" stroke-width="5"/>
    <path d="M39.5 39.5 L54 54" stroke="${A}" stroke-width="8" stroke-linecap="round"/>
    <path d="M19 27 H35" stroke="#F0508A" stroke-width="6" stroke-linecap="round"/></svg>`,
  // setinha da paleta (indica que dá para rolar)
  seta: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4 L16 12 L8 20" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  estante: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <rect x="8" y="8" width="21" height="21" rx="6" fill="#FFC93C" stroke="${A}" stroke-width="4.5"/>
    <rect x="35" y="8" width="21" height="21" rx="6" fill="#8FD8E8" stroke="${A}" stroke-width="4.5"/>
    <rect x="8" y="35" width="21" height="21" rx="6" fill="#9CD66B" stroke="${A}" stroke-width="4.5"/>
    <rect x="35" y="35" width="21" height="21" rx="6" fill="#F0508A" stroke="${A}" stroke-width="4.5"/></svg>`,

  balde: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M14 22 H46 L42 54 Q41 58 37 58 H23 Q19 58 18 54 Z" fill="#fff" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path class="cl-tinta" d="M13 20 Q30 12 47 20 Q50 30 47 32 Q44 34 44 40 Q44 45 40.5 45 Q37 45 37 40 V32 Q30 34 16 30 Q12 28 13 20 Z" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M22 22 Q30 6 40 22" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 38 V50" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`,

  arco: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M6 46 A26 26 0 0 1 58 46" fill="none" stroke="#E8343B" stroke-width="7"/>
    <path d="M13 46 A19 19 0 0 1 51 46" fill="none" stroke="#FFD23F" stroke-width="7"/>
    <path d="M20 46 A12 12 0 0 1 44 46" fill="none" stroke="#2FA84F" stroke-width="7"/>
    <path d="M27 46 A5 5 0 0 1 37 46" fill="none" stroke="#3D6FD9" stroke-width="7"/>
    <path d="M2.5 46 A29.5 29.5 0 0 1 61.5 46 M30.5 46 A1.5 1.5 0 0 1 33.5 46" fill="none" stroke="${A}" stroke-width="3"/>
    <path d="M2 46 H62" stroke="${A}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="12" cy="50" r="7" fill="#fff" stroke="${A}" stroke-width="3"/><circle cx="52" cy="50" r="7" fill="#fff" stroke="${A}" stroke-width="3"/></svg>`,

  varinha: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M12 54 L36 30" stroke="${A}" stroke-width="10" stroke-linecap="round"/>
    <path d="M12 54 L36 30" stroke="#A77BCB" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M44 6 L48.5 16.5 L59.5 17.5 L51 25 L53.5 36 L44 30.5 L34.5 36 L37 25 L28.5 17.5 L39.5 16.5 Z" fill="#FFD23F" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="22" cy="18" r="3" fill="#F0508A"/><circle cx="56" cy="44" r="3" fill="#8FD8E8"/><circle cx="16" cy="32" r="2.4" fill="#FFD23F"/></svg>`,

  estampa: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle class="cl-tinta" cx="32" cy="32" r="25" stroke="${A}" stroke-width="4.5"/>
    <circle cx="22" cy="22" r="5" fill="#fff"/><circle cx="42" cy="22" r="5" fill="#fff"/><circle cx="32" cy="34" r="5" fill="#fff"/>
    <circle cx="22" cy="44" r="5" fill="#fff"/><circle cx="42" cy="44" r="5" fill="#fff"/></svg>`,

  borracha: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M10 40 L32 14 Q35 11 38 14 L52 28 Q55 31 52 34 L34 54 H20 L10 44 Q8 42 10 40 Z" fill="#FFB3CF" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M10 40 L22 52 M24 30 L40 46" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 30 L32 21 L48 37 L40 46 Z" fill="#8FD8E8" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 56 H58" stroke="${A}" stroke-width="4" stroke-linecap="round"/></svg>`,

  desfazer: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M20 26 H40 Q54 26 54 40 Q54 54 40 54 H26" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round"/>
    <path d="M24 12 L10 26 L24 40" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  limpar: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <rect x="12" y="10" width="40" height="46" rx="6" fill="#fff" stroke="${A}" stroke-width="4.5"/>
    <path d="M20 22 Q26 16 32 22 T44 22 M20 32 Q26 26 32 32 T44 32" fill="none" stroke="#F0508A" stroke-width="4" stroke-linecap="round"/>
    <circle cx="51" cy="47" r="11" fill="#E8343B" stroke="${A}" stroke-width="4"/>
    <path d="M46 42 L56 52 M56 42 L46 52" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,

  pronto: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M12 34 L26 48 L53 16" fill="none" stroke="${A}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 34 L26 48 L53 16" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  continuar: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M42 8 L56 22 L30 48 L16 34 Z" fill="#FFC93C" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M16 34 L30 48 Q22 58 8 58 Q8 44 16 34 Z" fill="#F0508A" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M36 14 L50 28" stroke="${A}" stroke-width="4"/></svg>`,

  folhaNova: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M14 6 H40 L52 18 V58 H14 Z" fill="#fff" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M40 6 V18 H52" fill="none" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M33 26 L35.5 33 L43 33.5 L37 38 L39 45.5 L33 41 L27 45.5 L29 38 L23 33.5 L30.5 33 Z" fill="#FFD23F" stroke="${A}" stroke-width="3" stroke-linejoin="round"/></svg>`,

  pincel: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3 L21 9 L11 19 L5 13 Z" fill="#FFC93C" stroke="${A}" stroke-width="2" stroke-linejoin="round"/><path d="M5 13 L11 19 Q8 23 2 22 Q1 16 5 13 Z" fill="#F0508A" stroke="${A}" stroke-width="2" stroke-linejoin="round"/></svg>`,

  brilho: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD23F" stroke="${A}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
};
