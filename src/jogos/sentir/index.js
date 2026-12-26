// Sentir: reconhecer sentimentos no rosto da Ivy, ligar ao que aconteceu, descobrir o que ajuda e fazer junto.
// "E você, como está hoje?" aceita qualquer resposta e não é guardado em lugar nenhum.
import { niveisDaFaixa } from './niveis.js';
import { ROSTO, CORPO, SENTIMENTOS, CONFUNDE, HISTORIAS, AJUDAS, MALUCAS, HOJE, FALAS_SENTIR as F } from './dados.js';
import { criarRodadas } from '../comum/rodadas.js';
import { umaDe } from '../../dados/falas.js';
import { el, aoTocar, botao } from '../../core/ui.js';
import { imagemArte } from '../../core/recursos.js';

const rosto = (s) => el('span.sen-rosto', { estilo: { '--fundo': SENTIMENTOS[s].cor } }, el('img', { src: ROSTO(s), alt: '', draggable: 'false' }));
const corpo = (s) => el('div.sen-ivy', { estilo: { '--fundo': SENTIMENTOS[s]?.cor || '#FFE9B8' } }, el('img', { src: CORPO(s), alt: '', draggable: 'false' }));
const figura = (nome) => (nome.startsWith('rosto:') ? rosto(nome.slice(6)) : imagemArte(nome));

export default {
  falas: F,
  id: 'sentir', nome: 'Sentir', cor: '#F9A03F', tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,
  niveis: niveisDaFaixa,

  criar(ctx) {
    const { nivel, rng, fx, som } = ctx;
    const usados = { cara: [], historia: [], ajuda: [], careta: [] };
    /** sorteia sem repetir; esgotada a lista, recomeça */
    const novo = (tipo, lista) => {
      let livres = lista.filter((x) => !usados[tipo].includes(x));
      if (!livres.length) { usados[tipo] = []; livres = lista; }
      const x = rng.escolher(livres);
      usados[tipo].push(x);
      return x;
    };
    const caras = (certa) => {
      const outros = rng.embaralhar(nivel.sentimentos.filter((s) => s !== certa));
      const claros = outros.filter((s) => !CONFUNDE[certa].includes(s));
      const lista = claros.slice(0, nivel.opcoes - 1);
      // poucos sentimentos no nível: completa com os bem diferentes de fora dele
      for (const s of rng.embaralhar(Object.keys(SENTIMENTOS))) if (lista.length < nivel.opcoes - 1 && s !== certa && !lista.includes(s) && !CONFUNDE[certa].includes(s)) lista.push(s);
      return rng.embaralhar([certa, ...lista]);
    };
    const opcaoCara = (s) => ({ id: s, rotulo: `cara de ${SENTIMENTOS[s].cara}`, corpo: () => rosto(s) });

    const criarDesafio = {
      cara() {
        const s = novo('cara', nivel.sentimentos);
        return { modo: 'cara', s, fala: `${F.qual} ${SENTIMENTOS[s].cara}?`, opcoes: caras(s).map(opcaoCara), resposta: s, final: `Isso! Cara de ${SENTIMENTOS[s].cara}!` };
      },
      historia() {
        const h = novo('historia', HISTORIAS.filter((x) => nivel.sentimentos.includes(x.s)));
        return { modo: 'historia', h, s: h.s, fala: `${h.fala} ${F.como}`, opcoes: caras(h.s).map(opcaoCara), resposta: h.s, final: `Isso! ${SENTIMENTOS[h.s].fiquei}` };
      },
      ajuda() {
        const s = novo('ajuda', nivel.sentimentos.filter((x) => AJUDAS[x]));
        const a = AJUDAS[s];
        const op = [a.certa, ...rng.amostra(MALUCAS, Math.min(3, nivel.opcoes) - 1)].map(([arte, fala]) => ({ id: arte, rotulo: fala, fala, corpo: () => figura(arte) }));
        return { modo: 'ajuda', s, fala: a.fala, opcoes: rng.embaralhar(op), resposta: a.certa[0], final: a.final, nomear: true };
      },
      careta() {
        const s = novo('careta', nivel.sentimentos);
        return { modo: 'careta', s, fala: `${F.careta} ${SENTIMENTOS[s].cara}, igual a mim!` };
      },
      respirar: () => ({ modo: 'respirar', fala: F.respirar }),
      hoje() {
        const ids = rng.embaralhar([...new Set(['feliz', 'triste', 'brava', 'sono', ...nivel.sentimentos])].slice(0, 6));
        return { modo: 'hoje', fala: F.hoje, opcoes: ids.map((s) => ({ ...opcaoCara(s), final: HOJE[s] })), respostas: ids };
      },
    };
    const desafios = nivel.tipos.map((t) => criarDesafio[t]());
    // as imagens vêm antes da hora: a cara certa não pode demorar a aparecer
    new Set(desafios.flatMap((d) => [d.s, ...(d.opcoes || []).map((o) => o.id)]).filter((s) => SENTIMENTOS[s])).forEach((s) => { new Image().src = ROSTO(s); });

    const trocarIvy = (cena, s) => { const c = corpo(s); cena.querySelector('.sen-ivy')?.replaceWith(c); fx.pular(c); };
    const cenas = {
      cara(d, { cena }) { cena.append(corpo('normal')); d.aoAcertar = () => trocarIvy(cena, d.s); },
      historia(d, { cena }) {
        cena.append(el('div.sen-linha', corpo('normal'), el('div.sen-aconteceu', imagemArte(d.h.arte))));
        d.aoAcertar = () => trocarIvy(cena, d.s);
      },
      ajuda(d, { cena }) { cena.append(corpo(d.s)); d.aoAcertar = () => trocarIvy(cena, d.s === 'sono' ? 'sono' : 'calma'); },
      hoje(d, { cena }) { cena.append(corpo('feliz')); d.aoAcertar = (o) => trocarIvy(cena, o.id === 'triste' || o.id === 'medo' || o.id === 'brava' ? 'calma' : 'feliz'); },
      careta(d, { cena, opcoes, pronto }) {
        cena.append(corpo(d.s));
        const b = botao({ icone: 'ok', texto: 'Fiz!', classe: 'grande sen-fiz', rotulo: 'fiz', aoTocar: () => pronto(umaDe(F.caretaFim, rng)) });
        if (ctx.debug) b.dataset.certa = 'sim';
        opcoes.classList.remove('vazia');
        opcoes.append(b);
      },
      // três respirações: o balão enche e esvazia no ritmo da fala
      respirar(d, { cena, pronto, relogio, falar, ativo }) {
        const balao = el('button.sen-balao', { type: 'button', 'aria-label': 'balão' }, imagemArte('balao'));
        cena.append(el('div.sen-linha', corpo('calma'), balao));
        if (ctx.debug) balao.dataset.certa = 'sim';
        let comecou = false;
        aoTocar(balao, async () => {
          if (comecou) return;
          comecou = true;
          delete balao.dataset.certa;
          ctx.voz.parar();
          for (let i = 0; i < 3; i++) {
            for (const [cheio, fala] of [[true, F.puxa], [false, F.solta]]) {
              if (!ativo()) return;
              balao.classList.toggle('cheio', cheio);
              await Promise.all([falar(fala, 5000), relogio.aguardar(cheio ? 3200 : 3800)]);
            }
          }
          if (ativo()) { som.tocar('brilho'); pronto(F.respirarFim); }
        });
      },
    };
    return criarRodadas(ctx, { classe: 'sen', desafios, cenas, fim: F.fim });
  },
};
