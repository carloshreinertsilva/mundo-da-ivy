// Níveis do Meu dia. passos: { t: 'esfregar', oque: 'dentes'|'maos', n } | { t: 'guardar', n, caixas } | { t: 'ordem', n } | { t: 'vestir', n } | { t: 'dormir', n }
const e = (oque, n) => ({ t: 'esfregar', oque, n }), g = (n, caixas = 1) => ({ t: 'guardar', n, caixas }), o = (q, n = 3) => ({ t: 'ordem', q, n }), v = (q, n) => ({ t: 'vestir', q, n }), d = (n) => ({ t: 'dormir', n });
const n = (id, nome, convite, ...passos) => ({ id, nome, convite, passos });
export const NIVEIS = [
  [
    n('dentes', 'Escovar os dentes', 'dentes', e('dentes', 5)),
    n('guardar', 'Guardar os brinquedos', 'guardar', g(5)),
    n('dormir', 'Hora de dormir', 'dormir', d(4)),
    n('maos', 'Lavar as mãos', 'maos', e('maos', 6)),
    n('vestir', 'O que vestir?', 'vestir', v(3, 2)),
    n('ordem', 'O que vem primeiro?', 'ordem', o(2, 2)),
    n('manha', 'Manhã da Ivy', 'dentes', o(1, 2), e('dentes', 6), v(2, 2)),
    n('noite', 'Noite da Ivy', 'dormir', g(6), e('dentes', 6), d(5)),
  ],
  [
    n('dentes', 'Escovar os dentes', 'dentes', e('dentes', 8), o(1)),
    n('guardar', 'Cada coisa no lugar', 'guardar', g(6, 2)),
    n('ordem', 'O que vem primeiro?', 'ordem', o(3)),
    n('vestir', 'O que vestir?', 'vestir', v(4, 3)),
    n('maos', 'Lavar as mãos', 'maos', e('maos', 9), o(1)),
    n('manha', 'Manhã da Ivy', 'dentes', o(2), e('dentes', 9), v(2, 3)),
    n('noite', 'Noite da Ivy', 'dormir', g(7, 2), e('dentes', 9), d(6)),
  ],
  [
    n('ordem', 'O que vem primeiro?', 'ordem', o(4)),
    n('guardar', 'Cada coisa no lugar', 'guardar', g(9, 3)),
    n('vestir', 'O que vestir?', 'vestir', v(4, 4)),
    n('manha', 'Manhã da Ivy', 'dentes', o(2), e('dentes', 11), v(3, 4)),
    n('almoco', 'Antes de comer', 'maos', e('maos', 11), g(7, 3), o(1)),
    n('noite', 'Noite da Ivy', 'dormir', g(9, 3), e('dentes', 11), d(7)),
  ],
];
export const niveisDaFaixa = (f) => NIVEIS[Math.max(0, Math.min(2, f | 0))].map((x) => ({ ...x }));
