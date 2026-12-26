// Níveis do jogo Bichos, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8).
// Cada nível: { id, nome, tipos: [...], ...parâmetros }
//   bichos       grupo(s) de onde sortear (dados.js → GRUPOS): 'fazenda' 'selvagem' 'mar' 'jardim' 'ceu' 'todos'
//   opcoes       quantos bichos para escolher (sombra, som, quem sou eu)
//   inversa      sombra: mostra o bicho colorido e as opções são sombras
//   ler          som: o balão aparece escrito e a criança lê (o som só toca no alto-falante)
//   n, cobertura, espiar   esconde-esconde: quantos esconderijos, 'moita' | 'pedra' | 'nuvem', quanto se esconde (0 a 2)
//   ambientes    onde mora: lista de ambientes (dados.js → AMBIENTES)
//   criterio, caixas       classificar: 'move' | 'classe' | 'patas' | 'come' e as caixas
//   truque       classificar: um dos desafios é um caso que engana (baleia, pinguim, morcego...)
//   conjuntos    quem é diferente: chaves de dados.js → CONJUNTOS
//   dicas        quem sou eu: quantas pistas (as mais fáceis ficam de fora quando são 2)
//   dificil      sombra: opções da mesma família de silhueta (mais parecidas), sem os bichos da fazenda
// Os 3 primeiros de cada faixa são grátis (a trilha cuida do cadeado).

export const NIVEIS = [
  // ---------------- 3 e 4 anos ----------------
  [
    { id: 'sombra-fazenda', nome: 'Quem é pela sombra? (fazenda)', tipos: ['sombra'], bichos: 'fazenda' },
    { id: 'som-fazenda', nome: 'Quem faz esse som? (fazenda)', tipos: ['som'], bichos: 'fazenda' },
    { id: 'esconde-moitas', nome: 'Esconde-esconde nas moitas', tipos: ['esconde'], bichos: 'fazenda', n: 3, cobertura: 'moita' },
    { id: 'mora-fazenda-mar', nome: 'Onde mora? Fazenda ou mar', tipos: ['mora'], ambientes: ['fazenda', 'mar'] },
    { id: 'sombra-selva', nome: 'Quem é pela sombra? (bichos da selva)', tipos: ['sombra'], bichos: 'selvagem' },
    { id: 'som-bichos', nome: 'Quem faz esse som? (vários bichos)', tipos: ['som'], bichos: 'todos' },
    { id: 'esconde-pedras', nome: 'Esconde-esconde nas pedras', tipos: ['esconde'], bichos: 'selvagem', n: 3, cobertura: 'pedra' },
    { id: 'mora-mar-floresta', nome: 'Onde mora? Mar ou floresta', tipos: ['mora'], ambientes: ['mar', 'floresta'] },
    { id: 'sombra-mar', nome: 'Quem é pela sombra? (mar)', tipos: ['sombra'], bichos: 'mar' },
    { id: 'mora-fazenda-gelo', nome: 'Onde mora? Fazenda ou gelo', tipos: ['mora'], ambientes: ['fazenda', 'gelo'] },
    { id: 'esconde-nuvens', nome: 'Esconde-esconde nas nuvens', tipos: ['esconde'], bichos: 'ceu', n: 3, cobertura: 'nuvem' },
    { id: 'som-mistura', nome: 'Quem faz esse som? (misturado)', tipos: ['som'], bichos: 'todos' },
    { id: 'sombra-4', nome: 'Quem é pela sombra? (4 bichos)', tipos: ['sombra'], bichos: 'todos', opcoes: 4 },
    { id: 'mora-3', nome: 'Onde mora? Três lugares', tipos: ['mora'], ambientes: ['fazenda', 'mar', 'floresta'] },
    { id: 'esconde-4', nome: 'Esconde-esconde com 4 moitas', tipos: ['esconde'], bichos: 'todos', n: 4, cobertura: 'moita' },
    { id: 'mistura', nome: 'Grande mistura', tipos: ['sombra', 'som', 'esconde'], bichos: 'todos', n: 3, cobertura: 'moita' },
  ],
  // ---------------- 5 e 6 anos ----------------
  [
    { id: 'sombra-bichos', nome: 'Quem é pela sombra?', tipos: ['sombra'], bichos: 'todos' },
    { id: 'som-bichos', nome: 'Quem faz esse som?', tipos: ['som'], bichos: 'todos' },
    { id: 'esconde-4', nome: 'Esconde-esconde com 4 moitas', tipos: ['esconde'], bichos: 'todos', n: 4, cobertura: 'moita', espiar: 1 },
    { id: 'mora-3', nome: 'Onde mora? Três lugares', tipos: ['mora'], ambientes: ['fazenda', 'mar', 'floresta'] },
    { id: 'diferente-lugar', nome: 'Quem é diferente? (onde mora)', tipos: ['diferente'], conjuntos: ['mar', 'fazenda', 'gelo'] },
    { id: 'quemsou-3', nome: 'Quem sou eu? (3 bichos)', tipos: ['quemsou'], dicas: 3 },
    { id: 'sombra-inversa', nome: 'Qual é a sombra?', tipos: ['sombra'], bichos: 'todos', inversa: true },
    { id: 'esconde-nuvens', nome: 'Esconde-esconde nas nuvens', tipos: ['esconde'], bichos: 'ceu', n: 4, cobertura: 'nuvem', espiar: 1 },
    { id: 'mora-gelo', nome: 'Onde mora? Mar, floresta ou gelo', tipos: ['mora'], ambientes: ['mar', 'floresta', 'gelo'] },
    { id: 'diferente-voam', nome: 'Quem é diferente? (quem voa, quem nada)', tipos: ['diferente'], conjuntos: ['voam', 'nadam'] },
    { id: 'quemsou-4', nome: 'Quem sou eu? (4 bichos)', tipos: ['quemsou'], dicas: 3, opcoes: 4 },
    { id: 'som-4', nome: 'Quem faz esse som? (4 bichos)', tipos: ['som'], bichos: 'todos', opcoes: 4 },
    { id: 'mora-4', nome: 'Onde mora? Quatro lugares', tipos: ['mora'], ambientes: ['fazenda', 'mar', 'floresta', 'gelo'] },
    { id: 'sombra-4', nome: 'Quem é pela sombra? (4 bichos)', tipos: ['sombra'], bichos: 'todos', opcoes: 4 },
    { id: 'diferente-mistura', nome: 'Quem é diferente? (misturado)', tipos: ['diferente'], conjuntos: ['mar', 'fazenda', 'gelo', 'voam', 'nadam'] },
    { id: 'esconde-pedras-5', nome: 'Esconde-esconde com 5 pedras', tipos: ['esconde'], bichos: 'selvagem', n: 5, cobertura: 'pedra', espiar: 1 },
    { id: 'mistura', nome: 'Grande mistura', tipos: ['sombra', 'som', 'quemsou', 'diferente'], bichos: 'todos', opcoes: 4, dicas: 3, conjuntos: ['mar', 'fazenda', 'gelo', 'voam'] },
  ],
  // ---------------- 7 e 8 anos ----------------
  [
    { id: 'quemsou-3dicas', nome: 'Quem sou eu?', tipos: ['quemsou'], dicas: 3 },
    { id: 'sombra-dificil', nome: 'Quem é pela sombra? (bichos parecidos)', tipos: ['sombra'], bichos: 'dificil', dificil: true },
    { id: 'classificar-move', nome: 'Anda, voa ou nada?', tipos: ['classificar'], criterio: 'move', caixas: ['anda', 'voa', 'nada'] },
    { id: 'diferente-classes', nome: 'Quem não é? (aves e mamíferos)', tipos: ['diferente'], conjuntos: ['aves', 'mamiferos'] },
    { id: 'esconde-6', nome: 'Esconde-esconde com 6 moitas', tipos: ['esconde'], bichos: 'todos', n: 6, cobertura: 'moita', espiar: 2 },
    { id: 'mora-savana', nome: 'Onde mora? Com a savana', tipos: ['mora'], ambientes: ['savana', 'floresta', 'mar', 'gelo'] },
    { id: 'classificar-mamifero-ave', nome: 'Mamífero ou ave?', tipos: ['classificar'], criterio: 'classe', caixas: ['mamifero', 'ave'], truque: true },
    { id: 'som-ler', nome: 'Lê o balão: quem faz esse som?', tipos: ['som'], bichos: 'todos', ler: true },
    { id: 'classificar-patas', nome: 'Quantas patas?', tipos: ['classificar'], criterio: 'patas', caixas: [2, 4, 6] },
    { id: 'diferente-peixes', nome: 'Quem não é peixe?', tipos: ['diferente'], conjuntos: ['peixes', 'mamiferosAgua'] },
    { id: 'classificar-classes', nome: 'Mamífero, ave ou peixe?', tipos: ['classificar'], criterio: 'classe', caixas: ['mamifero', 'ave', 'peixe'], truque: true },
    { id: 'sombra-inversa', nome: 'Qual é a sombra?', tipos: ['sombra'], bichos: 'todos', inversa: true },
    { id: 'classificar-come', nome: 'Come plantas ou carne?', tipos: ['classificar'], criterio: 'come', caixas: ['plantas', 'carne'] },
    { id: 'diferente-insetos', nome: 'Quem não é? (insetos e répteis)', tipos: ['diferente'], conjuntos: ['insetos', 'repteis'] },
    { id: 'quemsou-dificil', nome: 'Quem sou eu? (só 2 pistas)', tipos: ['quemsou'], dicas: 2 },
    { id: 'classificar-inseto-reptil', nome: 'Inseto, réptil ou ave?', tipos: ['classificar'], criterio: 'classe', caixas: ['inseto', 'reptil', 'ave'] },
    { id: 'esconde-nuvens', nome: 'Esconde-esconde nas nuvens', tipos: ['esconde'], bichos: 'ceu', n: 5, cobertura: 'nuvem', espiar: 2 },
    { id: 'desafio', nome: 'Grande desafio', tipos: ['quemsou', 'diferente', 'sombra', 'som'], bichos: 'todos', dicas: 2, conjuntos: ['aves', 'mamiferos', 'peixes', 'insetos', 'repteis'] },
  ],
];

const OPCOES_PADRAO = [3, 3, 4];
const DESAFIOS_PADRAO = [5, 6, 6];

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({
    desafios: DESAFIOS_PADRAO[f],
    opcoes: OPCOES_PADRAO[f],
    espiar: 0,
    ...n,
  }));
}
