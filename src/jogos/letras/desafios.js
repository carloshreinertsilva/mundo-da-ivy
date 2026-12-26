// Geradores de desafios do jogo Letras. Cada gerador devolve um objeto com `tipo`, `fala` (instrução),
// `final` (o que a Ivy diz ao completar) e os dados da cena. A renderização fica em index.js.

import {
  ALFABETO, VOGAIS, FIGURAS, nomeLetra, capitalizar, inicial, confunde,
  figuraServeDeDistrator, letraServeDeDistrator, palavrasPor, posicoesLacuna,
} from './letras.js';
import { FALAS_LETRAS as FL } from './falas.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { rotuloArte } from '../../core/recursos.js';
import { gruposDe, foraDaRima } from './rimas.js';

const COMUNS = ALFABETO.filter((l) => !'HKWXY'.includes(l));

/** sorteia um item diferente do último usado nesta chave (evita repetir a mesma pergunta) */
function sortearNovo(rng, est, chave, lista) {
  const ultimos = est.ultimos[chave] || [];
  const guardar = Math.min(ultimos.length, Math.max(0, lista.length - 1), 3);
  const recentes = ultimos.slice(-guardar);
  const livres = lista.filter((x) => !recentes.includes(x));
  // letras em que a criança ainda tropeça aparecem mais (só entre as deste nível)
  const foco = chave === 'letra' || chave === 'estourar' ? livres.filter((x) => est.foco?.includes(x)) : [];
  const x = foco.length && rng.chance(0.4) ? rng.escolher(foco) : rng.escolher(livres.length ? livres : lista);
  est.ultimos[chave] = [...ultimos, x].slice(-6);
  return x;
}

const letrasComFigura = (letras) => letras.filter((l) => FIGURAS[l]?.length);

/** "Bê de bola!" (e o aviso do H mudo) */
function letraDePalavra(l, palavra) {
  const base = `${capitalizar(nomeLetra(l))} ${FL.de} ${palavra}!`;
  return l === 'H' ? `${base} ${FL.hMudo}` : base;
}

/** letras distratoras para a resposta `l`: diferentes, não confundíveis; prefere o conjunto do nível */
function distratoresLetra(rng, l, n, conjunto, aceita = () => true) {
  const ok = (x) => x !== l && !confunde(x, l) && aceita(x);
  const preferidas = rng.embaralhar(conjunto.filter(ok));
  const reserva = rng.embaralhar(COMUNS.filter((x) => ok(x) && !preferidas.includes(x)));
  return [...preferidas, ...reserva].slice(0, n);
}

/** distratores para o modo vogal: outras vogais que não soam parecido */
function distratoresVogal(rng, l, n) {
  const v = rng.embaralhar(VOGAIS.filter((x) => x !== l && !confunde(x, l)));
  if (v.length >= n) return v.slice(0, n);
  return [...v, ...distratoresLetra(rng, l, n - v.length, [], (x) => !VOGAIS.includes(x))];
}

const GERADORES = {
  // ---- balões: estoura a letra ----
  estourar(nv, rng, est) {
    // letrasBalao: letras só de reconhecimento (sem figura), ex.: K, W, Y na faixa 1
    const letras = nv.letrasBalao || nv.letras || COMUNS;
    est.nEstourar = (est.nEstourar || 0) + 1;
    // com só 2 letras (A e O), às vezes o desafio é estourar as duas: quebra o A, O, A, O...
    if (letras.length === 2 && est.nEstourar >= 3 && !est.ultimoAmbos && rng.chance(0.6)) {
      est.ultimoAmbos = true;
      const pool = (nv.pool || letras).filter((x) => !letras.some((y) => confunde(x, y)));
      const nomes = letras.map((x) => nomeLetra(x));
      const fala = `${FL.estouraDuas} ${nomes[0]} ${FL.e} ${nomes[1]}!`;
      return {
        modo: 'estourar',
        alvos: [...letras],
        qualquer: true,          // qualquer uma das letras serve
        repetir: nv.estouros + 1,
        distratores: pool.length >= 2 ? pool : distratoresLetra(rng, '', 5, [], (x) => !letras.some((y) => confunde(x, y))),
        caixa: nv.caixa,
        figura: null,
        fala,
        falaCurta: fala,
        chave: letras.join(''),
        final: `${umaDe(FALAS.acertos, rng)} ${capitalizar(nomes[0])} ${FL.e} ${nomes[1]}!`,
      };
    }
    est.ultimoAmbos = false;
    const l = sortearNovo(rng, est, 'estourar', letras);
    const pool = (nv.poolBalao || nv.pool || letras).filter((x) => x !== l && !confunde(x, l));
    const distratores = pool.length >= 2 ? pool : distratoresLetra(rng, l, 5, letras);
    const fig = nv.letrasBalao ? null : FIGURAS[l]?.[0] || null;
    let fala = `${FL.estoura} ${nomeLetra(l)}!`;
    if (nv.caixa === 'ambas') fala += ` ${FL.estouraAmbas}`;
    if (nv.caixa === 'minuscula') fala = `${FL.estoura} ${nomeLetra(l)} ${FL.estouraPequena}!`;
    const primeira = !est.jaEstourou;
    est.jaEstourou = true;
    return {
      modo: 'estourar',
      alvos: [l],              // sequência de letras a estourar (aqui: a mesma, `estouros` vezes)
      repetir: nv.estouros,
      distratores,
      caixa: nv.caixa,
      figura: fig,
      fala: primeira && nv.caixa === 'maiuscula' ? `${fala} ${FL.estouraPrimeira}` : fala,
      falaCurta: fala,
      chave: l,
      final: fig ? letraDePalavra(l, fig.palavra) : `${capitalizar(nomeLetra(l))}!`,
    };
  },

  // ---- balões: estoura as letras de uma palavra, na ordem ----
  soletrar(nv, rng, est) {
    const lista = palavrasPor({ tamanhos: nv.tamanhos || [3, 4], acento: nv.acento });
    const p = sortearNovo(rng, est, 'palavra', lista);
    const letras = [...p.palavra.toUpperCase()];
    const distratores = distratoresLetra(rng, '', 5, COMUNS,
      (x) => !letras.some((y) => confunde(x, semAcentoLetra(y)) || x === semAcentoLetra(y)));
    return {
      modo: 'estourar',
      alvos: letras,
      repetir: 1,
      distratores,
      caixa: 'maiuscula',
      figura: { arte: p.arte, palavra: p.palavra },
      palavra: p.palavra,
      fala: `${FL.soletra} ${p.palavra}, ${FL.naOrdem}`,
      chave: p.palavra,
      falaCurta: `${FL.soletra} ${p.palavra}, ${FL.naOrdem}`,
      final: `${umaDe(FALAS.acertos, rng)} ${capitalizar(p.palavra)}!`,
    };
  },

  // ---- figura → letra ----
  comeca(nv, rng, est) {
    const letras = letrasComFigura(nv.letras || COMUNS);
    const l = sortearNovo(rng, est, 'letra', letras);
    const fig = sortearNovo(rng, est, 'fig' + l, FIGURAS[l]);
    const outras = distratoresLetra(rng, l, nv.opcoes - 1, letras, (x) => letraServeDeDistrator(x, fig));
    return {
      modo: 'comeca',
      resposta: l,
      opcoes: rng.embaralhar([l, ...outras]),
      caixa: nv.caixa,
      figura: fig,
      fala: `${FL.comeca} ${fig.palavra}?`,
      chave: l,
      final: letraDePalavra(l, fig.palavra),
    };
  },

  // ---- letra → figura ----
  quem(nv, rng, est) {
    const letras = letrasComFigura(nv.letras || COMUNS);
    const l = sortearNovo(rng, est, 'letra', letras);
    const certa = sortearNovo(rng, est, 'fig' + l, FIGURAS[l]);
    // distratores: figuras de letras diferentes entre si, que não confundem com o alvo
    const candidatas = (lista) => rng.embaralhar(lista.filter((x) => x !== l && FIGURAS[x]))
      .map((x) => rng.escolher(FIGURAS[x].filter((fg) => figuraServeDeDistrator(fg, l))))
      .filter(Boolean);
    const usadas = new Set();
    const outras = [];
    for (const fg of [...candidatas(letras), ...candidatas(COMUNS)]) {
      const ini = inicial(fg.palavra);
      if (usadas.has(ini) || !letraServeDeDistrator(ini, certa)) continue;
      usadas.add(ini);
      outras.push(fg);
      if (outras.length >= nv.opcoes - 1) break;
    }
    return {
      modo: 'quem',
      resposta: certa.arte,
      letra: l,
      opcoes: rng.embaralhar([certa, ...outras]),
      caixa: nv.caixa,
      figura: certa,
      fala: `${FL.quemComeca} ${nomeLetra(l)}?`,
      chave: l,
      final: letraDePalavra(l, certa.palavra),
    };
  },

  // ---- maiúscula ↔ minúscula ----
  par(nv, rng) {
    const n = Math.min(nv.n || 3, 5);
    let letras = rng.amostra(nv.letras || COMUNS, Math.min(n, (nv.letras || COMUNS).length));
    let baixo = rng.embaralhar(letras);
    for (let i = 0; i < 6 && baixo.every((x, k) => x === letras[k]); i++) baixo = rng.embaralhar(letras);
    return {
      modo: 'par',
      cima: letras,
      baixo,
      fala: FL.par,
      chave: [...letras].sort().join(''),
      final: umaDe(FL.parFim, rng),
    };
  },

  // ---- letra que falta ----
  falta(nv, rng, est) {
    const lista = palavrasPor({ tamanhos: nv.tamanhos || [3, 5], acento: nv.acento ?? false });
    const ok = (p) => {
      const pos = posicoesLacuna(p.palavra);
      if (nv.posicao === 'inicial') return pos.includes(0);
      if (nv.posicao === 'vogal') return pos.some((i) => i > 0 && VOGAIS.includes(p.palavra[i].toUpperCase()));
      return pos.length > 0;
    };
    const p = sortearNovo(rng, est, 'palavra', lista.filter(ok));
    const pos = posicoesLacuna(p.palavra);
    let i;
    if (nv.posicao === 'inicial') i = 0;
    else if (nv.posicao === 'vogal') i = rng.escolher(pos.filter((k) => k > 0 && VOGAIS.includes(p.palavra[k].toUpperCase())));
    else i = rng.escolher(pos);
    const letras = [...p.palavra.toUpperCase()];
    const l = letras[i];
    const outras = VOGAIS.includes(l)
      ? distratoresVogal(rng, l, nv.opcoes - 1)
      : distratoresLetra(rng, l, nv.opcoes - 1, [], (x) => !VOGAIS.includes(x));
    return {
      modo: 'falta',
      resposta: l,
      opcoes: rng.embaralhar([l, ...outras]),
      caixa: 'maiuscula',
      letras,
      lacuna: i,
      figura: { arte: p.arte, palavra: p.palavra },
      fala: `${capitalizar(p.palavra)}. ${FL.falta}`,
      chave: p.palavra,
      final: `${capitalizar(p.palavra)}! ${FL.faltava} ${nomeLetra(l)}.`,
    };
  },

  // ---- monta a palavra (toque nas letras na ordem) ----
  montar(nv, rng, est) {
    const lista = palavrasPor({ tamanhos: nv.tamanhos || [3, 4], acento: nv.acento ?? false });
    const p = sortearNovo(rng, est, 'palavra', lista);
    const letras = [...p.palavra.toUpperCase()];
    const prontas = nv.primeira ? 1 : 0;
    const extras = distratoresLetra(rng, '', nv.extras || 0, [], (x) => !letras.some((y) => confunde(x, semAcentoLetra(y)) || x === semAcentoLetra(y)));
    const alvo = letras.slice(prontas);
    // "já em ordem": lendo da esquerda para a direita (pulando as letras a mais) sai a palavra
    const emOrdem = (bl) => { let i = 0; for (const x of bl) if (x === alvo[i]) i++; return i >= alvo.length; };
    let blocos = rng.embaralhar([...alvo, ...extras]);
    // não deixa os blocos já na ordem certa (reembaralha; se insistir, gira a fileira)
    for (let k = 0; k < 40 && emOrdem(blocos); k++) blocos = rng.embaralhar(blocos);
    for (let k = 1; k < blocos.length && emOrdem(blocos); k++) blocos = [...blocos.slice(1), blocos[0]];
    const primeira = !est.jaMontou;
    est.jaMontou = true;
    const fala = `${FL.monta} ${p.palavra}!`;
    return {
      modo: 'montar',
      letras,
      prontas,
      blocos,
      figura: { arte: p.arte, palavra: p.palavra },
      fala: primeira ? `${fala} ${FL.montaPrimeira}` : fala,
      chave: p.palavra,
      final: `${umaDe(FALAS.acertos, rng)} ${capitalizar(p.palavra)}!`,
    };
  },

  // ---- ordem do alfabeto ----
  ordem(nv, rng, est) {
    const modo = nv.modo === 'misto' ? rng.escolher(['depois', 'antes']) : (nv.modo || 'depois');
    // depois: [i-2, i-1, i, ?]  antes: [?, i, i+1, i+2]
    const indices = modo === 'depois' ? ALFABETO.map((_, k) => k).slice(1, 25) : ALFABETO.map((_, k) => k).slice(1, 24);
    const i = sortearNovo(rng, est, 'ordem' + modo, indices);
    const ref = ALFABETO[i];
    let seq, resposta;
    if (modo === 'depois') {
      seq = [ALFABETO[i - 2], ALFABETO[i - 1], ref].filter(Boolean);
      resposta = ALFABETO[i + 1];
      seq.push(null);
    } else {
      resposta = ALFABETO[i - 1];
      seq = [null, ref, ALFABETO[i + 1], ALFABETO[i + 2]];
    }
    // distratores: vizinhos no alfabeto (é aí que mora a dúvida)
    const ir = ALFABETO.indexOf(resposta);
    const viz = [ir + 1, ir - 1, ir + 2, ir - 2, ir + 3].map((k) => ALFABETO[k])
      .filter((x) => x && x !== resposta && !seq.includes(x));
    const outras = rng.embaralhar(viz.slice(0, 3)).slice(0, nv.opcoes - 1);
    // perto do começo/fim do alfabeto faltam vizinhas: completa com outras letras fora da sequência
    if (outras.length < nv.opcoes - 1) {
      const resto = rng.embaralhar(ALFABETO.filter((x) => x !== resposta && !seq.includes(x) && !outras.includes(x)));
      outras.push(...resto.slice(0, nv.opcoes - 1 - outras.length));
    }
    return {
      modo: 'ordem',
      sentido: modo,
      seq,
      resposta,
      opcoes: rng.embaralhar([resposta, ...outras]),
      caixa: 'maiuscula',
      fala: `${modo === 'depois' ? FL.depois : FL.antes} ${nomeLetra(ref)}?`,
      chave: resposta,
      final: `${capitalizar(nomeLetra(resposta))}, ${modo === 'depois' ? FL.depoisDo : FL.antesDo} ${nomeLetra(ref)}!`,
    };
  },

  // ---- o que rima com gato? ----
  rima(nv, rng, est) {
    const grupos = gruposDe(nv.faceis);
    const fim = sortearNovo(rng, est, 'rima', grupos.map((g) => g.fim));
    const g = grupos.find((x) => x.fim === fim);
    const [base, certa] = rng.amostra(g.palavras, 2);
    const nome = (x) => capitalizar(rotuloArte(x));
    return {
      modo: 'rima', fim, base,
      resposta: certa,
      opcoes: rng.embaralhar([certa, ...foraDaRima(rng, grupos, g, nv.opcoes - 1)]),
      fala: `${FL.rima} ${rotuloArte(base)}?`,
      chave: fim,
      final: `${nome(base)}! ${nome(certa)}! ${FL.rimou}`,
    };
  },

  // ---- três rimam e uma não: qual é a diferente? ----
  intruso(nv, rng, est) {
    const grupos = gruposDe(nv.faceis);
    const n = nv.opcoes - 1;
    const fim = sortearNovo(rng, est, 'rima', grupos.filter((g) => g.palavras.length >= n).map((g) => g.fim));
    const g = grupos.find((x) => x.fim === fim);
    const [fora] = foraDaRima(rng, grupos, g, 1);
    return {
      modo: 'rima', fim, base: null,
      resposta: fora,
      opcoes: rng.embaralhar([fora, ...rng.amostra(g.palavras, n)]),
      fala: FL.intruso,
      chave: fim,
      final: `${capitalizar(rotuloArte(fora))}! ${FL.naoRima}`,
    };
  },
};

function semAcentoLetra(l) { return l.normalize('NFD').replace(/[̀-ͯ]/g, '').replace('Ç', 'C'); }

export function gerarDesafio(tipo, nivel, rng, estado) {
  const g = GERADORES[tipo] || GERADORES.comeca;
  let d = g(nivel, rng, estado);
  // nunca o mesmo alvo (letra, palavra, conjunto) em dois desafios seguidos
  for (let k = 0; k < 8 && d.chave != null && d.chave === estado.ultimaChave; k++) d = g(nivel, rng, estado);
  estado.ultimaChave = d.chave;
  return { tipo, ...d };
}

export const TIPOS = Object.keys(GERADORES);
