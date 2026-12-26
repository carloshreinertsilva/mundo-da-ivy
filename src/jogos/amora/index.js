// Amora — o cantinho de CUIDAR DA AMORA (jogo 'livre'): comer, banho, escovar e enfeitar, brincar,
// passear e dormir. Três coraçõezinhos (barriguinha, limpeza, alegria) ENCHEM quando a criança cuida.
//
// Retenção saudável (PLANO §3): cada dia os corações começam "esperando por você" — nunca há Amora
// triste, doente ou com fome sofrida, nem contagem regressiva, nem punição por ausência. Ao voltar num
// novo dia ela faz festa. Com os três corações cheios: festa e ctx.concluir({ estrelas: 3 }) uma vez.
// Depois disso a criança pode continuar brincando à vontade.

import { el, aoTocar } from '../../core/ui.js';
import { hojeISO } from '../../core/store.js';
import { FALAS_AMORA } from './falas.js';
import { ICONES, svgCoracao } from './desenhos.js';
import { criarAmora } from './boneca.js';
import { criarEscopo, sortear, comVars } from './utilitarios.js';
import { cenaComer } from './comer.js';
import { cenaBanho } from './banho.js';
import { cenaArrumar } from './arrumar.js';
import { cenaBrincar } from './brincar.js';
import { cenaPassear } from './passear.js';
import { cenaDormir } from './dormir.js';

const CORACOES = [
  { id: 'barriguinha', cor: '#FF9F45', icone: 'comer', cena: 'comer' },
  { id: 'limpeza', cor: '#8FD8E8', icone: 'banho', cena: 'banho' },
  { id: 'alegria', cor: '#F0508A', icone: 'brincar', cena: 'brincar' },
];
const CENAS = {
  comer: { criar: cenaComer, cor: '#FF9F45', rotulo: 'Comer' },
  banho: { criar: cenaBanho, cor: '#8FD8E8', rotulo: 'Banho' },
  arrumar: { criar: cenaArrumar, cor: '#F0508A', rotulo: 'Escovar e enfeitar' },
  brincar: { criar: cenaBrincar, cor: '#9CD66B', rotulo: 'Brincar' },
  passear: { criar: cenaPassear, cor: '#FFC93C', rotulo: 'Passear' },
  dormir: { criar: cenaDormir, cor: '#3D6FD9', rotulo: 'Dormir' },
};

export default {
  falas: FALAS_AMORA, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'amora',
  nome: 'Amora',
  cor: '#A77BCB',
  icone: 'assets/chars/amora_rosto.webp',
  tipo: 'livre',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis() {
    return [{ id: 'cuidar', nome: 'Cuidar da Amora' }];
  },

  criar(ctx) {
    const { palco, som, guia, fx } = ctx;
    const raizEscopo = criarEscopo();
    let cenaEscopo = null;
    let cenaAtual = null;

    // ---------------- estado do dia (sem punição por ausência) ----------------
    const hoje = hojeISO();
    const salvo = ctx.ler('dia');
    const primeiraVez = !salvo;
    const novoDia = !!salvo && salvo.data !== hoje;
    const dia = (!salvo || novoDia)
      ? { data: hoje, coracoes: { barriguinha: 0, limpeza: 0, alegria: 0 }, concluido: false, carinhos: 0 }
      : { carinhos: 0, ...salvo, coracoes: { barriguinha: 0, limpeza: 0, alegria: 0, ...salvo.coracoes } };
    const salvarDia = () => ctx.salvar('dia', dia);
    salvarDia();
    let concluidoNestaVisita = false;

    let visual = { laco: 'lilas', ...(ctx.ler('visual') || {}) };
    const salvarVisual = (v) => { visual = { ...v }; ctx.salvar('visual', visual); };

    const raiz = el('div.amo-raiz', { dados: { humor: novoDia ? 'festa' : 'feliz', novoDia: novoDia ? 'sim' : 'nao' } });
    palco.append(raiz);

    // ---------------- medidor (3 coraçõezinhos) ----------------
    const medidores = new Set();
    function criarMedidor() {
      const m = el('div.amo-medidor', { 'aria-label': 'Corações da Amora' });
      for (const c of CORACOES) {
        const item = comVars(el('div.amo-coracao', { dados: { coracao: c.id } }), { '--cor': c.cor });
        item.innerHTML = svgCoracao(c.cor) + `<span class="amo-coracao-icone">${ICONES[c.icone]}</span>`;
        m.append(item);
      }
      medidores.add(m);
      atualizarMedidor(m, false);
      return m;
    }
    function atualizarMedidor(m, animado = true) {
      for (const c of CORACOES) {
        const item = m.querySelector(`[data-coracao="${c.id}"]`);
        if (!item) continue;
        const v = dia.coracoes[c.id] || 0;
        const nivel = item.querySelector('.amo-coracao-nivel');
        const onda = item.querySelector('.amo-coracao-onda');
        const y = v >= 1 ? 0 : 92 - 84 * v;
        // propriedades geométricas do SVG via CSS (permitem transição suave)
        nivel.style.y = `${y}px`;
        onda.style.transform = `translateY(${y - 7}px)`;
        onda.style.opacity = v > 0 && v < 1 ? '1' : '0';
        item.classList.toggle('cheio', v >= 1);
        item.classList.toggle('esperando', v <= 0);
        item.dataset.valor = v.toFixed(2);
        nivel.style.transition = onda.style.transition = animado ? '' : 'none';
      }
    }
    function atualizarTudo() {
      for (const m of medidores) if (m.isConnected) atualizarMedidor(m); else medidores.delete(m);
      const total = CORACOES.reduce((s, c) => s + (dia.coracoes[c.id] || 0), 0);
      ctx.progresso(Math.round(total * 10), 30);
    }

    /** enche um coração (qtd de 0 a 1). Fala quando completa. */
    function encher(nome, qtd = 0.34) {
      if (!(nome in dia.coracoes)) return;
      const antes = dia.coracoes[nome];
      dia.coracoes[nome] = Math.min(1, Math.round((antes + qtd) * 100) / 100);
      salvarDia();
      atualizarTudo();
      for (const m of medidores) {
        const item = m.querySelector(`[data-coracao="${nome}"]`);
        if (!item || !item.isConnected) continue;
        item.classList.remove('enchendo'); void item.offsetWidth; item.classList.add('enchendo');
        if (dia.coracoes[nome] > antes) fx.estrelas(item, { quantidade: dia.coracoes[nome] >= 1 && antes < 1 ? 7 : 3 });
      }
      if (dia.coracoes[nome] > antes) som.tocar(dia.coracoes[nome] >= 1 ? 'estrela' : 'brilho');
      if (antes < 1 && dia.coracoes[nome] >= 1) {
        raizEscopo.depois(500, () => falar(FALAS_AMORA.coracaoCheio[nome]));
      }
    }
    const todosCheios = () => CORACOES.every((c) => dia.coracoes[c.id] >= 1);

    // ---------------- fala da Ivy ----------------
    function falar(texto, { interromper = false } = {}) {
      if (!texto) return Promise.resolve();
      if (interromper) ctx.voz.parar();
      return guia.dizer(texto);
    }
    let pedido = 0;
    /** espera o que a Ivy está dizendo terminar; se outra coisa for pedida nesse meio-tempo, vale a última */
    async function falarDepois(texto) {
      const meu = ++pedido;
      await ctx.voz.terminar();
      if (raizEscopo.vivo !== false && raiz.isConnected && meu === pedido) await falar(texto);
    }
    function instrucao(texto) {
      guia.instrucao(texto);
      if (ctx.voz.ligada) return falarDepois(texto);
      return falar(texto, { interromper: true });
    }

    // ---------------- festa final (uma vez por visita/dia) ----------------
    let festejando = false;
    async function verificarFesta(amora) {
      if (festejando || concluidoNestaVisita || dia.concluido || !todosCheios()) return false;
      festejando = true;
      dia.concluido = true;
      concluidoNestaVisita = true;
      salvarDia();
      raiz.dataset.festa = 'sim';
      if (!ctx.voz.ligada) ctx.voz.parar(); // com voz, a festa entra na fila: não corta a fala do último cuidado
      som.tocar('vitoria');
      const r = (amora?.el || raiz).getBoundingClientRect();
      fx.confete(r.left + r.width / 2, r.top + r.height / 3);
      guia.comemorar();
      falar(FALAS_AMORA.festa);
      if (amora) { await amora.festa(); amora.latir('Au au!'); }
      await raizEscopo.aguardar(1600);
      ctx.concluir({ estrelas: 3, extra: { cuidados: { ...dia.coracoes } } });
      return true;
    }

    // ---------------- moldura comum (topo com corações, palco da cena, barra de ferramentas) ----------------
    function moldura({ cena = 'casinha', voltar = true, corFundo = '' } = {}) {
      const topo = el('div.amo-topo');
      if (voltar) {
        const b = el('button.amo-botao.amo-voltar', { type: 'button', 'aria-label': 'Casinha da Amora', html: ICONES.casinha, dados: { acao: 'casinha' } });
        aoTocar(b, () => irPara('casinha'), { som: 'toque' });
        topo.append(b);
      }
      topo.append(criarMedidor());
      const stage = el('div.amo-palco', { dados: { cena } });
      if (corFundo) stage.style.setProperty('--fundo', corFundo);
      const barra = el('div.amo-barra');
      const tela = el('div.amo-tela', { dados: { cena } }, topo, stage, barra);
      return { tela, topo, stage, barra };
    }

    /** observa o tamanho do palco da cena e chama fn(W, H) */
    function aoMedir(escopo, alvo, fn) {
      let ultimo = '';
      const medir = () => {
        const r = alvo.getBoundingClientRect();
        const chave = `${Math.round(r.width)}x${Math.round(r.height)}`;
        if (chave === ultimo || r.width < 10) return;
        ultimo = chave;
        fn(r.width, r.height);
      };
      const ro = new ResizeObserver(medir);
      ro.observe(alvo);
      escopo.aoLimpar(() => ro.disconnect());
      requestAnimationFrame(medir);
      return medir;
    }

    // ---------------- atalhos de teste ----------------
    const atalhos = {};
    const marcar = (elemento, nome) => { if (ctx.debug && elemento) elemento.dataset.acao = nome; return elemento; };
    if (ctx.debug) {
      palco.__amora = {
        encher: (nome, qtd = 1) => encher(nome, qtd),
        encherTudo: () => CORACOES.forEach((c) => encher(c.id, 1)),
        cena: (nome) => irPara(nome),
        estado: () => ({ ...dia, coracoes: { ...dia.coracoes }, visual: { ...visual }, cena: cenaAtual, novoDia, primeiraVez, humor: raiz.dataset.humor, triste: false }),
        atalho: (nome, ...args) => atalhos[nome]?.(...args),
        atalhos: () => Object.keys(atalhos),
      };
    }

    const api = {
      ctx, som, guia, fx, raiz,
      get escopo() { return cenaEscopo; },
      get visual() { return visual; },
      salvarVisual,
      criarAmora: (escopo, opcoes = {}) => criarAmora(escopo, { som, visual, ...opcoes }),
      encher, todosCheios, verificarFesta,
      get coracoes() { return dia.coracoes; },
      falar, instrucao, moldura, aoMedir, marcar,
      voltar: () => irPara('casinha'),
      ir: (nome) => irPara(nome),
      atalho(nome, fn) { atalhos[nome] = fn; },
      ler: ctx.ler, salvar: ctx.salvar,
      faixa: ctx.faixa,
      debug: ctx.debug,
    };

    // ---------------- troca de cenas ----------------
    function irPara(nome) {
      if (festejando) return;
      ctx.voz.parar();
      cenaEscopo?.limpar();
      for (const k of Object.keys(atalhos)) delete atalhos[k];
      cenaEscopo = raizEscopo.filho();
      cenaAtual = nome;
      raiz.replaceChildren();
      raiz.dataset.cena = nome;
      if (nome === 'casinha') casinha(cenaEscopo);
      else CENAS[nome].criar(api, cenaEscopo);
      atualizarTudo();
    }

    // ---------------- a casinha da Amora (início) ----------------
    let chegou = false;
    function casinha(escopo) {
      const { tela, stage, barra } = moldura({ cena: 'casinha', voltar: false });
      tela.classList.add('amo-casinha');
      stage.append(el('div.amo-quarto',
        el('div.amo-parede'), el('div.amo-janela', el('div.amo-janela-sol')), el('div.amo-quadro', { html: ICONES.passear }),
        el('div.amo-chao'), el('div.amo-tapete')));
      const amora = api.criarAmora(escopo);
      amora.el.classList.add('amo-na-casinha');
      marcar(amora.el, 'amora');
      stage.append(amora.el);
      aoMedir(escopo, stage, (W, H) => {
        amora.tamanho(Math.min(H * 0.76, (W * 0.62) / 0.805));
      });

      // carinho: tocar na Amora
      aoTocar(amora.el, () => {
        som.tocar('pop');
        if (amora.ocupada) { amora.coracoes(1); return; }
        amora.carinho();
        if (dia.carinhos < 4) { dia.carinhos++; encher('alegria', 0.05); }
        if (Math.random() < 0.6) amora.latir(sortear(FALAS_AMORA.auAu));
        if (Math.random() < 0.4) falar(sortear(FALAS_AMORA.carinho));
      }, { som: null, imediato: true });

      // botões das atividades
      barra.classList.add('amo-menu');
      for (const [id, c] of Object.entries(CENAS)) {
        const b = comVars(el('button.amo-botao.amo-atividade', { type: 'button', 'aria-label': c.rotulo, html: ICONES[id], dados: { cena: id } }), { '--cor': c.cor });
        marcar(b, `cena-${id}`);
        aoTocar(b, () => irPara(id), { som: 'toque' });
        barra.append(b);
      }
      raiz.append(tela);
      fx.entrar(amora.el, 80);
      barra.querySelectorAll('.amo-atividade').forEach((b, i) => fx.entrar(b, 160 + i * 60));

      // a Amora "pede" uma coisa com um balãozinho de ícone (sem culpa: é só um convite)
      function pedir() {
        if (!escopo.vivo) return;
        const falta = CORACOES.filter((c) => dia.coracoes[c.id] < 1).sort((a, b) => dia.coracoes[a.id] - dia.coracoes[b.id])[0];
        const cena = falta ? falta.cena : sortear(['brincar', 'passear', 'arrumar']);
        const b = amora.dizer(ICONES[cena], { ms: 0, classe: 'icone pedido' });
        b.dataset.cena = cena;
        marcar(b, 'pedido');
        aoTocar(b, () => irPara(cena), { som: 'toque', imediato: true });
      }

      const recepcao = async () => {
        if (!chegou) {
          chegou = true;
          if (novoDia) {
            await escopo.aguardar(450);
            raiz.dataset.humor = 'festa';
            amora.festa();
            amora.dizer(FALAS_AMORA.saudadeAmora, { ms: 2600 });
            ctx.voz.falar(FALAS_AMORA.saudadeAmora, { quem: 'amora' });
            await escopo.aguardar(2400);
            await falar(FALAS_AMORA.novoDia);
          } else if (primeiraVez) {
            await escopo.aguardar(400);
            amora.latir('Au au!');
            amora.pulinho({ vezes: 2 });
            await falar(FALAS_AMORA.primeiraVez);
          } else {
            await escopo.aguardar(300);
            amora.latir('Au au!');
            amora.abanar(1200);
            await falar(FALAS_AMORA.voltouHoje);
          }
          guia.instrucao(FALAS_AMORA.casinha);
          await falar(FALAS_AMORA.casinha);
        } else {
          guia.instrucao(FALAS_AMORA.casinha);
          await escopo.aguardar(250);
          amora.abanar(900);
        }
        if (await verificarFesta(amora)) return;
        if (dia.concluido && todosCheios()) raiz.dataset.livre = 'sim';
        escopo.depois(700, pedir);
      };
      recepcao();
    }

    irPara('casinha');

    return {
      destruir() {
        raizEscopo.limpar();
        if (palco.__amora) delete palco.__amora;
      },
    };
  },
};
