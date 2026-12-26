// Ícones desenhados em SVG (contorno ameixa, formas gordinhas). Use icone('casa') -> string SVG.

const A = '#3B2440';

const ICONES = {
  voltar: `<path d="M38 14 L18 32 L38 50" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  proximo: `<path d="M24 14 L44 32 L24 50" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  casa: `<path d="M10 30 L32 11 L54 30" fill="none" stroke="${A}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16 28 V52 H48 V28" fill="#fff" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
    <rect x="27" y="36" width="10" height="16" rx="4" fill="#F0508A" stroke="${A}" stroke-width="4"/>`,
  denovo: `<path d="M48 34 A16 16 0 1 1 42 20" fill="none" stroke="${A}" stroke-width="8" stroke-linecap="round"/>
    <path d="M36 10 L48 18 L36 27 Z" fill="${A}" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>`,
  estrela: `<path d="M32 6 L39.6 22.6 L57.6 24.6 L44.2 36.8 L48 54.6 L32 45.6 L16 54.6 L19.8 36.8 L6.4 24.6 L24.4 22.6 Z" fill="#FFC93C" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M24 27 L30 26" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`,
  estrelaVazia: `<path d="M32 6 L39.6 22.6 L57.6 24.6 L44.2 36.8 L48 54.6 L32 45.6 L16 54.6 L19.8 36.8 L6.4 24.6 L24.4 22.6 Z" fill="#E9DDEB" stroke="${A}" stroke-width="4.5" stroke-linejoin="round" opacity=".7"/>`,
  cadeado: `<path d="M20 30 V22 A12 12 0 0 1 44 22 V30" fill="none" stroke="${A}" stroke-width="7"/>
    <rect x="13" y="28" width="38" height="28" rx="9" fill="#FFC93C" stroke="${A}" stroke-width="5"/>
    <circle cx="32" cy="40" r="4.5" fill="${A}"/><rect x="30" y="41" width="4" height="8" rx="2" fill="${A}"/>`,
  album: `<rect x="10" y="10" width="44" height="46" rx="8" fill="#A77BCB" stroke="${A}" stroke-width="5"/>
    <rect x="17" y="17" width="13" height="13" rx="3" fill="#fff" stroke="${A}" stroke-width="3"/>
    <rect x="34" y="17" width="13" height="13" rx="3" fill="#FFC93C" stroke="${A}" stroke-width="3"/>
    <rect x="17" y="35" width="13" height="13" rx="3" fill="#FF7A6B" stroke="${A}" stroke-width="3"/>
    <rect x="34" y="35" width="13" height="13" rx="3" fill="#fff" stroke="${A}" stroke-width="3"/>`,
  jardim: `<path d="M32 58 V34" stroke="#6FB346" stroke-width="6" stroke-linecap="round"/>
    <path d="M32 46 C24 46 20 40 20 36 C26 36 32 40 32 46 Z" fill="#9CD66B" stroke="${A}" stroke-width="3.5"/>
    <g stroke="${A}" stroke-width="3.5"><circle cx="32" cy="14" r="8" fill="#F0508A"/><circle cx="43" cy="22" r="8" fill="#F0508A"/>
    <circle cx="39" cy="34" r="8" fill="#F0508A"/><circle cx="25" cy="34" r="8" fill="#F0508A"/><circle cx="21" cy="22" r="8" fill="#F0508A"/></g>
    <circle cx="32" cy="25" r="7" fill="#FFC93C" stroke="${A}" stroke-width="3.5"/>`,
  galeria: `<rect x="8" y="12" width="48" height="40" rx="6" fill="#fff" stroke="${A}" stroke-width="5"/>
    <path d="M12 46 L26 30 L36 40 L42 34 L52 46 Z" fill="#9CD66B" stroke="${A}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="44" cy="22" r="5" fill="#FFC93C" stroke="${A}" stroke-width="3"/>`,
  pais: `<circle cx="32" cy="32" r="10" fill="#fff" stroke="${A}" stroke-width="5"/>
    <path d="M32 6 V14 M32 50 V58 M6 32 H14 M50 32 H58 M13.6 13.6 L19.3 19.3 M44.7 44.7 L50.4 50.4 M13.6 50.4 L19.3 44.7 M44.7 19.3 L50.4 13.6" stroke="${A}" stroke-width="7" stroke-linecap="round"/>`,
  fechar: `<path d="M13 13 L51 51 M51 13 L13 51" stroke="${A}" stroke-width="10" stroke-linecap="round"/>`,
  ok: `<path d="M14 34 L27 47 L50 18" fill="none" stroke="${A}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  baixar: `<path d="M18 42 A13 13 0 0 1 16 16.500 A18 18 0 0 1 50 19 A12 12 0 0 1 48 42 Z" fill="#fff" stroke="${A}" stroke-width="4.500" stroke-linejoin="round"/><path d="M32 25 V54 M21 44 L32 56 L43 44" fill="none" stroke="#3D6FD9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  apagar: `<path d="M22 14 H52 A4 4 0 0 1 56 18 V46 A4 4 0 0 1 52 50 H22 L8 32 Z" fill="#fff" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M28 24 L44 40 M44 24 L28 40" stroke="${A}" stroke-width="6" stroke-linecap="round"/>`,
  som: `<path d="M10 24 H20 L32 13 V51 L20 40 H10 Z" fill="#fff" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M40 22 Q47 32 40 42 M46 16 Q57 32 46 48" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`,
  presente: `<rect x="10" y="26" width="44" height="30" rx="5" fill="#FF7A6B" stroke="${A}" stroke-width="5"/>
    <rect x="7" y="18" width="50" height="12" rx="5" fill="#FFC93C" stroke="${A}" stroke-width="5"/>
    <path d="M32 18 V56" stroke="${A}" stroke-width="5"/>
    <path d="M32 18 C24 6 14 10 20 18 Z M32 18 C40 6 50 10 44 18 Z" fill="#F0508A" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>`,
  bau: `<path d="M8 30 Q8 12 32 12 Q56 12 56 30 Z" fill="#D9853B" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
    <rect x="8" y="30" width="48" height="24" rx="4" fill="#E89A4E" stroke="${A}" stroke-width="5"/>
    <rect x="27" y="26" width="10" height="12" rx="3" fill="#FFC93C" stroke="${A}" stroke-width="4"/>`,
  mais: `<path d="M32 14 V50 M14 32 H50" stroke="${A}" stroke-width="9" stroke-linecap="round"/>`,
  lua: `<path d="M40 8 A24 24 0 1 0 56 40 A18 18 0 1 1 40 8 Z" fill="#FFE58A" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>`,
};

export function icone(nome, { titulo = '' } = {}) {
  const corpo = ICONES[nome] || ICONES.estrela;
  return `<svg viewBox="0 0 64 64" aria-hidden="${titulo ? 'false' : 'true'}"${titulo ? ` role="img" aria-label="${titulo}"` : ''}>${corpo}</svg>`;
}

// ---------- ícones das ilhas (usados enquanto o jogo não trouxer o seu) ----------
const ILHAS = {
  cade: `<path d="M41 41 L56 56" stroke="${A}" stroke-width="12" stroke-linecap="round"/><path d="M42 42 L55 55" stroke="#FF8C5A" stroke-width="5" stroke-linecap="round"/>
    <circle cx="27" cy="27" r="20" fill="#E9F8FD" stroke="${A}" stroke-width="5"/>
    <circle cx="20" cy="26" r="3.6" fill="${A}"/><circle cx="34" cy="26" r="3.6" fill="${A}"/><path d="M20 34 Q27 40 34 34" fill="none" stroke="${A}" stroke-width="3.5" stroke-linecap="round"/>`,
  junto: `<circle cx="21" cy="20" r="11" fill="#F0508A" stroke="${A}" stroke-width="4"/><circle cx="44" cy="25" r="9" fill="#3D8FE0" stroke="${A}" stroke-width="4"/>
    <path d="M5 54 Q5 34 21 34 Q37 34 37 54 Z" fill="#F0508A" stroke="${A}" stroke-width="4" stroke-linejoin="round"/><path d="M31 54 Q31 37 44 37 Q58 37 58 54 Z" fill="#3D8FE0" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="17" cy="19" r="1.8" fill="${A}"/><circle cx="25" cy="19" r="1.8" fill="${A}"/><circle cx="41" cy="24" r="1.7" fill="${A}"/><circle cx="48" cy="24" r="1.7" fill="${A}"/>`,
  sentir: `<path d="M32 56 C12 42 5 32 5 21 C5 12 12 7 19 7 C25 7 30 10 32 15 C34 10 39 7 45 7 C52 7 59 12 59 21 C59 32 52 42 32 56 Z" fill="#FF7A9C" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="23" cy="25" r="3.4" fill="${A}"/><circle cx="41" cy="25" r="3.4" fill="${A}"/><path d="M23 34 Q32 43 41 34" fill="none" stroke="${A}" stroke-width="4" stroke-linecap="round"/>`,
  rotina: `<path d="M8 44 A24 24 0 0 1 56 44 Z" fill="#FFC93C" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/><path d="M4 45 H60" stroke="${A}" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 6 V13 M11 15 L16 20 M53 15 L48 20" stroke="${A}" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="34" r="2.8" fill="${A}"/><circle cx="39" cy="34" r="2.8" fill="${A}"/>
    <path d="M14 54 H50" stroke="#4FB3E8" stroke-width="6" stroke-linecap="round"/>`,
  karaoke: `<path d="M29 33 L12 55" stroke="${A}" stroke-width="13" stroke-linecap="round"/><path d="M28 34 L13 54" stroke="#8A56B4" stroke-width="6" stroke-linecap="round"/>
    <circle cx="38" cy="22" r="16" fill="#D5DCE8" stroke="${A}" stroke-width="4.5"/><path d="M27 14 L47 34 M34 8 L52 26 M26 26 L42 9 M33 36 L52 17" stroke="${A}" stroke-width="2.2" opacity=".55"/>
    <path d="M50 46 V58" stroke="${A}" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="58" r="4" fill="${A}"/>`,
  historinhas: `<path d="M32 18 C24 11 14 10 6 12 V50 C14 48 24 49 32 56 C40 49 50 48 58 50 V12 C50 10 40 11 32 18 Z" fill="#fff" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M32 18 V55" stroke="${A}" stroke-width="4"/><path d="M13 22 Q20 21 26 25 M13 31 Q20 30 26 34" fill="none" stroke="#A77BCB" stroke-width="4" stroke-linecap="round"/>
    <path d="M47 20 A9 9 0 1 0 53 33 A7.5 7.5 0 0 1 47 20 Z" fill="#FFC93C" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>`,
  juntinhos: `<path d="M5 58 Q5 32 22 32 Q36 32 38 48 Q41 41 47 41 Q59 41 59 58 Z" fill="#fff" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="22" cy="20" r="12" fill="#C98C65" stroke="${A}" stroke-width="4"/><circle cx="47" cy="32" r="9" fill="#E2AC85" stroke="${A}" stroke-width="4"/>
    <path d="M47 18 C39 12 39 5 43.5 5 C46 5 47 7.5 47 7.5 C47 7.5 48 5 50.5 5 C55 5 55 12 47 18 Z" fill="#F0508A" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/>`,
  cineminha: `<path d="M22 5 L32 16 L42 5" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="6" y="16" width="52" height="40" rx="10" fill="#A77BCB" stroke="${A}" stroke-width="4"/>
    <rect x="13" y="23" width="38" height="26" rx="6" fill="#8FD8E8" stroke="${A}" stroke-width="3"/>
    <path d="M27 28 L40 36 L27 44 Z" fill="#FFC93C" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>`,
  idiomas: `<path d="M6 14 Q6 8 12 8 H34 Q40 8 40 14 V28 Q40 34 34 34 H20 L12 41 V34 Q6 34 6 28 Z" fill="#4FB3E8" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <text x="23" y="28" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="15" fill="#fff">Hi</text>
    <path d="M58 32 Q58 26 52 26 H30 Q24 26 24 32 V46 Q24 52 30 52 H44 L52 59 V52 Q58 52 58 46 Z" fill="#F0508A" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <text x="41" y="46" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="12" fill="#fff">Hola</text>`,
  mexer: `<circle cx="32" cy="14" r="8" fill="#FF8C5A" stroke="${A}" stroke-width="4"/>
    <path d="M32 22 V40 M32 40 L22 56 M32 40 L42 56 M32 27 L16 12 M32 27 L48 12" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  cozinha: `<ellipse cx="32" cy="40" rx="26" ry="14" fill="#fff" stroke="${A}" stroke-width="4"/>
    <circle cx="22" cy="36" r="7" fill="#FF5A4F" stroke="${A}" stroke-width="3"/>
    <circle cx="34" cy="33" r="7" fill="#FFC93C" stroke="${A}" stroke-width="3"/>
    <circle cx="44" cy="38" r="7" fill="#7CC96B" stroke="${A}" stroke-width="3"/>`,
  letras: `<rect x="6" y="10" width="30" height="34" rx="8" fill="#F0508A" stroke="${A}" stroke-width="4" transform="rotate(-8 21 27)"/>
    <text x="21" y="37" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="26" fill="#fff" transform="rotate(-8 21 27)">A</text>
    <rect x="28" y="20" width="30" height="34" rx="8" fill="#3D6FD9" stroke="${A}" stroke-width="4" transform="rotate(7 43 37)"/>
    <text x="43" y="47" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="26" fill="#fff" transform="rotate(7 43 37)">b</text>`,
  numeros: `<circle cx="18" cy="22" r="13" fill="#FF7A6B" stroke="${A}" stroke-width="4"/>
    <text x="18" y="31" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="24" fill="#fff">1</text>
    <circle cx="46" cy="22" r="13" fill="#3D6FD9" stroke="${A}" stroke-width="4"/>
    <text x="46" y="31" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="24" fill="#fff">2</text>
    <circle cx="32" cy="45" r="13" fill="#9CD66B" stroke="${A}" stroke-width="4"/>
    <text x="32" y="54" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="24" fill="#fff">3</text>`,
  bichos: `<ellipse cx="32" cy="38" rx="20" ry="17" fill="#F2D49B" stroke="${A}" stroke-width="4"/>
    <ellipse cx="15" cy="20" rx="8" ry="11" fill="#D9853B" stroke="${A}" stroke-width="4" transform="rotate(-20 15 20)"/>
    <ellipse cx="49" cy="20" rx="8" ry="11" fill="#D9853B" stroke="${A}" stroke-width="4" transform="rotate(20 49 20)"/>
    <circle cx="25" cy="34" r="3.5" fill="${A}"/><circle cx="39" cy="34" r="3.5" fill="${A}"/>
    <ellipse cx="32" cy="43" rx="5" ry="3.5" fill="${A}"/>`,
  memoria: `<rect x="6" y="12" width="26" height="38" rx="6" fill="#A77BCB" stroke="${A}" stroke-width="4" transform="rotate(-10 19 31)"/>
    <text x="19" y="38" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="20" fill="#fff" transform="rotate(-10 19 31)">?</text>
    <rect x="32" y="12" width="26" height="38" rx="6" fill="#fff" stroke="${A}" stroke-width="4" transform="rotate(10 45 31)"/>
    <path d="M45 22 L48 29 L55 30 L50 35 L51 42 L45 38 L39 42 L40 35 L35 30 L42 29 Z" fill="#FFC93C" stroke="${A}" stroke-width="2.5" transform="rotate(10 45 31)"/>`,
  tracar: `<path d="M8 46 C16 20 26 20 30 34 S44 50 56 18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 9"/>
    <g transform="rotate(35 40 30)"><rect x="34" y="4" width="12" height="40" rx="3" fill="#FFC93C" stroke="${A}" stroke-width="4"/>
    <path d="M34 44 L40 56 L46 44 Z" fill="#F2D49B" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="34" y="4" width="12" height="8" rx="3" fill="#F0508A" stroke="${A}" stroke-width="4"/></g>`,
  colorir: `<path d="M32 8 C16 8 6 20 6 32 C6 46 18 56 30 56 C36 56 36 50 33 47 C30 44 32 40 37 40 H45 C53 40 58 35 58 28 C58 16 46 8 32 8 Z" fill="#F2D49B" stroke="${A}" stroke-width="4"/>
    <circle cx="20" cy="26" r="5.5" fill="#F0508A" stroke="${A}" stroke-width="3"/><circle cx="32" cy="18" r="5.5" fill="#FFC93C" stroke="${A}" stroke-width="3"/>
    <circle cx="44" cy="24" r="5.5" fill="#3D6FD9" stroke="${A}" stroke-width="3"/><circle cx="18" cy="40" r="5.5" fill="#9CD66B" stroke="${A}" stroke-width="3"/>`,
  desenhar: `<path d="M10 48 C18 36 24 52 32 40 S46 30 54 40" fill="none" stroke="#F0508A" stroke-width="7" stroke-linecap="round"/>
    <path d="M10 34 C18 22 24 38 32 26 S46 16 54 26" fill="none" stroke="#3D6FD9" stroke-width="7" stroke-linecap="round"/>
    <path d="M10 20 C18 8 24 24 32 12 S46 2 54 12" fill="none" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/>`,
};

export function iconeIlha(id) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${ILHAS[id] || ICONES.estrela}</svg>`;
}
