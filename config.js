// Configuração geral do Mundo da Ivy.
// Valores que dá para ajustar sem mexer no resto do código.

export const CONFIG = {
  nome: 'Mundo da Ivy',
  versao: '0.1.0',

  // Chave única do localStorage. O número no fim é a versão do formato salvo;
  // ao mudar o formato, crie uma migração em src/core/store.js (nunca apague o progresso).
  chaveArmazenamento: 'mundodaivy.v1',

  // Grátis × Clube da Ivy (§4 do PLANO.md)
  historinhasGratis: 2,       // as 2 primeiras da estante (ordem em src/dados/historinhas.js)
  niveisGratis: 3,            // os 3 primeiros níveis de cada jogo
  paginasColorirGratis: 4,    // páginas de colorir grátis

  // Retenção saudável (§3)
  limitePadraoMin: 20,
  opcoesLimiteMin: [10, 20, 30, 45, 0], // 0 = sem limite
  estrelasPorPacotinho: 3,

  // Faixas de idade (§2)
  faixas: [
    { id: 0, rotulo: '3 e 4 anos', velas: 3 },
    { id: 1, rotulo: '5 e 6 anos', velas: 5 },
    { id: 2, rotulo: '7 e 8 anos', velas: 7 },
  ],

  // Clube (simulado nesta versão: nenhuma loja real é chamada — ver provedorLoja em src/core/clube.js).
  // PREÇOS DE EXEMPLO (exemplo: true): mostrados com o aviso "preço de exemplo" na Área dos pais.
  planos: [
    { id: 'mensal', rotulo: 'Mensal', preco: 'R$ 14,90 por mês', curto: 'R$ 14,90/mês', exemplo: true, teste: '7 dias grátis' },
    { id: 'anual', rotulo: 'Anual', preco: 'R$ 89,90 por ano', curto: 'R$ 89,90/ano', exemplo: true, teste: '7 dias grátis', destaque: 'Economia de 50%' },
  ],
  duracaoAnuncioSimuladoS: 5,

  // Desenhos do Cineminha: os de noApp vêm dentro do app; os outros baixam de `endereco` e ficam no aparelho.
  // No app das lojas, `endereco` é o site onde os desenhos ficam: npm run build:app -- --endereco=https://…/desenhos/
  // (sem ele, o app sai com todos os desenhos dentro: noApp: 'todos').
  desenhos: { noApp: ['amora-achou-um-a', 'i-de-ivy'], endereco: 'assets/desenhos/' },

  // Música de fundo (faixas em assets/musica/indice.json). Volumes de 0 a 1.
  musica: {
    volume: 0.3,          // menu e jogos
    volumeDescanso: 0.26, // tela de boa-noite
    volumeFesta: 0.2,     // marchinha curtinha na recompensa
    fatorAbaixada: 0.4,   // multiplica o volume enquanto a Ivy fala
    crossfadeS: 1,        // transição entre faixas
    atrasoFestaS: 1.4,    // a marchinha entra depois das estrelas caírem
  },
};
