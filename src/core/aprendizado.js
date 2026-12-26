// Aprendizado: o que a criança acerta de primeira, o que ainda troca e o que já praticou.
// Tudo fica só no aparelho (store.estado.aprendizado). Serve para a aventura do dia escolher a revisão
// e para o resumo "Esta semana" da Área dos pais. Nada disso aparece para a criança.
//
//   anotarRespostas(faixa, [{ hab, item?, certo, troca? }])   1 por desafio: acertou na PRIMEIRA tentativa?
//   anotarRodada(jogoId, faixa, nivelId, estrelas)            o resultado mais recente do nível
//   somarTempo(estado, segundos)                              chamado pelo cronômetro (descanso.js)
//   fracos(hab, faixa) -> [itens]                             ex.: ['B', 'D'] (mais difíceis primeiro)
//   ultimaRodada(jogoId, faixa, nivelId) -> { e, d, v } | null
//   vezesJogado(jogoId) -> rodadas desse jogo nos dias guardados (a brincadeira favorita)
//   resumoSemana(faixa) -> { dias, minutos, rodadas, vaiBem, treinando, praticou, junto }
//
// Formato salvo:
//   habs[faixa][hab][item | '_'] = { h: '1101' (mais novo no fim), d: 'AAAA-MM-DD', t: { D: 2 } }
//   niveis[faixa]['jogo:nivel']  = { e: estrelas, d, v: vezes }
//   dias['AAAA-MM-DD']           = { s: segundos, r: rodadas, j: { jogo: rodadas } }

import { store, hojeISO } from './store.js';
import { HABILIDADES, PRATICAS, escolherJunto } from '../dados/habilidades.js';

const GUARDAR_DIAS = 60;
const HISTORICO_ITEM = 8;
const HISTORICO_GERAL = 12;
const MINIMO = 5; // menos respostas do que isso não dizem nada sobre a criança

const contar = (h, v) => [...h].filter((x) => x === v).length;
export function diasEntre(a, b) {
  const n = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
  return Math.round(n(b) - n(a));
}

function diaDeHoje(e) {
  const dias = e.aprendizado.dias, hoje = hojeISO();
  if (!dias[hoje]) {
    dias[hoje] = { s: 0, r: 0, j: {} };
    Object.keys(dias).sort().slice(0, -GUARDAR_DIAS).forEach((d) => delete dias[d]);
  }
  return dias[hoje];
}

export function somarTempo(e, segundos) { diaDeHoje(e).s += segundos; }

export function anotarRespostas(faixa, notas) {
  const validas = notas.filter((n) => HABILIDADES[n.hab]);
  if (!validas.length) return;
  store.mudar((e) => {
    const habs = (e.aprendizado.habs[faixa] ??= {});
    for (const { hab, item, certo, troca } of validas) {
      const itens = (habs[hab] ??= {});
      const guardar = (chave, max) => {
        const x = (itens[chave] ??= { h: '', d: '' });
        x.h = (x.h + (certo ? '1' : '0')).slice(-max);
        x.d = hojeISO();
        return x;
      };
      guardar('_', HISTORICO_GERAL);
      if (item === undefined || item === null) continue;
      const x = guardar(String(item), HISTORICO_ITEM);
      if (!certo && troca !== undefined && troca !== null) {
        x.t ??= {};
        x.t[troca] = (x.t[troca] || 0) + 1;
      }
    }
  }, 'aprendizado');
}

export function anotarRodada(jogoId, faixa, nivelId, estrelas) {
  store.mudar((e) => {
    const niveis = (e.aprendizado.niveis[faixa] ??= {}), chave = `${jogoId}:${nivelId}`;
    niveis[chave] = { e: estrelas, d: hojeISO(), v: (niveis[chave]?.v || 0) + 1 };
    const dia = diaDeHoje(e);
    dia.r++;
    dia.j[jogoId] = (dia.j[jogoId] || 0) + 1;
  }, 'aprendizado');
}

export function ultimaRodada(jogoId, faixa, nivelId) {
  return store.estado.aprendizado.niveis[faixa]?.[`${jogoId}:${nivelId}`] || null;
}

export function vezesJogado(jogoId) {
  return Object.values(store.estado.aprendizado.dias).reduce((s, d) => s + (d.j[jogoId] || 0), 0);
}

/** precisa de treino: errou 2 ou mais das últimas 4 e ainda não acertou as 2 mais recentes */
const ehFraco = (h) => contar(h.slice(-4), '0') >= 2 && !h.endsWith('11');

export function fracos(hab, faixa) {
  const itens = store.estado.aprendizado.habs[faixa]?.[hab] || {};
  return Object.entries(itens)
    .filter(([k, x]) => k !== '_' && ehFraco(x.h))
    .sort((a, b) => contar(b[1].h.slice(-4), '0') - contar(a[1].h.slice(-4), '0'))
    .map(([k]) => k);
}

// ---------------- resumo para os pais ----------------

/** a troca mais comum de um item, se aconteceu pelo menos 2 vezes */
function trocaComum(x) {
  const [k, n] = Object.entries(x.t || {}).sort((a, b) => b[1] - a[1])[0] || [];
  return n >= 2 ? k : null;
}

export function resumoSemana(faixa) {
  const hoje = hojeISO();
  const naSemana = (iso) => { const n = iso ? diasEntre(iso, hoje) : 99; return n >= 0 && n < 7; };
  const a = store.estado.aprendizado;

  let dias = 0, segundos = 0, rodadas = 0;
  const jogos = {};
  for (const [iso, d] of Object.entries(a.dias)) {
    if (!naSemana(iso)) continue;
    if (d.r > 0) dias++;
    segundos += d.s; rodadas += d.r;
    for (const [j, n] of Object.entries(d.j)) jogos[j] = (jogos[j] || 0) + n;
  }

  const vaiBem = [], treinando = [];
  for (const [id, hab] of Object.entries(HABILIDADES)) {
    const itens = a.habs[faixa]?.[id];
    const geral = itens?._;
    if (!geral || !naSemana(geral.d)) continue;
    // itens difíceis contam mesmo quando o conjunto vai bem ("conhece as letras, mas troca B por D")
    const dificeis = hab.item
      ? fracos(id, faixa).filter((k) => naSemana(itens[k].d)).slice(0, 2)
      : [];
    for (const k of dificeis) treinando.push({ hab: id, item: k, texto: hab.item(k, trocaComum(itens[k])), peso: 2 });
    if (geral.h.length < MINIMO) continue;
    const certas = contar(geral.h, '1'), total = geral.h.length, taxa = certas / total;
    const dominados = Object.keys(itens).filter((k) => k !== '_' && itens[k].h.endsWith('1') && !ehFraco(itens[k].h));
    if (taxa >= 0.75) vaiBem.push({ hab: id, texto: hab.bem(dominados), certas, total, taxa });
    else if (taxa < 0.6 && !dificeis.length) treinando.push({ hab: id, texto: hab.treino, certas, total, peso: 1 });
  }
  vaiBem.sort((x, y) => y.taxa - x.taxa || y.total - x.total);
  treinando.sort((x, y) => y.peso - x.peso);

  const praticou = Object.entries(jogos).sort((x, y) => y[1] - x[1]).map(([j]) => PRATICAS[j]).filter(Boolean).slice(0, 3);
  const topo = treinando.slice(0, 3);
  return {
    dias, minutos: Math.round(segundos / 60), rodadas, vaiBem: vaiBem.slice(0, 3), treinando: topo, praticou,
    junto: escolherJunto({ faixa, treinando: topo, jogos: Object.keys(jogos), data: hoje }),
  };
}
