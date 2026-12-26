// Níveis do Karaokê: uma música por nível. ritmo: 1 = normal; menor = mais devagar.
const T = { bomdia: 'Bom dia, sol', escova: 'Escova, escova', guarda: 'Cada coisa no lugar', ciranda: 'Ciranda, cirandinha', balao: 'Cai, cai, balão', marcha: 'Marcha, soldado', pirulito: 'Pirulito que bate, bate', doremifa: 'Dó, ré, mi, fá' };
const lista = (ids, ritmo) => ids.map((c) => ({ id: c, nome: T[c], cancao: c, ritmo }));
const NIVEIS = [
  lista(['balao', 'bomdia', 'ciranda', 'escova', 'pirulito', 'guarda', 'doremifa', 'marcha'], 0.82),
  lista(['ciranda', 'bomdia', 'balao', 'pirulito', 'escova', 'marcha', 'guarda', 'doremifa'], 0.9),
  lista(['pirulito', 'ciranda', 'marcha', 'bomdia', 'doremifa', 'escova', 'balao', 'guarda'], 1),
];
export const niveisDaFaixa = (f) => NIVEIS[Math.max(0, Math.min(2, f | 0))].map((x) => ({ ...x }));
