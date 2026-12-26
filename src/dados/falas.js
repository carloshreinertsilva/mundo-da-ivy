// Todas as frases fixas faladas pelo app (para gravar em lote depois — PLANO §7).
// Frases dinâmicas são montadas com pedaços curtos destas listas.
// Jogos podem ter as próprias falas no seu diretório, mas as do núcleo ficam aqui.

export const FALAS = {
  // boas-vindas e casa
  oi: 'Oi! Vamos brincar?',
  apresentacao: 'Oi! Eu sou a Ivy! E essa é a Amora, minha cachorrinha.',
  perguntaIdade: 'Quantos anos você tem? Toca no bolo!',
  idadeEscolhida: 'Que legal! Vamos brincar!',
  casaInstrucao: 'Escolhe uma brincadeira! Toca numa ilha.',
  grupos: { aprender: 'Vamos aprender! O que você quer?', brincar: 'Vamos brincar! Escolhe um!', criar: 'Vamos criar! Escolhe um!', tesouros: 'Olha os seus tesouros!' },
  casaVolta: ['Oba, você voltou!', 'Oi de novo!', 'Vamos brincar mais?'],
  aventuraConvite: 'Olha a aventura de hoje! São três missões.',
  aventuraFeita: 'A aventura de hoje acabou! Amanhã tem outra.',
  emBreve: 'Essa brincadeira ainda está sendo preparada!',
  amoraToque: ['Au au!', 'Au! Faz carinho!', 'Au au au!'],
  ivyToque: ['Hihi! Faz cócegas!', 'Oi!', 'Vamos brincar?'],

  // trilha
  trilhaInstrucao: 'Toca na bolinha que está pulando!',
  nivelFechado: 'Primeiro termina o nível de antes!',
  clubeCadeado: 'Esse é do Clube! Chama um adulto.',

  // durante os jogos (regras de ouro)
  acertos: ['Muito bem!', 'Isso!', 'Uau!', 'Acertou!', 'Que demais!', 'Mandou bem!', 'Perfeito!'],
  quase: ['Quase! Tenta de novo.', 'Hum, não é esse. Tenta outro!', 'Quase lá! Tenta de novo.'],
  dica: 'Olha, é esse aqui que está pulando!',

  // recompensa
  parabens: ['Parabéns!', 'Você conseguiu!', 'Que orgulho!'],
  pacotinho: 'Um pacotinho de figurinhas! Toca para abrir!',
  figurinhaNova: 'Figurinha nova!',
  figurinhaRepetida: 'Essa você já tinha! Ficou brilhando.',
  bau: 'Você completou a aventura de hoje! Um baú de presente!',
  florNova: 'Nasceu uma flor nova no jardim da Amora!',

  // álbum, jardim, galeria
  albumInstrucao: 'Esse é o seu álbum de figurinhas!',
  jardimInstrucao: 'Esse é o jardim da Amora. Cada dia que você brinca, nasce uma flor!',
  jardimVazio: 'Ainda não tem flor. Brinca hoje para nascer a primeira!',
  galeriaInstrucao: 'Aqui ficam os seus desenhos!',
  galeriaVazia: 'Ainda não tem desenho aqui. Vamos desenhar?',

  // descanso
  boaNoite: 'Hora de descansar! Até amanhã!',
  chamaAdulto: 'Chama um adulto!',
};

const UNIDADES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];

/** número por extenso (0 a 999), no masculino: 21 -> "vinte e um" */
export function porExtenso(n, { feminino = false } = {}) {
  n = Math.round(n);
  let r;
  if (n < 0) return 'menos ' + porExtenso(-n, { feminino });
  if (n < 20) r = UNIDADES[n];
  else if (n < 100) r = DEZENAS[Math.floor(n / 10)] + (n % 10 ? ' e ' + UNIDADES[n % 10] : '');
  else if (n === 100) r = 'cem';
  else if (n < 1000) {
    const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
    r = C[Math.floor(n / 100)] + (n % 100 ? ' e ' + porExtenso(n % 100) : '');
  } else r = String(n);
  if (feminino) r = r.replace(/\bum\b/g, 'uma').replace(/\bdois\b/g, 'duas');
  return r;
}

/** sorteia uma frase de uma lista (ou devolve a própria frase) */
export function umaDe(lista, rng = Math.random) {
  return Array.isArray(lista) ? lista[Math.floor(rng() * lista.length)] : lista;
}
