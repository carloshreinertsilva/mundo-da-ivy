// Geradores de desafios do jogo Números. Cada gerador devolve:
// { tipo, resposta, opcoes: [números] | null, fala, texto?, cena: { modo, ... } }
// A renderização fica em index.js.

import { porExtenso } from '../../dados/falas.js';

// objetos contáveis (nome do asset, singular, plural, feminino?) — "voam" = faz sentido "ir embora"
export const OBJETOS = [
  { nome: 'maca', um: 'maçã', varios: 'maçãs', fem: true },
  { nome: 'morango', um: 'morango', varios: 'morangos', fem: false },
  { nome: 'banana', um: 'banana', varios: 'bananas', fem: true },
  { nome: 'laranja', um: 'laranja', varios: 'laranjas', fem: true },
  { nome: 'estrela', um: 'estrela', varios: 'estrelas', fem: true },
  { nome: 'bola', um: 'bola', varios: 'bolas', fem: true },
  { nome: 'peixe', um: 'peixe', varios: 'peixes', fem: false },
  { nome: 'pato', um: 'patinho', varios: 'patinhos', fem: false, voam: true },
  { nome: 'pintinho', um: 'pintinho', varios: 'pintinhos', fem: false },
  { nome: 'flor', um: 'flor', varios: 'flores', fem: true },
  { nome: 'carro', um: 'carrinho', varios: 'carrinhos', fem: false },
  { nome: 'balao', um: 'balão', varios: 'balões', fem: false, voam: true },
  { nome: 'borboleta', um: 'borboleta', varios: 'borboletas', fem: true, voam: true },
  { nome: 'abelha', um: 'abelha', varios: 'abelhas', fem: true, voam: true },
  { nome: 'joaninha', um: 'joaninha', varios: 'joaninhas', fem: true, voam: true },
  { nome: 'passarinho', um: 'passarinho', varios: 'passarinhos', fem: false, voam: true },
  { nome: 'coelho', um: 'coelhinho', varios: 'coelhinhos', fem: false, voam: true },
  { nome: 'tartaruga', um: 'tartaruga', varios: 'tartarugas', fem: true },
];

// bichos que seguram a plaquinha no "achar o número"
export const BICHOS_PLACA = ['coelho', 'gato', 'cachorro', 'urso', 'macaco', 'panda', 'leao', 'pinguim', 'sapo', 'raposa'];

const ext = (n, fem = false) => porExtenso(n, { feminino: fem });
const quantos = (o) => (o.fem ? 'Quantas' : 'Quantos');
const nome = (o, n) => (n === 1 ? o.um : o.varios);

/** escolhe um objeto que ainda não apareceu nesta rodada (e nunca igual ao anterior) */
function escolherObjeto(rng, estado, filtro = () => true) {
  const usados = (estado.usados ||= []);
  const base = OBJETOS.filter(filtro);
  let lista = base.filter((o) => !usados.includes(o.nome));
  if (!lista.length) { usados.length = 0; lista = base.filter((o) => o.nome !== estado.ultimoObjeto); }
  const o = rng.escolher(lista.length ? lista : base);
  usados.push(o.nome);
  estado.ultimoObjeto = o.nome;
  return o;
}

/** menor número que pode aparecer: na faixa 0 (3–4 anos) nada de zero */
const piso = (nv) => (nv.faixa === 0 ? 1 : 0);

/** inteiro em [a, b] diferente do último sorteado para esta chave (evita repetir a mesma pergunta) */
function sortearNovo(rng, estado, chave, a, b) {
  let n = rng.int(a, b);
  // números em que a criança ainda tropeça aparecem mais (só dentro da faixa deste nível)
  const foco = (estado.foco?.[chave] || []).map(Number).filter((x) => x >= a && x <= b);
  if (foco.length && rng.chance(0.4)) n = rng.escolher(foco);
  for (let i = 0; i < 6 && b > a && estado.ultimos[chave] === n; i++) n = rng.int(a, b);
  estado.ultimos[chave] = n;
  return n;
}

/** opções numéricas: resposta + distratores próximos, em ordem crescente */
export function gerarOpcoes(rng, resposta, n, { min = 0, max = 999, extras = [], passo = 1 } = {}) {
  const cand = [];
  const add = (v) => { if (v !== resposta && v >= min && v <= max && !cand.includes(v)) cand.push(v); };
  rng.embaralhar(extras).forEach(add);
  const deltas = rng.embaralhar([1, -1, 2, -2]).concat(rng.embaralhar([3, -3, 4, -4, 5, -5]));
  deltas.forEach((d) => add(resposta + d * passo));
  for (let d = 1; cand.length < n - 1 && d < 50; d++) { add(resposta + d); add(resposta - d); }
  const escolhidos = cand.slice(0, n - 1);
  return [resposta, ...escolhidos].sort((a, b) => a - b);
}

// padrões: figuras bem diferentes entre si (nenhuma parecida com a outra no mesmo grupo)
const FIGURAS_PADRAO = [
  ['maca', 'banana', 'uva', 'laranja'], ['gato', 'pato', 'sapo', 'porco'], ['estrela', 'lua', 'sol', 'coracao'],
  ['bola', 'balao', 'carro', 'presente'], ['borboleta', 'abelha', 'joaninha', 'caracol'], ['girassol', 'tulipa', 'cogumelo', 'trevo'],
  ['peixe', 'polvo', 'caranguejo', 'baleia'],
];

const GERADORES = {
  // ---- padrões: maçã, banana, maçã, banana... e agora? (nv.padroes: 'AB', 'AAB', 'ABC'...) ----
  padrao(nv, rng, est) {
    const modelos = nv.padroes.filter((x) => x !== est.ultimoPadrao || nv.padroes.length === 1);
    const modelo = (est.ultimoPadrao = rng.escolher(modelos));
    const grupos = FIGURAS_PADRAO.map((_, i) => i).filter((i) => i !== est.ultimoGrupo);
    est.ultimoGrupo = rng.escolher(grupos);
    const figs = rng.embaralhar(FIGURAS_PADRAO[est.ultimoGrupo]);
    const em = (i) => figs[modelo.charCodeAt(i % modelo.length) - 65];
    // mostra o padrão inteiro pelo menos duas vezes; a lacuna fica no fim ou (nv.meio) lá pelo meio
    const n = modelo.length * 2 + rng.int(1, modelo.length);
    const lacuna = nv.meio && rng.chance(0.6) ? rng.int(modelo.length, n - 2) : n - 1;
    const itens = Array.from({ length: n }, (_, i) => (i === lacuna ? null : em(i)));
    const resposta = em(lacuna);
    const usados = [...new Set([...modelo].map((_, i) => em(i)))];
    const outras = [...rng.embaralhar(usados.filter((x) => x !== resposta)), ...figs.filter((x) => !usados.includes(x))].slice(0, nv.opcoes - 1);
    const noFim = lacuna === n - 1;
    return {
      resposta,
      opcoes: rng.embaralhar([resposta, ...outras]),
      fala: noFim ? 'Olha a fila! O que vem agora?' : 'Olha a fila! O que está faltando?',
      cena: { modo: 'padrao', itens, modelo },
    };
  },

  contar(nv, rng, est) {
    const o = escolherObjeto(rng, est);
    const n = sortearNovo(rng, est, 'contar', nv.min, nv.max);
    const primeira = !est.jaContou;
    est.jaContou = true;
    return {
      resposta: n,
      opcoes: gerarOpcoes(rng, n, nv.opcoes, { min: 1, max: Math.max(nv.max + 2, 5) }),
      fala: `${quantos(o)} ${o.varios} tem aqui?` + (primeira ? ` Toca em cada ${o.fem ? 'uma' : 'um'} para contar!` : ''),
      cena: { modo: 'grupo', obj: o, n },
    };
  },

  achar(nv, rng, est) {
    const n = sortearNovo(rng, est, 'achar', Math.max(piso(nv), nv.min), nv.max);
    const todos = [];
    for (let i = Math.max(piso(nv), nv.min); i <= nv.max; i++) todos.push(i);
    const outros = rng.amostra(todos.filter((x) => x !== n), nv.opcoes - 1);
    // aqui a ordem não importa (é reconhecer o algarismo): embaralha, sem repetir a ordem anterior
    let opcoes = rng.embaralhar([n, ...outros]);
    for (let i = 0; i < 6 && opcoes.join() === est.ultimaOrdemAchar; i++) opcoes = rng.embaralhar(opcoes);
    est.ultimaOrdemAchar = opcoes.join();
    const bicho = rng.escolher(BICHOS_PLACA.filter((b) => b !== est.ultimoBicho));
    est.ultimoBicho = bicho;
    return {
      resposta: n,
      opcoes,
      fala: `Onde está o número ${ext(n)}?`,
      cena: { modo: 'achar', n, bicho },
    };
  },

  comparar(nv, rng, est) {
    const o = escolherObjeto(rng, est);
    // na faixa 0 a diferença é de pelo menos 2 (dá para ver sem contar)
    const dif = Math.max(nv.difMin || 1, nv.faixa === 0 ? 2 : 1);
    const pares = [];
    for (let x = nv.min; x <= nv.max; x++) for (let y = nv.min; y <= nv.max; y++) if (Math.abs(x - y) >= dif) pares.push([x, y]);
    const novos = pares.filter(([x, y]) => `${x},${y}` !== est.ultimoPar);
    const [a, b] = rng.escolher(novos.length ? novos : pares.length ? pares : [[nv.min, nv.min + dif]]);
    est.ultimoPar = `${a},${b}`;
    const modo = nv.modo === 'misto' || !nv.modo ? rng.escolher(['mais', 'menos']) : nv.modo;
    const resposta = modo === 'mais' ? (a > b ? 'esq' : 'dir') : (a < b ? 'esq' : 'dir');
    return {
      resposta,
      opcoes: null,
      fala: `Onde tem ${modo} ${o.varios}?`,
      cena: { modo: 'comparar', obj: o, a, b, pergunta: modo },
    };
  },

  sequencia(nv, rng, est) {
    const modo = nv.modo === 'misto' ? rng.escolher(['depois', 'antes']) : (nv.modo || 'depois');
    const n = sortearNovo(rng, est, 'seq', Math.max(modo === 'antes' ? 1 + Math.max(1, piso(nv)) : 1, nv.min), nv.max);
    // depois: [n-2, n-1, n, ?]  antes: [?, n, n+1, n+2]
    let numeros, resposta;
    if (modo === 'depois') {
      numeros = [n - 2, n - 1, n].filter((x) => x >= piso(nv));
      resposta = n + 1;
      numeros.push(null);
    } else {
      resposta = n - 1;
      numeros = [null, n, n + 1, n + 2];
    }
    return {
      resposta,
      opcoes: gerarOpcoes(rng, resposta, nv.opcoes, { min: piso(nv), max: nv.max + 3 }),
      fala: `Que número vem ${modo} do ${ext(n)}?`,
      cena: { modo: 'trem', numeros },
    };
  },

  pular(nv, rng, est) {
    const p = Array.isArray(nv.passo) ? rng.escolher(nv.passo) : (nv.passo || 2);
    const maxInicio = Math.floor((nv.max - 3 * p) / p);
    const s = p * sortearNovo(rng, est, 'pular' + p, 0, Math.max(0, maxInicio));
    const numeros = [s, s + p, s + 2 * p, null];
    const resposta = s + 3 * p;
    return {
      resposta,
      opcoes: gerarOpcoes(rng, resposta, nv.opcoes, { min: 0, max: nv.max + p, passo: p, extras: [resposta + 1, resposta - 1] }),
      fala: `Conta de ${ext(p)} em ${ext(p)}. Que número vem agora?`,
      cena: { modo: 'trem', numeros, passo: p },
    };
  },

  somar(nv, rng, est) {
    const o = escolherObjeto(rng, est);
    const total = sortearNovo(rng, est, 'somar', Math.max(2, nv.min || 2), nv.max);
    let a = rng.int(Math.max(1, total - 10), Math.min(10, total - 1));
    // com caixinhas de dez, às vezes uma parcela é uma caixinha cheia (10 + 6: "dez, onze, doze...")
    if (nv.caixinhas && total > 10 && total < 20 && rng.chance(0.4)) a = rng.chance(0.5) ? 10 : total - 10;
    const b = total - a;
    return {
      resposta: total,
      opcoes: gerarOpcoes(rng, total, nv.opcoes, { min: 1, max: nv.max + 3 }),
      fala: `${capitalizar(ext(a, o.fem))} ${nome(o, a)} mais ${ext(b, o.fem)}. ${quantos(o)} ao todo?`,
      texto: `${a} + ${b} = ?`,
      cena: { modo: 'somar', obj: o, a, b, caixinhas: !!nv.caixinhas && total > 10 },
    };
  },

  subtrair(nv, rng, est) {
    const o = escolherObjeto(rng, est, (x) => x.voam);
    // sorteia o par (tinha, foram) entre todos os possíveis, sem repetir o "quantos ficaram" anterior
    const pares = [];
    for (let x = Math.max(2, nv.min || 2); x <= nv.max; x++) for (let y = 1; y < x; y++) pares.push([x, y]);
    const novos = pares.filter(([x, y]) => x - y !== est.ultimos.subtrair);
    const [a, b] = rng.escolher(novos.length ? novos : pares);
    est.ultimos.subtrair = a - b;
    // a própria criança tira: toca nos que estão brilhando e eles vão embora; depois diz quantos ficaram
    const pron = b === 1 ? (o.fem ? 'ela ir' : 'ele ir') : (o.fem ? 'elas irem' : 'eles irem');
    const falaInicio = `Tinha ${ext(a, o.fem)} ${nome(o, a)}. Toca em ${ext(b, o.fem)} para ${pron} embora!`;
    return {
      resposta: a - b,
      opcoes: gerarOpcoes(rng, a - b, nv.opcoes, { min: Math.max(piso(nv), 0), max: nv.max }),
      fala: falaInicio,
      falaInicio,
      falaPergunta: `${quantos(o)} ${o.varios} ficaram?`,
      texto: `${a} − ${b} = ?`,
      cena: { modo: 'subtrair', obj: o, a, b },
    };
  },

  soma(nv, rng, est) {
    const total = sortearNovo(rng, est, 'soma', Math.max(2, nv.min || 2), nv.max);
    const a = rng.int(1, total - 1);
    const b = total - a;
    return {
      resposta: total,
      opcoes: gerarOpcoes(rng, total, nv.opcoes, { min: 0, max: nv.max + 4, extras: [Math.abs(a - b)] }),
      fala: `Quanto é ${ext(a)} mais ${ext(b)}?`,
      cena: { modo: 'conta', a, b, op: '+' },
    };
  },

  sub(nv, rng, est) {
    const a = sortearNovo(rng, est, 'sub', Math.max(3, nv.min || 3), nv.max);
    const b = rng.int(1, a - 1);
    return {
      resposta: a - b,
      opcoes: gerarOpcoes(rng, a - b, nv.opcoes, { min: 0, max: nv.max, extras: [a + b] }),
      fala: `Quanto é ${ext(a)} menos ${ext(b)}?`,
      cena: { modo: 'conta', a, b, op: '−' },
    };
  },

  somadez(nv, rng, est) {
    let a, b, r;
    for (let i = 0; i < 12; i++) {
      if (rng.chance(0.5)) { a = 10 * rng.int(1, 5); b = 10 * rng.int(1, 4); }
      else { a = 10 * rng.int(1, 8); b = rng.int(1, 9); }
      r = a + b;
      if (r !== est.ultimos.somadez) break;
    }
    est.ultimos.somadez = r;
    return {
      resposta: r,
      opcoes: gerarOpcoes(rng, r, nv.opcoes, { min: 0, max: 99, extras: [r + 10, r - 10, r + 1] }),
      fala: `Quanto é ${ext(a)} mais ${ext(b)}?`,
      cena: { modo: 'conta', a, b, op: '+' },
    };
  },

  dezenas(nv, rng, est) {
    let n = sortearNovo(rng, est, 'dezenas', Math.max(11, nv.min || 11), nv.max);
    if (n % 10 === 0 && rng.chance(0.6)) n = Math.min(nv.max, n + rng.int(1, 9));
    const d = Math.floor(n / 10), u = n % 10;
    const trocado = u > 0 && u !== d ? u * 10 + d : null;
    const primeira = !est.jaDezenas;
    est.jaDezenas = true;
    return {
      resposta: n,
      opcoes: gerarOpcoes(rng, n, nv.opcoes, { min: 1, max: 99, extras: [trocado, n + 10, n - 10].filter((x) => x !== null) }),
      fala: 'Que número é esse?' + (primeira ? ' Cada barra vale dez!' : ''),
      cena: { modo: 'dezenas', d, u },
    };
  },

  grupos(nv, rng, est) {
    const o = escolherObjeto(rng, est, (x) => !x.voam || x.nome === 'pato');
    let g, m, r;
    for (let i = 0; i < 12; i++) {
      g = rng.int(2, nv.maxGrupos || 3);
      m = rng.int(2, nv.maxPorGrupo || 3);
      r = g * m;
      if (r !== est.ultimos.grupos) break;
    }
    est.ultimos.grupos = r;
    const texto = nv.notacao === 'vezes' ? `${g} × ${m} = ?` : `${Array(g).fill(m).join(' + ')} = ?`;
    return {
      resposta: r,
      opcoes: gerarOpcoes(rng, r, nv.opcoes, { min: 1, max: 60, extras: [g + m, r + m, r - m] }),
      fala: `${capitalizar(ext(g))} pratinhos com ${ext(m, o.fem)} ${nome(o, m)} em cada. ${quantos(o)} ${o.varios} ao todo?`,
      texto,
      cena: { modo: 'grupos', obj: o, g, m },
    };
  },
};

function capitalizar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/** "assinatura" do desafio, para não repetir o mesmo seguido */
function assinatura(d) {
  const { obj, bicho, ...resto } = d.cena;
  return `${d.tipo}|${d.resposta}|${JSON.stringify(resto)}`;
}

export function gerarDesafio(tipo, nivel, rng, estado) {
  const g = GERADORES[tipo] || GERADORES.contar;
  estado.ultimos ||= {};
  estado.respostas ||= {};
  let d;
  const usados = [...(estado.usados || [])], ultimoObjeto = estado.ultimoObjeto;
  for (let i = 0; i < 12; i++) {
    // cada tentativa recomeça da mesma lista de objetos já usados na rodada
    estado.usados = [...usados];
    estado.ultimoObjeto = ultimoObjeto;
    d = { tipo, ...g(nivel, rng, estado) };
    const mesmaResposta = typeof d.resposta === 'number' && estado.respostas[tipo] === d.resposta;
    if (assinatura(d) !== estado.ultimaAssinatura && !mesmaResposta) break;
  }
  estado.ultimaAssinatura = assinatura(d);
  estado.respostas[tipo] = d.resposta;
  return d;
}

export const TIPOS = Object.keys(GERADORES);
