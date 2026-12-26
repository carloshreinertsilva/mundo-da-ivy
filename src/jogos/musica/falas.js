// Frases fixas do jogo Música (para gravar em lote depois — PLANO §7).
// Frases dinâmicas são montadas com pedaços curtos: FALAS_MUSICA.vamosTocar + título da canção.

export const FALAS_MUSICA = {
  livre: 'Toca nas barrinhas! Desliza o dedo para fazer uma cascata.',
  livrePronto: 'Que música bonita! Quando acabar, toca no verdinho.',
  bateria: 'Toca nos tambores dos bichos!',

  repete: 'Ouve a musiquinha do Leleco e toca igual!',
  ouve: 'Ouve!',
  suaVez: 'Agora você!',
  deNovo: 'Quase! Ouve de novo.',
  dicaBarra: 'Olha a barrinha que está pulando!',

  vamosTocar: 'Vamos tocar',
  primeiroOuve: 'Primeiro, ouve o comecinho.',
  cancao: 'Toca na barrinha que está brilhando!',
  cancaoFim: 'Você tocou a canção inteira! Agora ouve.',

  ritmo: 'Ouve o ritmo da Amora e toca igual!',
  ritmoTempo: 'Quase! Toca no tempo das bolinhas.',

  graveAgudo: 'Esse som é grave, como o elefante? Ou agudo, como o passarinho?',
  grave: 'Grave, como o elefante!',
  agudo: 'Agudo, como o passarinho!',
  graveCurto: 'Grave!',
  agudoCurto: 'Agudo!',
  curtoAgudo: 'Mais agudo?',
  curtoGrave: 'Mais grave?',
  acertoCurto: ['Isso!', 'Muito bem!', 'Acertou!', 'Boa!'],
  maisAgudo: 'Qual som é mais agudo? O primeiro ou o segundo?',
  maisGrave: 'Qual som é mais grave? O primeiro ou o segundo?',
  sobeDesce: 'A musiquinha sobe ou desce?',
  subiu: 'Subiu!',
  desceu: 'Desceu!',

  instrumento: 'Que instrumento está tocando?',
  eh: { tambor: 'É o tambor!', sino: 'É o sino!', flauta: 'É a flauta!', piano: 'É o piano!', chocalho: 'É o chocalho!' },

  batidas: 'Quantas vezes o tambor tocou?',

  compositor: 'Toca nas bolinhas para criar a sua música. Depois aperta o play!',
  compositorPronto: 'Que música linda! Quando acabar, toca no verdinho.',
  compositor2: 'Uma canção comprida! Desce a grade para ver mais bolinhas. Depois aperta o play!',
  lixeiraCerteza: 'Quer apagar tudo? Toca de novo na lixeira.',
  lixeiraFeito: 'Tudo limpinho! Vamos criar outra música?',

  musico: ['Uau, que músico!', 'Que som bonito!', 'Isso! Muito bem!', 'Você tem ouvido de músico!'],
};

/** nomes dos instrumentos (rótulo das figuras) */
export const NOME_INSTRUMENTO = {
  tambor: 'tambor', caixa: 'caixa', chocalho: 'chocalho', sino: 'sino', palmas: 'palmas',
  flauta: 'flauta', piano: 'piano', xilofone: 'xilofone', sininho: 'sininho',
};
