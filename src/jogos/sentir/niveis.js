// Níveis do Sentir. tipos: 'cara' (acha a cara) | 'historia' (o que aconteceu -> cara) | 'ajuda' | 'careta' | 'respirar' | 'hoje'
const n = (id, nome, tipos, sentimentos, opcoes) => ({ id, nome, tipos, sentimentos, opcoes });
const B = ['feliz', 'triste', 'brava'], M = [...B, 'medo', 'sono'], T = [...M, 'surpresa', 'vergonha', 'calma'];
export const NIVEIS = [
  [
    n('caras-1', 'As caras da Ivy', ['cara', 'cara', 'careta', 'cara', 'hoje'], B, 2),
    n('historias-1', 'O que aconteceu?', ['historia', 'historia', 'careta', 'historia', 'historia'], B, 2),
    n('respirar-1', 'Respirar juntos', ['cara', 'historia', 'respirar', 'hoje'], B, 2),
    n('caras-2', 'Mais caras', ['cara', 'cara', 'careta', 'cara', 'cara'], M, 3),
    n('ajuda-1', 'O que ajuda?', ['ajuda', 'historia', 'ajuda', 'careta'], M, 2),
    n('historias-2', 'Mais histórias', ['historia', 'historia', 'careta', 'historia', 'historia'], M, 3),
    n('caras-3', 'Todas as caras', ['cara', 'cara', 'careta', 'cara', 'cara', 'hoje'], T, 3),
    n('mistura-1', 'O dia da Ivy', ['historia', 'ajuda', 'careta', 'historia', 'respirar'], M, 3),
  ],
  [
    n('caras-1', 'As caras da Ivy', ['cara', 'cara', 'careta', 'cara', 'cara', 'hoje'], M, 3),
    n('historias-1', 'O que aconteceu?', ['historia', 'historia', 'historia', 'careta', 'historia'], M, 3),
    n('ajuda-1', 'O que ajuda?', ['ajuda', 'historia', 'ajuda', 'historia', 'respirar'], M, 3),
    n('caras-2', 'Todas as caras', ['cara', 'cara', 'careta', 'cara', 'cara'], T, 4),
    n('historias-2', 'Mais histórias', ['historia', 'historia', 'historia', 'careta', 'historia'], T, 3),
    n('ajuda-2', 'Uma mãozinha', ['ajuda', 'ajuda', 'historia', 'ajuda', 'hoje'], T, 3),
    n('mistura-1', 'O dia da Ivy', ['historia', 'cara', 'ajuda', 'historia', 'respirar'], T, 4),
    n('mistura-2', 'De todo jeito', ['cara', 'historia', 'careta', 'ajuda', 'historia', 'hoje'], T, 4),
  ],
  [
    n('historias-1', 'O que aconteceu?', ['historia', 'historia', 'historia', 'historia', 'hoje'], T, 4),
    n('caras-1', 'Todas as caras', ['cara', 'cara', 'cara', 'careta', 'cara'], T, 4),
    n('ajuda-1', 'O que ajuda?', ['ajuda', 'historia', 'ajuda', 'historia', 'ajuda'], T, 3),
    n('mistura-1', 'O dia da Ivy', ['historia', 'cara', 'ajuda', 'historia', 'respirar'], T, 4),
    n('historias-2', 'Mais histórias', ['historia', 'historia', 'careta', 'historia', 'historia', 'historia'], T, 4),
    n('mistura-2', 'De todo jeito', ['cara', 'historia', 'ajuda', 'careta', 'ajuda', 'historia', 'hoje'], T, 4),
  ],
];
export const niveisDaFaixa = (f) => NIVEIS[Math.max(0, Math.min(2, f | 0))].map((x) => ({ ...x }));
