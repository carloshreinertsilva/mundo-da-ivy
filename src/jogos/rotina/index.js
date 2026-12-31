// Meu dia: escovar os dentes, lavar as mãos, guardar, vestir, pôr em ordem e dormir; no fim, um convite para fazer de verdade.
import { niveisDaFaixa } from './niveis.js';
import { FALAS_ROTINA as F, ORDENS, VESTIR, NAO_VESTE, CAIXAS, CONVITES } from './dados.js';
import { BOCA, MAOS, PONTOS } from './desenhos.js';
import { ROSTO, CORPO } from '../sentir/dados.js';
import { criarRodadas } from '../comum/rodadas.js';
import { el, aoTocar } from '../../core/ui.js';
import { imagemArte, rotuloArte } from '../../core/recursos.js';

const ivy = (s) => el('div.rot-ivy', el('img', { src: CORPO(s), alt: '', draggable: 'false' }));

export default {
  falas: [F, CONVITES],
  id: 'rotina', nome: 'Meu dia', cor: '#66C7C0', tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,
  niveis: niveisDaFaixa,

  criar(ctx) {
    const { nivel, rng, fx, som, guia } = ctx;
    const certa = (e, sim = true) => { if (!ctx.debug) return; if (sim) e.dataset.certa = 'sim'; else delete e.dataset.certa; };

    const desafios = nivel.passos.flatMap((p) => {
      if (p.t === 'vestir') {
        return rng.amostra(VESTIR, p.q).map((v) => {
          const boa = rng.escolher(v.certas);
          const op = [boa, ...rng.amostra(NAO_VESTE, p.n - 1)].map((x) => ({ id: x, rotulo: rotuloArte(x), corpo: () => imagemArte(x) }));
          return { modo: 'vestir', v, fala: v.fala, opcoes: rng.embaralhar(op), resposta: boa, final: v.final };
        });
      }
      if (p.t === 'ordem') return rng.amostra(ORDENS, p.q).map((x) => ({ modo: 'ordem', passos: p.n < 3 ? x.passos.slice(rng.int(0, 1)).slice(0, p.n) : x.passos, fala: F.primeiro }));
      if (p.t === 'guardar') return [{ modo: 'guardar', ...p, fala: p.caixas > 1 ? F.onde : F.guardar }];
      if (p.t === 'esfregar') return [{ modo: 'esfregar', ...p, fala: F[p.oque] }];
      return [{ modo: 'dormir', ...p, fala: F.dormir }];
    });

    const cenas = {
      vestir(d, { cena }) { cena.append(el('div.rot-linha', ivy('calma'), el('div.rot-quadro', imagemArte(d.v.arte)))); d.aoAcertar = (o) => { const i = ivy('feliz'); i.append(el('span.rot-ganhou', imagemArte(o.id))); cena.querySelector('.rot-ivy').replaceWith(i); fx.pular(i); }; },

      // passar a escova (ou o sabonete): cada sujeirinha pede algumas esfregadas; tocar também vale
      esfregar(d, { cena, pronto, ativo }) {
        const dentes = d.oque === 'dentes';
        const alvo = el('div.rot-esfregar', { classe: d.oque, html: dentes ? BOCA : MAOS });
        const area = el('div.rot-area', dentes ? el('img.rot-rosto', { src: ROSTO('feliz'), alt: '' }) : null, alvo);
        cena.append(area);
        const ferramenta = el('div.rot-ferramenta', imagemArte(dentes ? 'escova-de-dentes' : 'sabonete'));
        area.append(ferramenta);
        const sujos = rng.amostra(PONTOS[d.oque], d.n).map(([x, y]) => {
          const s = el('span.rot-sujo', { estilo: { left: `${x}%`, top: `${y}%`, rotate: `${rng.int(0, 180)}deg` } });
          alvo.append(s);
          certa(s);
          return { s, vida: 3 };
        });
        let faltam = sujos.length, passando = false, ultimoSom = 0;
        const passar = (ev, forca = 1) => {
          if (!ativo()) return;
          const a = area.getBoundingClientRect();
          ferramenta.style.transform = `translate(${ev.clientX - a.left}px, ${ev.clientY - a.top}px)`;
          const raio = Math.max(44, alvo.clientWidth * 0.1);
          for (const x of sujos) {
            if (x.vida <= 0) continue;
            const r = x.s.getBoundingClientRect();
            if (Math.hypot(r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY) > raio) continue;
            x.vida -= forca;
            x.s.style.opacity = String(Math.max(0, x.vida / 3));
            const agora = performance.now();
            if (agora - ultimoSom > 130) { som.tocar('pincel'); ultimoSom = agora; }
            if (x.vida > 0) continue;
            certa(x.s, false);
            x.s.classList.add('limpo');
            fx.estrelas(x.s, { quantidade: 4 });
            som.tocar('pop');
            if (--faltam === 0) { alvo.classList.add('brilha'); area.classList.remove('usando'); pronto(dentes ? F.dentesFim : F.maosFim); }
          }
        };
        let px = 0, py = 0;
        area.addEventListener('pointerdown', (ev) => { passando = true; px = ev.clientX; py = ev.clientY; area.setPointerCapture?.(ev.pointerId); area.classList.add('usando'); passar(ev, 1.5); });
        // conta como esfregada a cada pedacinho andado, não a cada evento (aparelho rápido não limpa mais depressa)
        area.addEventListener('pointermove', (ev) => { if (!passando) return; const andou = Math.hypot(ev.clientX - px, ev.clientY - py); if (andou < 12) return; px = ev.clientX; py = ev.clientY; passar(ev); });
        const solta = () => { passando = false; };
        area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
      },

      // uma caixa: tocar já guarda. Várias caixas: a coisa aparece e a criança escolhe a caixa
      guardar(d, { cena, opcoes, pronto, ativo, relogio, contarErro }) {
        opcoes.classList.remove('vazia');
        const ids = rng.amostra(Object.keys(CAIXAS), Math.max(1, d.caixas));
        if (d.caixas === 1) ids[0] = 'brinquedos';
        const caixas = ids.map((id) => { const c = el('button.rot-caixa', { type: 'button', 'aria-label': id, estilo: { '--cor': CAIXAS[id].cor } }, imagemArte(CAIXAS[id].arte)); c._id = id; opcoes.append(c); return c; });
        const coisas = [];
        ids.forEach((id) => rng.embaralhar(CAIXAS[id].coisas).forEach((c, i) => coisas.push({ id, c, i })));
        const lista = rng.embaralhar(coisas.sort((a, b) => a.i - b.i).slice(0, d.n));
        const chao = el('div.rot-chao', { dados: { n: String(lista.length) } });
        cena.append(chao);
        let feitos = 0, errosAqui = 0;
        const guardar = (x, caixa) => {
          x.foi = true;
          certa(x.el, false);
          const a = x.el.getBoundingClientRect(), b = caixa.getBoundingClientRect();
          x.el.style.setProperty('--dx', `${b.left + b.width / 2 - a.left - a.width / 2}px`);
          x.el.style.setProperty('--dy', `${b.top + b.height / 2 - a.top - a.height / 2}px`);
          x.el.classList.add('guardou');
          som.tocar('pop');
          relogio.depois(380, () => { fx.pular(caixa); fx.estrelas(caixa, { quantidade: 5 }); });
          if (++feitos === lista.length) relogio.depois(520, () => pronto(F.guardarFim));
        };
        lista.forEach((x) => {
          x.el = el('button.rot-coisa', { type: 'button', 'aria-label': rotuloArte(x.c), estilo: { rotate: `${rng.int(-14, 14)}deg` } }, imagemArte(x.c));
          chao.append(x.el);
        });
        if (d.caixas === 1) {
          lista.forEach((x) => { certa(x.el); aoTocar(x.el, () => { if (ativo() && !x.foi) guardar(x, caixas[0]); }, { som: null, intervalo: 60 }); });
          return;
        }
        let vez = 0;
        const mostrar = () => {
          const x = lista[vez];
          lista.forEach((y) => y.el.classList.toggle('agora', y === x));
          caixas.forEach((c) => { c.classList.remove('dica', 'fx-pulsar'); certa(c, !!x && c._id === x.id); });
          errosAqui = 0;
        };
        caixas.forEach((c) => aoTocar(c, () => {
          const x = lista[vez];
          if (!ativo() || !x) return;
          if (c._id === x.id) { guardar(x, c); vez++; mostrar(); return; }
          contarErro();
          errosAqui++;
          fx.balancar(c);
          som.tocar('erro');
          if (!ctx.voz.falando) guia.dizer(F.ondeIsso);
          if (errosAqui >= 2) { const boa = caixas.find((k) => k._id === x.id); boa.classList.add('dica'); fx.pulsar(boa); }
        }, { som: null, intervalo: 200 }));
        mostrar();
      },

      // toca nos cartões na ordem; o certo sobe para a fila e a Ivy diz o que é
      ordem(d, { cena, opcoes, pronto, ativo, relogio, falar, contarErro }) {
        opcoes.classList.remove('vazia');
        const vagas = d.passos.map((_, i) => el('div.rot-vaga', String(i + 1)));
        cena.append(el('div.rot-fila', vagas));
        let passo = 0, errosAqui = 0, ocupado = false;
        const cartoes = rng.embaralhar(d.passos.map(([arte, fala], i) => ({ arte, fala, i })));
        const marcar = () => cartoes.forEach((c) => certa(c.b, !ocupado && c.i === passo));
        cartoes.forEach((c, k) => {
          c.b = el('button.opcao.rot-cartao', { type: 'button', 'aria-label': c.fala }, imagemArte(c.arte));
          opcoes.append(c.b);
          fx.entrar(c.b, 120 + k * 80);
          aoTocar(c.b, async () => {
            if (!ativo() || ocupado || c.b.classList.contains('usado')) return;
            ctx.voz.parar();
            if (c.i !== passo) {
              contarErro();
              fx.balancar(c.b);
              som.tocar('erro');
              if (++errosAqui >= 2) fx.pulsar(cartoes.find((x) => x.i === passo).b);
              guia.dizer(c.fala);
              return;
            }
            ocupado = true;
            errosAqui = 0;
            c.b.classList.add('usado');
            vagas[passo].replaceChildren(imagemArte(c.arte));
            vagas[passo].classList.add('cheia');
            som.tocar('certo');
            fx.estrelas(vagas[passo], { quantidade: 5 });
            passo++;
            marcar();
            await falar(c.fala);
            if (!ativo()) return;
            if (passo === d.passos.length) { pronto(F.ordemFim); return; }
            ocupado = false;
            marcar();
            guia.instrucao(F.depois);
            guia.dizer(F.depois);
          }, { som: null });
        });
        marcar();
        // antes de escolher, a Ivy diz o que é cada cartão
        relogio.depois(600, async () => {
          await ctx.voz.terminar();
          for (const c of cartoes) { if (!ativo() || passo || errosAqui) return; fx.pular(c.b); await falar(c.fala, 5000); }
        });
      },

      dormir(d, { cena, pronto, ativo, relogio }) {
        const quarto = el('div.rot-quarto', el('div.rot-janela', imagemArte('lua')), ivy('calma'));
        cena.append(quarto);
        let acesas = d.n;
        const LUGARES = [[14, 34], [84, 58], [16, 66], [84, 30], [30, 12], [66, 12], [48, 8]];
        LUGARES.slice(0, d.n).forEach(([x, y], i) => {
          const l = el('button.rot-luz', { type: 'button', 'aria-label': 'luz', estilo: { left: `${x}%`, top: `${y}%` } }, imagemArte(i % 2 ? 'estrela' : 'lampada'));
          certa(l);
          quarto.append(l);
          aoTocar(l, () => {
            if (!ativo() || l.classList.contains('apagada')) return;
            l.classList.add('apagada');
            certa(l, false);
            acesas--;
            som.nota(72 - (d.n - acesas) * 2, 0.6);
            quarto.style.setProperty('--escuro', String(0.62 * (1 - acesas / d.n)));
            if (acesas) return;
            const dorme = ivy('sono');
            quarto.querySelector('.rot-ivy').replaceWith(dorme);
            som.tocar('bocejo');
            relogio.depois(500, () => pronto(F.dormirFim, { festa: false }));
          }, { som: null });
        });
      },
    };
    return criarRodadas(ctx, { classe: 'rot', desafios, cenas, fim: CONVITES[nivel.convite] });
  },
};
