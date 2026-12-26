// Desenhos (SVG embutido) do jogo Música: instrumentos, setas, botões. Contorno ameixa (#3B2440),
// no mesmo estilo gordinho dos outros desenhos do app.

const C = '#3B2440';
const svg = (corpo, vb = '0 0 100 100') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${corpo}</svg>`;

export const DESENHO = {
  tambor: svg(`
    <path d="M17 42 V70 Q50 92 83 70 V42" fill="#FF5A5F" stroke="${C}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M18 46 L33 74 L50 50 L67 76 L82 46" fill="none" stroke="#FFD23F" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
    <ellipse cx="50" cy="42" rx="33" ry="12" fill="#FFF3E0" stroke="${C}" stroke-width="5"/>
    <path d="M28 10 L45 36 M74 8 L57 36" stroke="#C98C65" stroke-width="6" stroke-linecap="round"/>
    <circle cx="27" cy="9" r="6.5" fill="#FFF3E0" stroke="${C}" stroke-width="3.5"/>
    <circle cx="75" cy="7" r="6.5" fill="#FFF3E0" stroke="${C}" stroke-width="3.5"/>`),

  caixa: svg(`
    <path d="M14 46 V64 Q50 82 86 64 V46" fill="#3D6FD9" stroke="${C}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M14 64 Q50 82 86 64" fill="none" stroke="#D9E2F2" stroke-width="4"/>
    <path d="M28 52 V70 M50 55 V76 M72 52 V70" stroke="#D9E2F2" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="50" cy="46" rx="36" ry="12" fill="#F4F4F4" stroke="${C}" stroke-width="5"/>
    <path d="M20 14 L56 40 M82 12 L46 40" stroke="#C98C65" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="19" cy="13" r="5.5" fill="#FFF3E0" stroke="${C}" stroke-width="3"/>
    <circle cx="83" cy="11" r="5.5" fill="#FFF3E0" stroke="${C}" stroke-width="3"/>`),

  chocalho: svg(`
    <rect x="44" y="56" width="12" height="38" rx="6" fill="#C98C65" stroke="${C}" stroke-width="4.5"/>
    <ellipse cx="50" cy="36" rx="25" ry="29" fill="#FF9F45" stroke="${C}" stroke-width="5"/>
    <path d="M27 40 Q38 32 50 40 Q62 48 73 40" fill="none" stroke="#FFD23F" stroke-width="5" stroke-linecap="round"/>
    <circle cx="40" cy="22" r="4" fill="#fff"/><circle cx="58" cy="20" r="3.5" fill="#F0508A"/>
    <circle cx="44" cy="54" r="3.5" fill="#F0508A"/><circle cx="60" cy="54" r="4" fill="#fff"/>
    <path d="M8 22 Q4 34 9 44 M92 22 Q96 34 91 44" fill="none" stroke="${C}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`),

  sino: svg(`
    <path d="M50 8 V16" stroke="${C}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="50" cy="8" r="5" fill="#FFD23F" stroke="${C}" stroke-width="4"/>
    <path d="M50 16 C31 16 27 36 25 56 L17 72 H83 L75 56 C73 36 69 16 50 16 Z" fill="#FFD23F" stroke="${C}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M34 30 Q36 24 42 22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <circle cx="50" cy="80" r="8" fill="#FF9F45" stroke="${C}" stroke-width="4.5"/>
    <path d="M6 40 L13 44 M94 40 L87 44 M10 60 L16 60 M90 60 L84 60" stroke="${C}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`),

  palmas: svg(`
    <g transform="rotate(-18 40 60)">
      <rect x="22" y="34" width="30" height="50" rx="15" fill="#F2B48C" stroke="${C}" stroke-width="5"/>
      <ellipse cx="22" cy="62" rx="7" ry="13" fill="#F2B48C" stroke="${C}" stroke-width="4.5" transform="rotate(20 22 62)"/>
    </g>
    <g transform="rotate(18 60 60)">
      <rect x="48" y="34" width="30" height="50" rx="15" fill="#E9A47C" stroke="${C}" stroke-width="5"/>
      <ellipse cx="78" cy="62" rx="7" ry="13" fill="#E9A47C" stroke="${C}" stroke-width="4.5" transform="rotate(-20 78 62)"/>
    </g>
    <path d="M50 6 V20 M30 12 L36 23 M70 12 L64 23" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>`),

  flauta: svg(`
    <g transform="rotate(-38 50 50)">
      <rect x="4" y="41" width="92" height="18" rx="9" fill="#8FD8E8" stroke="${C}" stroke-width="5"/>
      <rect x="4" y="41" width="18" height="18" rx="7" fill="#fff" stroke="${C}" stroke-width="5"/>
      <circle cx="42" cy="50" r="3.8" fill="${C}"/><circle cx="55" cy="50" r="3.8" fill="${C}"/>
      <circle cx="68" cy="50" r="3.8" fill="${C}"/><circle cx="81" cy="50" r="3.8" fill="${C}"/>
    </g>
    <path d="M70 20 v-10 l10 -3 v10" fill="none" stroke="${C}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="67" cy="21" r="4" fill="${C}"/><circle cx="77" cy="18" r="4" fill="${C}"/>`),

  piano: svg(`
    <rect x="6" y="24" width="88" height="58" rx="10" fill="#F0508A" stroke="${C}" stroke-width="5"/>
    <rect x="13" y="38" width="74" height="37" rx="4" fill="#fff" stroke="${C}" stroke-width="3.5"/>
    <path d="M23.6 38 V75 M34.1 38 V75 M44.7 38 V75 M55.3 38 V75 M65.9 38 V75 M76.4 38 V75" stroke="${C}" stroke-width="2.5"/>
    <rect x="20" y="38" width="7" height="21" rx="2" fill="${C}"/><rect x="30.5" y="38" width="7" height="21" rx="2" fill="${C}"/>
    <rect x="51.7" y="38" width="7" height="21" rx="2" fill="${C}"/><rect x="62.3" y="38" width="7" height="21" rx="2" fill="${C}"/>
    <rect x="72.8" y="38" width="7" height="21" rx="2" fill="${C}"/>
    <circle cx="20" cy="31" r="3" fill="#FFD23F"/><circle cx="30" cy="31" r="3" fill="#8FD8E8"/>`),

  xilofone: svg(`
    <path d="M10 40 L90 30 M10 76 L90 64" stroke="#C98C65" stroke-width="5" stroke-linecap="round"/>
    <rect x="12" y="26" width="13" height="58" rx="5" fill="#FF5A5F" stroke="${C}" stroke-width="4"/>
    <rect x="29" y="27" width="13" height="52" rx="5" fill="#FF9F45" stroke="${C}" stroke-width="4"/>
    <rect x="46" y="27" width="13" height="46" rx="5" fill="#FFD23F" stroke="${C}" stroke-width="4"/>
    <rect x="63" y="27" width="13" height="40" rx="5" fill="#7ED957" stroke="${C}" stroke-width="4"/>
    <path d="M70 8 L88 22" stroke="#C98C65" stroke-width="5" stroke-linecap="round"/>
    <circle cx="90" cy="24" r="7" fill="#F0508A" stroke="${C}" stroke-width="4"/>`),

  sininho: svg(`
    <path d="M30 30 C22 30 20 44 19 56 L14 64 H46 L41 56 C40 44 38 30 30 30 Z" fill="#FFD23F" stroke="${C}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M70 18 C62 18 60 32 59 44 L54 52 H86 L81 44 C80 32 78 18 70 18 Z" fill="#8FD8E8" stroke="${C}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="30" cy="70" r="5" fill="#FF9F45" stroke="${C}" stroke-width="3.5"/>
    <circle cx="70" cy="58" r="5" fill="#FF9F45" stroke="${C}" stroke-width="3.5"/>
    <path d="M50 80 l4 8 l8 1 l-6 5 l2 8 l-8 -4 l-8 4 l2 -8 l-6 -5 l8 -1 z" fill="#FFF3B0" stroke="${C}" stroke-width="3" stroke-linejoin="round"/>`),

  altoFalante: svg(`
    <path d="M12 38 H28 L48 20 V80 L28 62 H12 Z" fill="#fff" stroke="${C}" stroke-width="6" stroke-linejoin="round"/>
    <path class="onda onda1" d="M60 36 Q68 50 60 64" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round"/>
    <path class="onda onda2" d="M70 26 Q84 50 70 74" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round"/>
    <path class="onda onda3" d="M80 16 Q100 50 80 84" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round"/>`),

  ouvido: svg(`
    <path d="M30 40 Q30 14 54 14 Q78 14 78 40 Q78 54 66 62 Q58 68 58 78 Q58 90 46 90 Q36 90 34 80" fill="#F2B48C" stroke="${C}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 42 Q44 28 55 28 Q66 28 66 40 Q66 48 58 52" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round"/>`),

  mao: svg(`
    <path d="M30 88 Q18 72 18 58 V44 Q18 38 24 38 Q30 38 30 44 V52 V22 Q30 16 36 16 Q42 16 42 22 V46 V14 Q42 8 48 8 Q54 8 54 14 V46 V20 Q54 14 60 14 Q66 14 66 20 V50 V32 Q66 26 72 26 Q78 26 78 32 V62 Q78 80 66 88 Z" fill="#F2B48C" stroke="${C}" stroke-width="5.5" stroke-linejoin="round"/>`),

  play: svg(`<path d="M32 18 L82 50 L32 82 Z" fill="#fff" stroke="${C}" stroke-width="7" stroke-linejoin="round"/>`),
  pare: svg(`<rect x="24" y="24" width="52" height="52" rx="10" fill="#fff" stroke="${C}" stroke-width="7"/>`),
  certo: svg(`<path d="M18 52 L40 74 L84 28" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`),
  limpar: svg(`
    <path d="M30 30 H70 L66 86 H34 Z" fill="#fff" stroke="${C}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M22 30 H78 M42 30 V20 H58 V30 M44 44 V72 M56 44 V72" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),

  sobe: svg(`
    <rect x="8" y="70" width="21" height="22" rx="4" fill="#FF5A5F" stroke="${C}" stroke-width="4"/>
    <rect x="29" y="54" width="21" height="38" rx="4" fill="#FFD23F" stroke="${C}" stroke-width="4"/>
    <rect x="50" y="38" width="21" height="54" rx="4" fill="#7ED957" stroke="${C}" stroke-width="4"/>
    <rect x="71" y="22" width="21" height="70" rx="4" fill="#3EC6E0" stroke="${C}" stroke-width="4"/>
    <path d="M12 52 Q30 20 66 12" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round"/>
    <path d="M56 4 L70 11 L60 23" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
  desce: svg(`<g transform="translate(100 0) scale(-1 1)">
    <rect x="8" y="70" width="21" height="22" rx="4" fill="#A77BCB" stroke="${C}" stroke-width="4"/>
    <rect x="29" y="54" width="21" height="38" rx="4" fill="#3D6FD9" stroke="${C}" stroke-width="4"/>
    <rect x="50" y="38" width="21" height="54" rx="4" fill="#3EC6E0" stroke="${C}" stroke-width="4"/>
    <rect x="71" y="22" width="21" height="70" rx="4" fill="#7ED957" stroke="${C}" stroke-width="4"/></g>
    <path d="M30 10 Q66 16 86 46" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round"/>
    <path d="M74 44 L87 50 L92 36" fill="none" stroke="${C}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
};
