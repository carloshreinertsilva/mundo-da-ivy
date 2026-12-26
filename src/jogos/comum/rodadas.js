// Motor de rodadas para jogos de "pergunta falada + figuras para escolher" (Sentir, Meu dia).
//   const m = criarRodadas(ctx, { classe, desafios, cenas });   m.destruir()
//   desafio = { modo, fala, figura?, opcoes: [{ id, rotulo, corpo: () => Node, fala? }], resposta | respostas, final, erro?, nomear? }
//     nomear   depois da pergunta, a Ivy diz a `fala` de cada opção enquanto ela pula (quem não lê sabe o que é)
//   cenas[modo](d, { cena, opcoes, raiz, pronto, relogio, contar })   monta o que aparece em cima;
//     modos sem `opcoes` cuidam da brincadeira sozinhos e chamam pronto(fala) no fim.
// Regras da casa: errar não pune (a figura descansa); no 2º erro a certa pulsa; só avança depois da fala.
import { el, aoTocar } from '../../core/ui.js';
import { FALAS, umaDe } from '../../dados/falas.js';
import { criarRelogio } from '../memoria/util.js';

export function criarRodadas(ctx, { classe, desafios, cenas, fim }) {
  const { palco, guia, fx, som, rng } = ctx;
  const relogio = criarRelogio();
  let bloqueio = 0, vez = -1, erros = 0, errosAqui = 0, travado = true, atual = null;
  const cena = el(`div.jogo-cena.${classe}-cena`);
  const opcoes = el(`div.jogo-opcoes.${classe}-opcoes`);
  const raiz = el(`div.jogo-layout.${classe}`, cena, opcoes);
  palco.append(raiz);

  const serve = (d, id) => (d.respostas ? d.respostas.includes(id) : id === d.resposta);
  const falar = (texto, max = 9000) => relogio.falar(guia.dizer(texto), ctx.voz.ligada ? max : 1300);

  async function pronto(fala, { festa = true } = {}) {
    if (travado === 'fim') return;
    travado = 'fim';
    if (festa) { som.tocar('certo'); fx.confete(undefined, undefined, { quantidade: 36 }); guia.comemorar(); }
    ctx.progresso(vez + 1, desafios.length);
    ctx.voz.parar();
    if (fala) await falar(fala);
    await relogio.aguardar(ctx.voz.ligada ? 250 : 500);
    if (ctx.voz.ligada) await ctx.voz.terminar();
    if (!relogio.vivo) return;
    if (vez + 1 < desafios.length) { trocar(); return; }
    if (fim) await falar(typeof fim === 'function' ? fim(rng) : fim);
    if (ctx.voz.ligada) await ctx.voz.terminar();
    if (relogio.vivo) ctx.concluir({ estrelas: erros <= 1 ? 3 : erros <= 4 ? 2 : 1 });
  }

  function escolher(d, o, b) {
    if (travado || performance.now() < bloqueio) return;
    if (serve(d, o.id)) {
      travado = true;
      opcoes.querySelectorAll('.dica').forEach((x) => x.classList.remove('dica'));
      b.classList.add('certa');
      delete b.dataset.certa;
      fx.estrelas(b, { quantidade: 8 });
      d.aoAcertar?.(o, b);
      pronto(o.final || d.final);
      return;
    }
    erros++; errosAqui++;
    bloqueio = performance.now() + 550; // martelar a tela não passa de nível
    b.classList.add('errada');
    b.disabled = true;
    fx.balancar(b);
    som.tocar('erro');
    ctx.voz.parar();
    if (errosAqui >= 2) {
      opcoes.querySelectorAll('.opcao').forEach((x) => { if (x._serve) { x.classList.add('dica'); fx.pulsar(x); } });
      guia.dizer(umaDe(FALAS.dica, rng));
    } else guia.dizer(o.erro || umaDe(FALAS.quase, rng));
  }

  async function trocar() {
    raiz.classList.add('trocando');
    await relogio.aguardar(240);
    montar();
    raiz.classList.remove('trocando');
  }

  async function montar() {
    vez++;
    errosAqui = 0;
    const d = desafios[vez];
    atual = d;
    cena.replaceChildren();
    opcoes.replaceChildren();
    cena.dataset.modo = d.modo;
    opcoes.classList.toggle('vazia', !d.opcoes);
    travado = false;
    cenas[d.modo]?.(d, { cena, opcoes, raiz, pronto, relogio, falar, contarErro: () => { erros++; }, ativo: () => relogio.vivo && atual === d && travado !== 'fim' });
    const bs = (d.opcoes || []).map((o, i) => {
      const b = el('button.opcao', { type: 'button', classe: `${classe}-opcao`, 'aria-label': o.rotulo }, o.corpo());
      b._serve = serve(d, o.id);
      if (ctx.debug && b._serve) b.dataset.certa = 'sim';
      aoTocar(b, () => escolher(d, o, b), { som: null });
      opcoes.append(b);
      fx.entrar(b, 120 + i * 80);
      return b;
    });
    opcoes.dataset.n = String(bs.length);
    guia.instrucao(d.fala);
    await falar(d.fala, 14000);
    if (!d.nomear) return;
    for (let i = 0; i < bs.length; i++) {
      if (!relogio.vivo || atual !== d || travado || errosAqui) return;
      fx.pular(bs[i]);
      await falar(d.opcoes[i].fala, 5000);
    }
  }

  ctx.progresso(0, desafios.length);
  relogio.depois(30, montar);
  return { relogio, destruir() { relogio.limpar(); } };
}
