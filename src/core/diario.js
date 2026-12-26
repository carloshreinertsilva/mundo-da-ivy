// Aventura do dia e Jardim da Amora (PLANO §3).
// A aventura: 3 missões curtas de jogos diferentes (revisão, novidade e brincadeira), escolhidas uma vez por
// dia a partir do que a criança já fez e guardadas: iguais o dia todo. Sem Clube, só níveis grátis.
//
//   aventuraDeHoje(jogos)            -> { data, missoes: [{ jogo, nivelId, indice, nome, tipo }], feitas: [bool], completa, bauAberto }
//                                       jogos = [{ id, jogo }] (só os carregados)
//   registrarConclusao(jogoId, nivelId) -> { missao: índice | -1, completaAgora }
//   abrirBau()                       -> { figurinha } (marca o baú como aberto e deixa a flor de hoje especial)
//   registrarDiaJogado()             -> true se nasceu flor nova hoje
//   flores()                         -> [{ data, especial }]

import { store, hojeISO } from './store.js';
import { criarRng } from './rng.js';
import { clubeAtivo, nivelGratis } from './clube.js';
import { diasEntre, fracos, ultimaRodada, vezesJogado } from './aprendizado.js';
import { niveisDe } from '../jogos/registro.js';
import { figurinhaEspecial } from './figurinhas.js';

// Quem ensina em sequência (novidade) e quem diverte (brincadeira); a revisão pode vir de qualquer um.
const ENSINAM = new Set(['letras', 'numeros', 'tracar', 'idiomas', 'bichos', 'sentir', 'rotina']);
const CHANCE_FAVORITA = 0.5;

const aberto = (n) => nivelGratis(n.indice) || clubeAtivo();

/** há quantos dias o jogo foi jogado pela última vez nesta faixa (999 = nunca) */
function diasSemJogar(id, niveis, faixa, data) {
  return Math.min(999, ...niveis.map((n) => ultimaRodada(id, faixa, n.id)).filter(Boolean).map((r) => Math.max(0, diasEntre(r.d, data))));
}

/** quanto este nível já vencido merece voltar: tropeços primeiro, depois o que faz tempo que não aparece */
function valorDaRevisao(id, n, faixa, data) {
  const r = ultimaRodada(id, faixa, n.id);
  let v = Math.min(r ? Math.max(0, diasEntre(r.d, data)) : 10, 14) / 14;
  if ((r?.e ?? store.estrelas(id, faixa, n.id)) < 3) v += 2;
  if (id === 'letras' && n.letras) {
    const tipos = n.tipos || [];
    const dificeis = [...(tipos.includes('estourar') ? fracos('letras.reconhecer', faixa) : []),
      ...(tipos.some((t) => t === 'comeca' || t === 'quem') ? fracos('letras.inicial', faixa) : [])];
    if (dificeis.some((l) => n.letras.includes(l))) v += 3;
  }
  if (id === 'numeros') {
    const dentro = (hab) => fracos(hab, faixa).some((x) => Number(x) >= n.min && Number(x) <= n.max);
    if ((n.tipos?.includes('contar') && dentro('numeros.contar')) || (n.tipos?.includes('achar') && dentro('numeros.reconhecer'))) v += 3;
  }
  return v;
}

/**
 * As três missões: REVISÃO (algo já vencido, de preferência o que ainda escapa), NOVIDADE (o próximo nível
 * da trilha de um jogo que ensina) e BRINCADEIRA (às vezes a favorita, porque criança gosta de repetir; às
 * vezes outra, para variar). Repetir um nível traz perguntas novas: os desafios são sorteados a cada rodada.
 * Faltando revisão (primeiros dias) ou novidade (tudo vencido), entra a outra no lugar: sempre há três.
 * `manter`: missões já feitas hoje, que não mudam. `ontem`: ids a evitar, se houver escolha.
 */
function sortearMissoes(jogos, faixa, data, manter = [], ontem = []) {
  const rng = criarRng(`aventura:${data}:${faixa}`);
  const lista = jogos
    .map(({ id, jogo }) => {
      const todos = niveisDe(jogo, faixa);
      const niveis = todos.filter(aberto);
      const feito = (n) => !!n && store.estrelas(id, faixa, n.id) > 0;
      const livre = jogo.tipo === 'livre';
      return {
        id, livre, niveis,
        proximo: livre ? null : niveis.find((n) => !feito(n) && (n.indice === 0 || feito(todos[n.indice - 1]))) || null,
        feitos: livre ? [] : niveis.filter(feito),
        parado: diasSemJogar(id, niveis, faixa, data),
      };
    })
    .filter((j) => j.niveis.length);
  const usados = new Set(manter.map((m) => m.jogo));
  const missao = (tipo, j, n) => { usados.add(j.id); return { jogo: j.id, nivelId: n.id, indice: n.indice, nome: n.nome || '', tipo }; };
  /** embaralha para o empate ser sorteio; evita os jogos de ontem quando dá */
  const disponiveis = (filtro) => {
    const l = rng.embaralhar(lista.filter((j) => !usados.has(j.id) && filtro(j)));
    const outros = l.filter((j) => !ontem.includes(j.id));
    return outros.length ? outros : l;
  };

  function novidade() {
    const ensina = disponiveis((j) => j.proximo && ENSINAM.has(j.id));
    const j = (ensina.length ? ensina : disponiveis((x) => x.proximo)).sort((a, b) => b.parado - a.parado)[0];
    return j ? missao('novidade', j, j.proximo) : null;
  }
  function revisao() {
    const r = disponiveis((j) => j.feitos.length)
      .flatMap((j) => j.feitos.map((n) => ({ j, n, v: valorDaRevisao(j.id, n, faixa, data) + (ENSINAM.has(j.id) ? 0.5 : 0) + rng() * 0.3 })))
      .sort((a, b) => b.v - a.v)[0];
    return r ? missao('revisao', r.j, r.n) : null;
  }
  function brincadeira() {
    const serve = (j) => !usados.has(j.id) && !ENSINAM.has(j.id);
    const favorita = lista.filter((j) => serve(j) && vezesJogado(j.id) >= 3).sort((a, b) => vezesJogado(b.id) - vezesJogado(a.id))[0];
    if (favorita && rng.chance(CHANCE_FAVORITA)) {
      const vezes = (n) => ultimaRodada(favorita.id, faixa, n.id)?.v || 0;
      return missao('brincadeira', favorita, [...favorita.niveis].sort((a, b) => vezes(b) - vezes(a))[0]);
    }
    const j = disponiveis((x) => !ENSINAM.has(x.id))[0];
    return j ? missao('brincadeira', j, j.proximo || rng.escolher(j.niveis)) : null;
  }
  /** menos de três jogos disponíveis: repete jogo com outro nível */
  function qualquer(jaTem) {
    const tem = new Set(jaTem.map((m) => `${m.jogo}:${m.nivelId}`));
    const pares = lista.flatMap((j) => j.niveis.map((n) => ({ j, n }))).filter(({ j, n }) => !tem.has(`${j.id}:${n.id}`));
    if (!pares.length) return null;
    const { j, n } = rng.escolher(pares);
    return missao('brincadeira', j, n);
  }

  // a novidade escolhe primeiro (é ela que faz o caminho andar); na tela, a revisão vem antes, para aquecer
  const feitoHoje = (tipo) => manter.find((m) => m.tipo === tipo);
  const nova = feitoHoje('novidade') || novidade();
  const rever = feitoHoje('revisao') || revisao() || (manter.length < 3 ? novidade() : null);
  const brincar = feitoHoje('brincadeira') || brincadeira();
  const missoes = [rever, nova, brincar].filter(Boolean);
  for (const m of manter) if (!missoes.includes(m) && missoes.length) missoes[missoes.findIndex((x) => !manter.includes(x))] = m;
  while (missoes.length < 3) {
    const m = revisao() || brincadeira() || novidade() || qualquer(missoes);
    if (!m) break;
    missoes.push(m);
  }
  return missoes;
}

export function aventuraDeHoje(jogos) {
  const data = hojeISO();
  const faixa = store.faixa() ?? 0;
  const a = store.estado.aventura;
  const porId = new Map(jogos.map((j) => [j.id, j.jogo]));
  const mesmoDia = a.data === data && a.faixa === faixa && a.missoes?.length;
  // missão por fazer que não dá mais para jogar: o jogo sumiu ou o Clube acabou
  const valida = (m, i) => porId.has(m.jogo) && (a.feitas[i] || porId.get(m.jogo).tipo === 'livre' || nivelGratis(m.indice) || clubeAtivo());
  const validas = mesmoDia && a.missoes.every(valida);
  const repetidas = mesmoDia && new Set(a.missoes.map((m) => m.jogo)).size < a.missoes.length;
  const nenhumaFeita = mesmoDia && !a.feitas.some(Boolean);
  // recalcula se mudou o dia/faixa, se uma missão ficou impossível, ou se chegaram jogos novos e nada foi feito ainda
  if (!mesmoDia || !validas || (repetidas && nenhumaFeita && porId.size >= 3)) {
    const feitas = mesmoDia ? a.missoes.filter((m, i) => a.feitas[i]) : [];
    const ontem = !mesmoDia && a.missoes ? a.missoes.map((m) => m.jogo) : [];
    const missoes = sortearMissoes(jogos, faixa, data, feitas, ontem);
    store.mudar((e) => {
      e.aventura = { data, faixa, missoes, feitas: missoes.map((m) => feitas.includes(m)), bauAberto: mesmoDia ? !!a.bauAberto : false };
    }, 'aventura');
  }
  const r = store.estado.aventura;
  return { ...r, completa: r.missoes.length > 0 && r.feitas.every(Boolean) };
}

export function registrarConclusao(jogoId, nivelId, { livre = false } = {}) {
  const a = store.estado.aventura;
  // missões de outro dia ou de outra faixa (a idade mudou no meio do caminho) não contam
  if (a.data !== hojeISO() || (a.faixa ?? store.faixa() ?? 0) !== (store.faixa() ?? 0) || !a.missoes?.length) return { missao: -1, completaAgora: false };
  const i = a.missoes.findIndex((m, k) => !a.feitas[k] && m.jogo === jogoId && (livre || m.nivelId === nivelId));
  if (i < 0) return { missao: -1, completaAgora: false };
  store.mudar((e) => { e.aventura.feitas[i] = true; }, 'aventura');
  const completaAgora = store.estado.aventura.feitas.every(Boolean);
  return { missao: i, completaAgora };
}

export function bauDisponivel() {
  const a = store.estado.aventura;
  return a.data === hojeISO() && a.missoes?.length > 0 && a.feitas.every(Boolean) && !a.bauAberto;
}

export function abrirBau() {
  if (!bauDisponivel()) return null;
  store.mudar((e) => {
    e.aventura.bauAberto = true;
    const hoje = hojeISO();
    let f = e.jardim.find((x) => x.data === hoje);
    if (!f) { f = { data: hoje, especial: false }; e.jardim.push(f); }
    f.especial = true;
  }, 'bau');
  return { figurinha: figurinhaEspecial() };
}

export function registrarDiaJogado() {
  const hoje = hojeISO();
  if (store.estado.jardim.some((f) => f.data === hoje)) return false;
  store.mudar((e) => { e.jardim.push({ data: hoje, especial: false }); }, 'jardim');
  return true;
}

export function flores() { return [...store.estado.jardim].sort((a, b) => a.data.localeCompare(b.data)); }
