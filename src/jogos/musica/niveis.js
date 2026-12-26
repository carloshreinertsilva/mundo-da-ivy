// Níveis do jogo Música, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8).
// Cada nível tem um `modo` (a mecânica) e os parâmetros dela:
//   livre        xilofone livre; `meta` = notas até aparecer o ✓
//   bateria      bateria dos bichos livre; `meta` = batidas até aparecer o ✓
//   repete       repete a musiquinha; `graus` = barras visíveis (0 = dó … 7 = dó agudo), `tamanhos` por desafio
//   cancao       toca a canção guiada; `cancao` (id em cancoes.js), `frases` (opcional: só as primeiras)
//   ritmo        repete o ritmo nos pads; `pads`, `tamanhos`
//   altura       grave ou agudo: `tipo` 'bicho' (um som: elefante ou passarinho) | 'dois' (qual é o mais…)
//                | 'direcao' (sobe ou desce?); `pergunta` 'agudo' | 'misto'; `intervalo` [min, max] semitons
//   instrumento  qual instrumento? `timbres` sorteados (3 opções por desafio)
//   batidas      quantas batidas? `min`, `max`, `opcoes`
//   compositor   grade 8 passos × 5 notas (pentatônica); `passos` (16 = canção comprida, com rolagem), `minNotas`
//                (quantas bolinhas até aparecer o ✓; padrão 3)
// Ids estáveis: o progresso salvo usa o id.

const TODOS = [0, 1, 2, 3, 4, 5, 6, 7];

export const NIVEIS = [
  // ---------------- 3 e 4 anos ----------------
  [
    { id: 'xilofone-livre', nome: 'Xilofone da Ivy', modo: 'livre', meta: 10 },
    { id: 'repete-2', nome: 'Repete a musiquinha: 2 notas', modo: 'repete', graus: [0, 2, 4], tamanhos: [2, 2, 2, 2] },
    { id: 'cancao-brilha-1', nome: 'Brilha, Brilha (começo)', modo: 'cancao', cancao: 'brilha', frases: 2 },
    { id: 'bateria-livre', nome: 'Bateria dos bichos', modo: 'bateria', meta: 10 },
    { id: 'repete-3-barras', nome: 'Repete a musiquinha: 3 barras', modo: 'repete', graus: [0, 2, 4], tamanhos: [2, 2, 3, 3] },
    { id: 'ritmo-3', nome: 'Repete o ritmo: 3 batidas', modo: 'ritmo', pads: ['tambor', 'chocalho'], tamanhos: [3, 3, 3, 3] },
    { id: 'cancao-doremifa-1', nome: 'Dó, Ré, Mi, Fá (começo)', modo: 'cancao', cancao: 'doremifa', frases: 2 },
    { id: 'batidas-3', nome: 'Quantas batidas? Até 3', modo: 'batidas', min: 1, max: 3 },
    { id: 'repete-5-barras', nome: 'Repete a musiquinha: 5 barras', modo: 'repete', graus: [0, 1, 2, 3, 4], tamanhos: [2, 3, 3, 3] },
    { id: 'cancao-balao', nome: 'Cai, Cai, Balão', modo: 'cancao', cancao: 'balao' },
    { id: 'ritmo-3-pads', nome: 'Repete o ritmo: 3 instrumentos', modo: 'ritmo', pads: ['tambor', 'caixa', 'sino'], tamanhos: [3, 3, 4, 4] },
    { id: 'cancao-parabens-1', nome: 'Parabéns pra Você (começo)', modo: 'cancao', cancao: 'parabens', frases: 2 },
    { id: 'batidas-4', nome: 'Quantas batidas? Até 4', modo: 'batidas', min: 1, max: 4 },
    { id: 'repete-8-barras', nome: 'Repete a musiquinha: todas as barras', modo: 'repete', graus: TODOS, tamanhos: [2, 3, 3, 3] },
    { id: 'cancao-brilha', nome: 'Brilha, Brilha, Estrelinha', modo: 'cancao', cancao: 'brilha' },
    { id: 'compositor-bonus', nome: 'Compositor (bônus)', modo: 'compositor' },
  ],
  // ---------------- 5 e 6 anos ----------------
  [
    { id: 'xilofone-livre', nome: 'Xilofone da Ivy', modo: 'livre', meta: 12 },
    { id: 'repete-3', nome: 'Repete a musiquinha: 3 notas', modo: 'repete', graus: TODOS, tamanhos: [2, 3, 3, 3, 3] },
    { id: 'cancao-brilha', nome: 'Brilha, Brilha, Estrelinha', modo: 'cancao', cancao: 'brilha' },
    { id: 'grave-agudo', nome: 'Grave ou agudo?', modo: 'altura', tipo: 'bicho' },
    { id: 'ritmo-4', nome: 'Repete o ritmo: 4 batidas', modo: 'ritmo', pads: ['tambor', 'caixa', 'chocalho'], tamanhos: [3, 4, 4, 4] },
    { id: 'instrumento-3', nome: 'Qual instrumento?', modo: 'instrumento', timbres: ['tambor', 'sino', 'flauta', 'chocalho'] },
    { id: 'cancao-parabens', nome: 'Parabéns pra Você', modo: 'cancao', cancao: 'parabens' },
    { id: 'batidas-5', nome: 'Quantas batidas? Até 5', modo: 'batidas', min: 2, max: 5 },
    { id: 'mais-agudo', nome: 'Qual é o mais agudo?', modo: 'altura', tipo: 'dois', pergunta: 'agudo', intervalo: [7, 12] },
    { id: 'bateria-livre', nome: 'Bateria dos bichos', modo: 'bateria', meta: 12 },
    { id: 'repete-4', nome: 'Repete a musiquinha: 4 notas', modo: 'repete', graus: TODOS, tamanhos: [3, 4, 4, 4, 4] },
    { id: 'cancao-ciranda', nome: 'Ciranda, Cirandinha', modo: 'cancao', cancao: 'ciranda' },
    { id: 'sobe-desce', nome: 'Sobe ou desce?', modo: 'altura', tipo: 'direcao', notas: [3, 4] },
    { id: 'ritmo-5', nome: 'Repete o ritmo: 5 batidas', modo: 'ritmo', pads: ['tambor', 'caixa', 'chocalho', 'palmas'], tamanhos: [4, 4, 5, 5] },
    { id: 'cancao-atirei', nome: 'Atirei o Pau no Gato', modo: 'cancao', cancao: 'atirei' },
    { id: 'instrumento-4', nome: 'Qual instrumento? 4 sons', modo: 'instrumento', timbres: ['tambor', 'sino', 'flauta', 'piano'] },
    { id: 'cancao-sapo', nome: 'O Sapo Não Lava o Pé', modo: 'cancao', cancao: 'sapo' },
    { id: 'repete-5', nome: 'Repete a musiquinha: 5 notas', modo: 'repete', graus: TODOS, tamanhos: [4, 4, 5, 5, 5] },
    { id: 'compositor-bonus', nome: 'Compositor (bônus)', modo: 'compositor' },
  ],
  // ---------------- 7 e 8 anos ----------------
  [
    { id: 'repete-4', nome: 'Repete a musiquinha: 4 notas', modo: 'repete', graus: TODOS, tamanhos: [4, 4, 4, 5, 5] },
    { id: 'cancao-ciranda', nome: 'Ciranda, Cirandinha', modo: 'cancao', cancao: 'ciranda' },
    { id: 'compositor', nome: 'Compositor', modo: 'compositor' },
    { id: 'mais-agudo-grave', nome: 'Mais agudo ou mais grave?', modo: 'altura', tipo: 'dois', pergunta: 'misto', intervalo: [4, 7] },
    { id: 'ritmo-5', nome: 'Repete o ritmo: 5 batidas', modo: 'ritmo', pads: ['tambor', 'caixa', 'chocalho', 'palmas'], tamanhos: [4, 5, 5, 5] },
    { id: 'instrumento-4', nome: 'Qual instrumento?', modo: 'instrumento', timbres: ['tambor', 'sino', 'flauta', 'piano'] },
    { id: 'cancao-pirulito', nome: 'Pirulito que Bate Bate', modo: 'cancao', cancao: 'pirulito' },
    { id: 'batidas-8', nome: 'Quantas batidas? Até 8', modo: 'batidas', min: 3, max: 8, opcoes: 4 },
    { id: 'sobe-desce', nome: 'Sobe ou desce?', modo: 'altura', tipo: 'direcao', notas: [4, 5] },
    { id: 'repete-5', nome: 'Repete a musiquinha: 5 notas', modo: 'repete', graus: TODOS, tamanhos: [5, 5, 5, 6, 6] },
    { id: 'cancao-martinho', nome: 'Frei Martinho', modo: 'cancao', cancao: 'martinho' },
    { id: 'ritmo-6', nome: 'Repete o ritmo: 6 batidas', modo: 'ritmo', pads: ['tambor', 'caixa', 'chocalho', 'sino', 'palmas'], tamanhos: [5, 5, 6, 6] },
    { id: 'cancao-escravos', nome: 'Escravos de Jó', modo: 'cancao', cancao: 'escravos' },
    { id: 'agudo-grave-perto', nome: 'Agudo ou grave: bem pertinho', modo: 'altura', tipo: 'dois', pergunta: 'misto', intervalo: [2, 4] },
    { id: 'cancao-marcha', nome: 'Marcha Soldado', modo: 'cancao', cancao: 'marcha' },
    { id: 'repete-6', nome: 'Repete a musiquinha: 6 notas', modo: 'repete', graus: TODOS, tamanhos: [5, 6, 6, 6, 6] },
    { id: 'cancao-atirei', nome: 'Atirei o Pau no Gato', modo: 'cancao', cancao: 'atirei' },
    { id: 'bateria-livre', nome: 'Bateria dos bichos', modo: 'bateria', meta: 16 },
    { id: 'compositor-2', nome: 'Compositor: minha canção (16 passos)', modo: 'compositor', passos: 16, minNotas: 6 },
  ],
];

export function niveisDaFaixa(faixa) {
  const f = Math.max(0, Math.min(2, faixa | 0));
  return NIVEIS[f].map((n) => ({ desafios: 5, opcoes: 3, ...n }));
}
