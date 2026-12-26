// Jogar junto: para duas pessoas no mesmo aparelho (a criança e quem estiver com ela). Ninguém perde.
//   'pares'  memória com a vez de cada um; os pares vão todos para a mesma cesta
//   'igual'  cada um tem um lado; só uma figura aparece nos dois: os dois tocam na sua
const p = (id, nome, pares) => ({ id, nome, modo: 'pares', pares });
const i = (id, nome, figuras, rodadas) => ({ id, nome, modo: 'igual', figuras, rodadas });
export const NIVEIS = [
  [p('pares-1', 'Pares juntos', 4), i('igual-1', 'Qual é igual?', 3, 5), p('pares-2', 'Mais pares', 5), i('igual-2', 'Igual dos dois lados', 4, 5), p('pares-3', 'Seis pares', 6), i('igual-3', 'Olhos atentos', 5, 6)],
  [p('pares-1', 'Pares juntos', 6), i('igual-1', 'Qual é igual?', 4, 6), p('pares-2', 'Mais pares', 8), i('igual-2', 'Igual dos dois lados', 5, 6), p('pares-3', 'Dez pares', 10), i('igual-3', 'Olhos atentos', 6, 7)],
  [p('pares-1', 'Pares juntos', 8), i('igual-1', 'Qual é igual?', 6, 6), p('pares-2', 'Dez pares', 10), i('igual-2', 'Igual dos dois lados', 7, 7), p('pares-3', 'Doze pares', 12), i('igual-3', 'Olhos atentos', 8, 8)],
];
export const niveisDaFaixa = (f) => NIVEIS[Math.max(0, Math.min(2, f | 0))].map((x) => ({ ...x }));
