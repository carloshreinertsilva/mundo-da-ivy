// Jogo Idiomas — "Viagem do Leleco". O Leleco volta de cada viagem com palavras novas em inglês ou espanhol.
//   faixa 0 (3–4): ouvir e tocar (apoio em português nas primeiras vezes de cada palavra)
//   faixa 1 (5–6): o Leleco pede ("Touch the red ball!", "Find three cats!"), memória figura↔som
//   faixa 2 (7–8): ler e juntar (palavra↔figura, "I like ___", montar frases, mini-diálogos)
// Idioma: Área dos pais (config.idioma = 'en' | 'es' | 'ambos'; padrão 'en'; 'ambos' alterna por rodada).
// Depuração: ?debug&idioma=es força o idioma da rodada.
// Regras de ouro: errar não pune (balança, "quase", dica no 2º erro), alvos ≥ 72 px, sem cronômetro.
// Repetição espaçada: ctx.salvar('vistas', { en: { id: n }, es: {...} }) conta quantas vezes cada palavra
// foi acertada; as menos ouvidas dos níveis anteriores voltam nas rodadas seguintes.

import { niveisDaFaixa, palavrasAnteriores } from './niveis.js';
import { MECANICAS, compativel, SEM_ALVO } from './mecanicas.js';
import { PALAVRAS, LISTA, LELECO, palavraFalada } from './vocabulario.js';
import { FALAS_IDIOMAS as FI, apoioPt } from './falas.js';
import { seloIdioma } from './figuras.js';
import { ARTES, imagemPersonagem } from './personagens.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { el, aoTocar } from '../../core/ui.js';
import { criarGuia } from '../../core/guia.js';
import { store, hojeISO } from '../../core/store.js';

const PAUSA_ACERTO = 1000;  // ms entre o acerto e o próximo desafio
const PULAR_APOS = 200;     // um toque depois disso adianta
const PAUSA_ERRO = 450;     // depois de um erro, uma pausinha (martelar a tela não passa de fase)

const ICONE_SVG = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <path d="M25 15 Q25 9 32 9 Q39 9 39 15" fill="none" stroke="#3B2440" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="9" y="15" width="46" height="38" rx="8" fill="#4FB3E8" stroke="#3B2440" stroke-width="3"/>
  <rect x="9" y="29" width="46" height="6" fill="#fff" opacity=".85"/>
  <rect x="9" y="15" width="46" height="38" rx="8" fill="none" stroke="#3B2440" stroke-width="3"/>
  <circle cx="21" cy="44" r="6" fill="#F0508A" stroke="#3B2440" stroke-width="2"/>
  <path d="M42 39 l2.5 5 5.5 .7 -4 3.8 1 5.5 -5 -2.6 -5 2.6 1 -5.5 -4 -3.8 5.5 -.7z" fill="#FFC93C" stroke="#3B2440" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;

// ícone da ilha: a arte nova se existir; senão a malinha desenhada
async function iconeDaIlha() {
  if (typeof Image === 'undefined') return ICONE_SVG;
  const ok = await new Promise((resolve) => {
    const i = new Image();
    const t = setTimeout(() => resolve(false), 1500);
    i.onload = () => { clearTimeout(t); resolve(true); };
    i.onerror = () => { clearTimeout(t); resolve(false); };
    i.src = ARTES.ilha;
  });
  return ok ? ARTES.ilha : ICONE_SVG;
}
const ICONE = await iconeDaIlha();

/** idioma configurado pelos pais: 'en' | 'es' | 'ambos' */
export function idiomaConfigurado() {
  const v = store.estado.config?.idioma;
  return v === 'es' || v === 'ambos' ? v : 'en';
}

export default {
  falas: FI, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'idiomas',
  nome: 'Idiomas',
  cor: '#4FB3E8',
  icone: ICONE,
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const { palco, nivel, faixa, rng, som, fx } = ctx;
    const total = nivel.desafios || 5;
    const timers = new Set();
    let vivo = true;
    let feitos = 0;
    let errosTotais = 0;
    let adiantar = null;
    let repetirAtual = null;

    const depois = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (vivo) fn(); }, ms); timers.add(t); return t; };
    const aguardar = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, ms); timers.add(t); });

    // ---------------- idioma da rodada ----------------
    const params = new URLSearchParams(location.search);
    const forcado = ctx.debug ? params.get('idioma') : null;
    const cfg = ['en', 'es', 'ambos'].includes(forcado) ? forcado : idiomaConfigurado();
    let lang = cfg;
    if (cfg === 'ambos') {
      lang = ctx.ler('ultimoIdioma') === 'en' ? 'es' : 'en';
      ctx.salvar('ultimoIdioma', lang);
    }

    // ---------------- repetição espaçada ----------------
    const vistas = ctx.ler('vistas') || {};
    vistas[lang] ??= {};
    const vezes = (id) => vistas[lang][id] || 0;
    function contarVista(id) {
      vistas[lang][id] = vezes(id) + 1;
      ctx.salvar('vistas', vistas);
    }

    // ---------------- palco ----------------
    const leleco = criarGuia('leleco', { lado: 'baixo', classe: 'idi-leleco-guia' });
    leleco.aoTocar = () => { pararVoz(); repetirAtual?.(); };
    const botaoOuvir = el('button.idi-ouvir', { type: 'button', 'aria-label': FI.ouvirDeNovo },
      el('span.idi-ouvir-ico', { html: '<svg viewBox="0 0 48 48"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#fff" stroke="#3B2440" stroke-width="3" stroke-linejoin="round"/><path d="M33 17q5 7 0 14M38 12q9 12 0 24" fill="none" stroke="#3B2440" stroke-width="3.4" stroke-linecap="round"/></svg>' }));
    aoTocar(botaoOuvir, () => { pararVoz(); repetirAtual?.(); }, { som: 'toque', imediato: true });
    const cena = el('div.idi-cena',
      el('div.idi-leleco', leleco.el),
      el('div.idi-cena-lado', seloIdioma(lang), botaoOuvir));
    const area = el('div.idi-area');
    const raiz = el('div.idi-raiz', { dados: { lang, faixa: String(faixa), estado: 'abrindo' } }, cena, area);
    palco.append(raiz);

    const aoApertar = () => adiantar?.();
    palco.addEventListener('pointerdown', aoApertar);

    // ---------------- alvos (palavras da rodada) ----------------
    const anteriores = palavrasAnteriores(faixa, nivel.indice).filter((id) => PALAVRAS[id]);
    const doNivel = (nivel.palavras || []).filter((id) => PALAVRAS[id]);
    const conhecidas = [...new Set([...doNivel, ...anteriores])];

    function montarFila() {
      const qRev = Math.min(nivel.revisao || 0, anteriores.length);
      // as menos ouvidas primeiro (empate: sorteio)
      const rev = rng.embaralhar([...anteriores]).sort((a, b) => vezes(a) - vezes(b)).slice(0, qRev);
      const fila = [];
      const novas = doNivel.length ? doNivel : rev;
      let bloco = [];
      while (fila.length + rev.length < total + 4 && novas.length) {
        if (!bloco.length) bloco = rng.embaralhar([...novas]);
        const prox = bloco.shift();
        if (fila[fila.length - 1] !== prox || novas.length === 1) fila.push(prox);
      }
      // revisão espalhada: no meio e no fim (nunca no 1º desafio)
      rev.forEach((id, i) => fila.splice(Math.min(fila.length, 1 + Math.round(((i + 1) * total) / (rev.length + 1))), 0, id));
      return fila;
    }
    const fila = montarFila();

    function pegarAlvo(filtro = () => true, evitar = []) {
      const i = fila.findIndex((id) => filtro(PALAVRAS[id]) && !evitar.includes(id));
      if (i >= 0) return PALAVRAS[fila.splice(i, 1)[0]];
      const livre = (id) => filtro(PALAVRAS[id]) && !evitar.includes(id);
      let pool = doNivel.filter(livre);
      if (!pool.length) pool = anteriores.filter(livre);
      if (!pool.length) pool = LISTA.map((q) => q.id).filter(livre);
      return pool.length ? PALAVRAS[rng.escolher(pool)] : null;
    }

    /** n ids do mesmo tema que p (diferentes de p): primeiro os conhecidos, depois o resto do tema */
    function distratores(p, n, filtro = () => true) {
      const ok = (q) => q && q.id !== p.id && q.tema === p.tema && q.en !== p.en && q.es !== p.es && filtro(q);
      const conh = rng.embaralhar(conhecidas.map((id) => PALAVRAS[id]).filter(ok));
      const resto = rng.embaralhar(LISTA.filter((q) => ok(q) && !conh.includes(q)));
      // números: na faixa 0 não passa de 5
      const lim = (q) => !(faixa === 0 && q.tema === 'numeros' && q.valor > 5);
      return [...conh, ...resto].filter(lim).slice(0, n);
    }

    // ---------------- falas ----------------
    const falarLeleco = (texto, { lang: l = lang } = {}) => leleco.dizer(texto, { lang: l, sempre: true });
    let corte = 0; // muda a cada parar(): uma fala em duas partes não continua depois de um toque
    const pararVoz = () => { corte++; ctx.voz.parar(); };
    /** o Leleco diz a palavra; nas primeiras vezes (3–4 anos) com o apoio em português antes ("Maçã… apple!") */
    async function dizerPalavra(p, frase) {
      const c = corte;
      if (faixa === 0 && vezes(p.id) < 2) await falarLeleco(apoioPt(p), { lang: 'pt-BR' });
      if (!vivo || c !== corte) return;
      await falarLeleco(frase || palavraFalada(p, lang));
    }

    // ---------------- respostas (escolha entre opções) ----------------
    let estadoEscolha = null;

    /**
     * Registra uma escolha: itens [{ el, valor }], valor certo. Resolve depois do acerto (e da pausinha).
     *   aoAcertar(el): fala/anima o acerto (sem segurar); aoErrar(el, nErros): fala extra do erro;
     *   dica(): o que dizer no 2º erro além do "olha, é esse" (ex.: o Leleco repete a palavra);
     *   palavra: id para contar na repetição espaçada.
     */
    function escolha({ itens, certo, aoAcertar, aoErrar, palavra, semPonto = false }) {
      return new Promise((resolver) => {
        const est = { erros: 0, travado: false, pararDica: null, certoEl: null };
        estadoEscolha = est;
        for (const { el: e, valor } of itens) {
          e.classList.add('idi-alvo');
          e.dataset.valor = String(valor);
          if (String(valor) === String(certo)) { est.certoEl = e; if (ctx.debug) e.dataset.certa = 'sim'; }
          aoTocar(e, () => tocar(e), { som: null, imediato: true });
        }
        raiz.dataset.estado = 'jogando';
        async function tocar(e) {
          if (!vivo || est.travado || estadoEscolha !== est || e.classList.contains('errada') || e.classList.contains('certa')) return;
          if (String(e.dataset.valor) === String(certo)) {
            est.travado = true;
            raiz.dataset.estado = 'celebrando';
            est.pararDica?.();
            e.classList.add('certa');
            som.tocar('certo');
            fx.estrelas(e, { quantidade: 6 });
            ctx.guia.comemorar();
            pararVoz();
            if (palavra) { contarVista(palavra); ctx.anotar({ hab: `idiomas.${lang}`, item: palavra, certo: !est.erros }); }
            if (!semPonto) ponto();
            aoAcertar?.(e);
            await pausaAcerto();
            resolver();
          } else {
            est.erros++;
            errosTotais++;
            est.travado = true;
            e.classList.add('errada');
            fx.balancar(e);
            som.tocar('erro');
            pararVoz();
            if (est.erros >= 2 && est.certoEl) {
              est.pararDica?.();
              est.pararDica = fx.pulsar(est.certoEl);
              ctx.guia.dizer(FALAS.dica);
            } else {
              ctx.guia.dizer(umaDe(FALAS.quase, rng));
            }
            aoErrar?.(e, est.erros);
            await aguardar(PAUSA_ERRO);
            est.travado = false;
            // todas as erradas apagadas (só sobrou a certa): nada a fazer, a certa pulsa
          }
        }
      });
    }

    async function pausaAcerto(ms = PAUSA_ACERTO) {
      await new Promise((ok) => {
        const t0 = performance.now();
        if (!ctx.voz.ligada) adiantar = () => { if (performance.now() - t0 >= PULAR_APOS) ok(); };
        aguardar(ms).then(ok);
      });
      adiantar = null;
      await ctx.voz.terminar(); // a palavra vai até o fim antes do próximo desafio
    }

    function ponto() {
      feitos = Math.min(total, feitos + 1);
      ctx.progresso(feitos, total);
    }

    // ---------------- o que as mecânicas recebem ----------------
    const api = {
      ctx, nivel, faixa, rng, lang, raiz, area, total,
      vivo: () => vivo,
      restantes: () => total - feitos,
      depois, aguardar, escolha, parar: pararVoz, ponto, pausaAcerto, distratores, pegarAlvo,
      falarLeleco, dizerPalavra, vezes, contarVista,
      erro() { errosTotais++; },
      /** o que o toque no Leleco / no botão de ouvir repete */
      repetir(fn) { repetirAtual = fn; },
      /** instrução em pt-BR da Ivy (dita uma vez por mecânica na rodada; tocar na Ivy repete) */
      instrucao(texto) {
        ctx.guia.instrucao(texto);
        if (!ditas.has(texto)) { ditas.add(texto); return ctx.guia.dizer(texto); }
        return Promise.resolve();
      },
      /** mostra/esconde o botão de ouvir (a leitura de 7–8 anos começa sem ele) */
      mostrarOuvir(sim = true) { botaoOuvir.classList.toggle('escondido', !sim); },
      ajustar: () => ajustar(),
    };
    const ditas = new Set();

    // ---------------- leiaute ----------------
    function ajustar() {
      const r = raiz.getBoundingClientRect();
      if (!r.width) return;
      const deitado = r.width > r.height * 1.15;
      raiz.classList.toggle('deitado', deitado);
      // tamanho do Leleco: retrato ~ 15% da altura; deitado ~ 28% da largura
      const l = deitado ? Math.min(r.width * 0.16, r.height * 0.42, 150) : Math.min(r.height * 0.19, r.width * 0.4, 175);
      raiz.style.setProperty('--leleco', `${Math.max(64, Math.floor(l))}px`);
      cenaAtual?.ajustar?.();
    }
    let cenaAtual = null;
    const aoRedimensionar = () => ajustar();
    window.addEventListener('resize', aoRedimensionar);

    // ---------------- ciclo ----------------
    const tipos = nivel.tipos?.length ? nivel.tipos : ['ouvir'];
    let ordemTipos = [];
    function proximoTipo() {
      if (!ordemTipos.length) ordemTipos = rng.embaralhar([...tipos]);
      return ordemTipos.shift();
    }

    /** mecânica de reserva para uma palavra de revisão que não cabe nas do nível */
    function reserva(p) {
      if (faixa >= 2) return 'lerFigura';
      if (faixa === 1 && p.tema === 'cores') return 'pedirCor';
      if (faixa === 1 && p.tema === 'numeros') return 'pedirNumero';
      return 'ouvir';
    }

    async function trocar() {
      if (!area.childElementCount) return;
      area.classList.add('trocando');
      await aguardar(120);
      if (!vivo) return;
      cenaAtual?.destruir?.();
      cenaAtual = null;
      area.replaceChildren();
      area.classList.remove('trocando');
    }

    async function abertura() {
      raiz.dataset.estado = 'abrindo';
      const chegada = imagemPersonagem('lelecoMala', 'idi-chegada');
      cena.append(chegada);
      depois(1700, () => chegada.remove());
      const hoje = hojeISO();
      const primeiraHoje = ctx.ler('introDia') !== `${hoje}|${lang}`;
      // não segura o jogo: as falas entram na fila e o 1º desafio já monta (os alvos respondem)
      if (primeiraHoje) {
        ctx.salvar('introDia', `${hoje}|${lang}`);
        ctx.guia.dizer(lang === 'es' ? FI.chegouEs : FI.chegouEn);
      }
      falarLeleco(LELECO.ola[lang]);
      await aguardar(500);
    }

    async function rodar() {
      ajustar();
      await abertura();
      while (vivo && feitos < total) {
        await trocar();
        if (!vivo) return;
        let tipo = proximoTipo();
        // a próxima palavra da fila (ex.: uma de revisão) não serve para essa mecânica: usa uma que sirva
        const prox = PALAVRAS[fila[0]];
        if (prox && !SEM_ALVO.includes(tipo) && !compativel(tipo, prox, nivel)) {
          tipo = tipos.find((t) => !SEM_ALVO.includes(t) && compativel(t, prox, nivel)) || reserva(prox);
        }
        const mec = MECANICAS[tipo] || MECANICAS.ouvir;
        raiz.dataset.tipo = tipo;
        raiz.dataset.desafio = String(feitos + 1);
        try {
          await mec(api, (inst) => { cenaAtual = inst; ajustar(); });
        } catch (e) {
          console.error('[idiomas] mecânica', tipo, e);
          ponto(); // nunca trava a criança
        }
      }
      if (!vivo) return;
      raiz.dataset.estado = 'fim';
      const tchau = imagemPersonagem('lelecoMapa', 'idi-tchau');
      cena.append(tchau);
      await Promise.race([falarLeleco(LELECO.tchau[lang]), aguardar(ctx.voz.ligada ? 6000 : 2500)]);
      const estrelas = errosTotais <= 1 ? 3 : errosTotais <= 3 ? 2 : 1;
      depois(250, () => ctx.concluir({ estrelas, extra: { erros: errosTotais, idioma: lang } }));
    }

    ctx.progresso(0, total);
    requestAnimationFrame(() => vivo && ajustar());
    depois(30, () => { rodar().catch((e) => console.error('[idiomas]', e)); });

    return {
      destruir() {
        vivo = false;
        timers.forEach(clearTimeout);
        timers.clear();
        window.removeEventListener('resize', aoRedimensionar);
        palco.removeEventListener('pointerdown', aoApertar);
        cenaAtual?.destruir?.();
        leleco.destruir();
      },
    };
  },
};

