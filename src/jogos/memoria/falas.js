// Frases fixas do jogo Memória (para gravar em lote depois — PLANO §7).
// As frases dinâmicas são montadas com pedaços curtos daqui ("Onde está" + "o gato?").

export const FALAS_MEMORIA = {
  // pares
  paresInstrucao: {
    igual: 'Vira duas cartas e acha os pares iguais!',
    frutas: 'Vira duas cartas e acha as frutas iguais!',
    sombra: 'Acha cada bicho com a sua sombra!',
    numero: 'Junta o número com a quantidade!',
    letra: 'Junta a letra grande com a letra pequena!',
    figura: 'Junta a letra com a figura que começa com ela!',
    conta: 'Junta a conta com o resultado!',
    mistura: 'Acha os pares que combinam!',
  },
  espiar: 'Olha bem onde está cada figura!',
  naoPar: ['Ops! Não é par. Guarda na memória!', 'Hum, esses não combinam.', 'Quase! Lembra onde estão.'],
  todosPares: 'Você achou todos os pares!',

  // pedaços para explicar o porquê de um par
  e: 'e',
  sombraDe: 'E a sombra!',
  grandeEPequena: 'grande e pequena!',
  de: 'de',
  mais: 'mais',
  menos: 'menos',
  da: 'dá',

  // botão para a criança dizer que já decorou (fecha a cortina ou as portas na hora)
  pronto: 'Pronto!',
  prontoDica: 'Decorou? Toca em pronto!',

  // qual sumiu?
  sumiuOlhe: 'Olha bem para todos eles!',
  sumiuCortina: 'Fecha a cortina...',
  sumiuPergunta: 'Quem sumiu?',

  // sequência da Amora
  seqOlhe: 'A Amora vai tocar. Olha e escuta!',
  seqSuaVez: 'Agora é a sua vez!',
  seqDeNovo: 'Vamos ver de novo!',
  seqToqueAmora: 'Toca na Amora para ver de novo.',
  seqMuitoBem: ['Isso! Igualzinho!', 'Que memória boa!', 'Muito bem!', 'Perfeito!'],

  // onde estava?
  casasOlhe: 'Olha quem mora em cada casinha!',
  casasFechar: 'As portas vão fechar...',
  ondeEsta: 'Onde está',
  cade: 'Cadê',
  eAgora: 'E agora:',
};

/** primeira letra maiúscula */
export function maiuscula(t) { return t ? t[0].toUpperCase() + t.slice(1) : t; }
