// Frases fixas do cantinho da Amora (faladas pela Ivy, exceto as marcadas como "da Amora").
// Ficam juntas para gravar a voz em lote depois. Frases dinâmicas são montadas com pedaços curtos.

export const FALAS_AMORA = {
  // chegada
  primeiraVez: 'Essa é a Amora, minha cachorrinha! Vamos cuidar dela?',
  voltouHoje: 'Oba, a Amora está aqui!',
  saudadeAmora: 'Que saudade! Au au!',            // da Amora
  novoDia: 'Um dia novo! A Amora estava esperando você!',
  casinha: 'Escolhe o que a Amora vai fazer!',
  pedido: 'Olha, a Amora está pedindo uma coisa!',
  carinho: ['Ela adora carinho!', 'Que carinho gostoso!', 'A Amora está tão feliz!'],
  auAu: ['Au au!', 'Au!', 'Au au au!'],          // da Amora

  // corações
  coracaoCheio: {
    barriguinha: 'A barriguinha dela está cheinha!',
    limpeza: 'A Amora está limpinha e cheirosa!',
    alegria: 'A Amora está muito alegre!',
  },
  festa: 'Você cuidou muito bem da Amora! Ela te ama!',
  cuidar: 'Cuidar de quem a gente ama é muito bom!',
  livre: 'Agora vocês podem brincar do jeito que quiser!',

  // comer
  comerEscolher: 'O que a Amora pode comer? Põe na tigela!',
  comerCerto: { racao: 'Ração é comida de cachorro!', osso: 'Ossinho! Ela adora!' },
  comerErrado: {
    chocolate: 'Chocolate não é para cachorro! Faz mal para a barriguinha dela.',
    uva: 'Uva faz mal para cachorro! Vamos escolher outra coisa.',
    doce: 'Doce não é comida de cachorro.',
    sorvete: 'Sorvete é doce! Não é comida de cachorro.',
    sapato: 'Sapato não se come! Hihi!',
    meias: 'Meia não se come! Que engraçado!',
  },
  nhac: 'Nhac nhac nhac!',
  agua: 'Agora a água! Toca na jarra para encher o pote.',
  aguaCheia: 'Água fresquinha! Cachorro precisa beber água.',
  petiscos: 'Hora do petisco! Vamos dar',
  petiscosFim: 'ossinhos! Muito bem!',

  // banho
  banhoEsfregar: 'Hora do banho! Esfrega a Amora para fazer espuma.',
  banhoEnxaguar: 'Que espuma! Agora o chuveirinho para tirar o sabão.',
  banhoSecar: 'Depois do banho, secar bem! Pega a toalha.',
  banhoSacudir: 'Ela vai se sacudir!',
  banhoFim: 'Que cheirosa! Banho tomado!',
  bolhas: 'Estoura as bolhas!',

  // arrumar
  escovar: 'Vamos escovar o pelo dela?',
  escovado: 'Que pelo brilhante!',
  escolherEnfeite: 'Escolhe um enfeite para a Amora!',
  enfeiteSalvo: 'Ela vai usar sempre que você voltar!',
  tirarEnfeite: 'Sem enfeite também fica linda!',
  gavetas: { laco: 'Laços', oculos: 'Óculos', chapeu: 'Chapéus', bandana: 'Bandanas', coleira: 'Coleiras' },

  // brincar
  brincarEscolher: 'Do que vamos brincar?',
  bolinha: 'Joga a bolinha!',
  bolinhaVolta: 'Ela trouxe de volta!',
  cabo: 'Puxa a cordinha!',
  caboFim: 'Que forte! Ela adorou brincar de puxar!',
  truques: 'Toca num truque para ensinar a Amora!',
  truqueAprendeu: 'Ela aprendeu! Ganhou uma medalha!',
  truqueNomes: { sentar: 'Senta!', rolar: 'Rola!', pata: 'Dá a pata!' },
  truqueMais: 'De novo! Ela está aprendendo.',

  // passear
  passear: 'Vamos passear! Toca nas coisas para a Amora cheirar.',
  achou: { osso: 'Ela achou um ossinho enterrado!', borboleta: 'Uma borboleta! Que bonita!', flor: 'Ela cheirou a flor! Atchim!' },
  passeioBom: 'Que passeio gostoso!',

  // dormir
  dormirLuz: 'Hora de dormir. Vamos apagar a luz?',
  dormirCoberta: 'Agora cobre a Amora com a cobertinha.',
  dormirMusica: 'Vamos cantar para ela dormir? Toca na caixinha de música.',
  dormirFim: 'Boa noite, Amora. Durma bem!',
  acordar: 'Bom dia, Amora!',
};

/** nome da cor dita pela Ivy (laços, bandanas, coleiras) */
export const NOMES_CORES = {
  vermelho: 'vermelho', rosa: 'rosa', azul: 'azul', amarelo: 'amarelo', verde: 'verde', lilas: 'lilás',
  laranja: 'laranja', bolinhas: 'com bolinhas', listras: 'listrado', estrelas: 'com estrelinhas',
  arcoiris: 'arco-íris', xadrez: 'xadrez', dourado: 'dourado', brilhos: 'com brilhos',
};
