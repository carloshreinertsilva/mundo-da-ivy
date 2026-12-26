// Frases fixas do Quebra-cabeça (para gravar em lote depois — PLANO §7).
// Frases dinâmicas são montadas com pedaços curtos (ex.: "A" + "vaca" + "!").

export const FALAS_QUEBRACABECA = {
  // instruções (o que a Ivy repete ao tocar nela)
  encaixe: 'Leva cada figura até a sombra dela!',
  imagem: 'Monta o quebra-cabeça!',
  imagemSemGuia: 'Monta sem a figura de ajuda! Toca no olho para espiar.',
  metades: 'Junta as metades dos bichos!',
  falta: 'Qual peça está faltando?',
  tangram: 'Monta a figura com as formas!',
  tangramSilhueta: 'Onde vai cada forma?',
  tangramGiro: 'Monta a figura! Toca na peça para girar.',

  // giro: a peça foi para o lugar certo, mas virada errado
  girar: 'Toca na peça para girar!',

  // ajuda (8 segundos parado, ou segunda tentativa no lugar errado)
  dicaParada: 'Olha! Essa peça vai ali.',
  soltouErrado: ['Não é aí. Tenta outro lugar!', 'Quase! Procura outro lugar.'],

  // retorno
  tabuleiroPronto: ['Ficou lindo!', 'Você montou!', 'Que bonito!', 'Montou tudo!'],
  encaixeOk: ['Encaixou!', 'Isso!', 'Muito bem!'],

  // tangram: nome da figura pronta
  figuras: {
    casa: 'Uma casinha com árvore e sol!',
    barco: 'Um barquinho no mar!',
    foguete: 'Um foguete! Vai para o espaço!',
    pinheiro: 'Um pinheiro bem bonito!',
    peixe: 'Um peixinho nadando!',
    robo: 'Um robô! Bip bip!',
    sorvete: 'Um sorvete de duas bolas!',
    carro: 'Um carrinho! Bi bi!',
    'casa-inteira': 'Uma casinha!',
    'peixe-inteiro': 'Um peixinho!',
    'gato-inteiro': 'Um gatinho! Miau!',
    'foguete-inteiro': 'Um foguete! Lá vai ele!',
    'barco-inteiro': 'Um barco a vela!',
    'trem-inteiro': 'Um trem! Piuí!',
  },

  // a Ivy comenta cada cena quando ela "ganha vida"
  cenas: {
    'campo-turma': 'Olha a turma toda brincando no campo!',
    'amora-bola': 'A Amora adora brincar de bola!',
    'leleco-arco-iris': 'O Leleco voando no arco-íris!',
    'fundo-do-mar': 'No fundo do mar tem peixe, polvo e baleia!',
    'fazenda': 'Na fazenda tem vaca, porco e galinha!',
    'selva': 'Na selva moram o leão, a girafa e o macaco!',
    'espaco': 'Um foguete indo para a lua!',
    'festa': 'Uma festa com bolo e balões! Viva!',
    'praia': 'Dia de praia! Que calor gostoso!',
    'neve': 'Brrr! Que frio! O pinguim adora a neve!',
    'piquenique': 'Um piquenique com frutas! Hum, que delícia!',
    'dinossauros': 'Os dinossauros acordaram! Rooar!',
    'cidade': 'Bi bi! Os carros passeando na cidade!',
    'noite': 'Boa noite, coruja! Olha a lua!',
    'jardim': 'O jardim está cheio de flores e borboletas!',
  },
};
