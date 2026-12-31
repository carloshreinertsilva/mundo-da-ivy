// Cineminha: passa o desenho animado e, no fim, oferece "Brincar com o B" ou "Ver de novo".
// Tocar no desenho pausa e continua. O iPhone só deixa tocar vídeo com som a partir de um toque de verdade,
// por isso o desenho espera a criança apertar o play (e o play vale ao soltar o dedo: { imediato: false }).
// Com mais de um desenho, a tela abre numa estante de capas grandes; tocar numa capa abre aquele desenho.
// A estante lembra o que já foi visto (estrelinha na capa), chama para o próximo ainda não visto e volta para
// a capa de onde a criança saiu. No fim do desenho: brincar, ver de novo ou o próximo desenho (nunca começa sozinho).
// Nem todo desenho vem dentro do app (dados/filmoteca.js): os que faltam têm uma nuvem na capa. Abrir um deles já
// começa a baixar, com a Ivy contando o que acontece; quando chega, a criança aperta o play. Fica guardado no aparelho.
// data-estado na tela: 'estante' | 'abrindo' | 'baixando' | 'parado' (não deu para baixar) | 'capa' | 'tocando' | 'pausado' | 'fim'

import { el, aoTocar, botao } from '../core/ui.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { store } from '../core/store.js';
import { fx } from '../core/fx.js';
import { icone } from '../core/icones.js';
import { voz } from '../core/voz.js';
import { pacotes } from '../core/pacotes.js';
import { abrirPortao } from '../core/portao.js';
import { DESENHOS, miniatura } from '../dados/desenhos.js';
import { fase, daParaVer, baixar, abrir, proximo as proximoDesenho, procurarNovos } from '../dados/filmoteca.js';
import { FALAS_CINEMINHA as FALAS } from '../dados/falas-cineminha.js';

const MOTIVO_MUSICA = 'cineminha';
const MUDO = new URLSearchParams(location.search).has('mudo');
const PLAY = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 13 L51 32 L22 51 Z" fill="#fff" stroke="#3B2440" stroke-width="6" stroke-linejoin="round"/></svg>';
const svgLetra = (l) => `<svg viewBox="0 0 64 64" aria-hidden="true"><text x="32" y="52" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-weight="800" font-size="58" fill="#F0508A" stroke="#3B2440" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${l}</text></svg>`;

const VARIOS = DESENHOS.length > 1;
const QUASE_FIM = 0.9; // saiu nos créditos: também viu

const vistos = () => store.estado.cineminha.vistos;
function marcarVisto(id) { store.mudar((e) => { e.cineminha.vistos[id] = (e.cineminha.vistos[id] || 0) + 1; }, 'cineminha'); }

function estante(veioDe) {
  const sair = () => ir('casa', { grupo: 'brincar' });
  const criarCartao = (d, i) => {
    const visto = !!vistos()[d.id];
    const capa = el('img', { loading: i < 4 ? 'eager' : 'lazy', decoding: 'async', src: miniatura(d), alt: '', draggable: false });
    capa.addEventListener('error', () => capa.remove(), { once: true }); // capa de desenho novo, sem internet
    const c = el('div.cine-cartao', { role: 'button', 'aria-label': d.nome, dados: { desenho: d.id, visto: visto ? 'sim' : 'nao' } },
      el('div.cine-cartao-capa', capa, el('div.cine-cartao-play', { html: PLAY }), el('div.cine-cartao-nuvem', { html: icone('baixar') }),
        visto ? el('div.cine-cartao-visto', { html: icone('estrela') }) : null),
      el('div.cine-cartao-nome', d.nome));
    aoTocar(c, () => ir('cineminha', { desenho: d.id }), { som: 'pop', imediato: false });
    return c;
  };
  const cartoes = DESENHOS.map(criarCartao);
  const caixa = el('div.cine-estante.rolavel', ...cartoes);
  const cartaoDe = (id) => cartoes.find((c) => c.dataset.desenho === id);
  function pintar(id) {
    const c = cartaoDe(id), d = DESENHOS.find((x) => x.id === id);
    if (!c || !d) return;
    c.dataset.fase = fase(d);
    c.style.setProperty('--parte', pacotes.progresso(id));
  }
  const pintarTodos = () => { tela.classList.toggle('sem-rede', pacotes.semRede()); DESENHOS.forEach((d) => pintar(d.id)); };
  const tela = el('div.cineminha', { dados: { estado: 'estante' } },
    el('div.cine-fundo'),
    el('div.barra-tela', botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: sair }), el('h1.titulo-tela', 'Cineminha')),
    caixa,
  );
  pintarTodos();
  const largar = pacotes.ouvir(pintar);
  let viva = true;
  pacotes.preparar().then(() => viva && pintarTodos());
  procurarNovos().then((n) => {
    if (!viva || !n) return;
    const novos = DESENHOS.slice(-n).map((d, i) => criarCartao(d, cartoes.length + i));
    cartoes.push(...novos); caixa.append(...novos); pintarTodos();
  });
  addEventListener('online', pintarTodos); addEventListener('offline', pintarTodos);
  return { el: tela, voltar: sair, async aoMostrar() {
    await pacotes.preparar();
    if (!viva) return;
    const porVer = DESENHOS.filter((d) => !vistos()[d.id]);
    const convite = pacotes.semRede() ? porVer.find(daParaVer) : porVer[0];
    (cartaoDe(veioDe) || cartaoDe(convite?.id))?.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (convite) fx.pulsar(cartaoDe(convite.id).querySelector(daParaVer(convite) ? '.cine-cartao-play' : '.cine-cartao-nuvem'));
  }, destruir() { viva = false; largar(); removeEventListener('online', pintarTodos); removeEventListener('offline', pintarTodos); } };
}

export default {
  criar({ desenho, veioDe } = {}) {
    if (VARIOS && !DESENHOS.some((x) => x.id === desenho)) return estante(veioDe);
    const d = DESENHOS.find((x) => x.id === desenho) || DESENHOS[0];
    const video = el('video.cine-video', { poster: d.capa, preload: 'auto', playsinline: true, 'webkit-playsinline': true, disablepictureinpicture: true, disableremoteplayback: true, 'aria-label': d.nome });
    video.muted = MUDO || store.estado.config.som === false;
    let vivo = true;
    let contou = false; // esta passada já valeu como vista
    let fita = null; // { url, soltar } do vídeo
    let estragado = false; // o arquivo guardado não abriu: baixa outra vez, uma vez só
    let pedido = 0; // só o último pedido de tocar manda (play() responde depois)

    const estado = (e) => { tela.dataset.estado = e; };

    // ---- buscar o vídeo (quando não veio no app) ----
    const conta = el('div.cine-busca-texto', { 'aria-live': 'polite' });
    const carinha = el('img', { alt: '', draggable: false });
    const denovoBusca = botao({ icone: 'denovo', classe: 'redondo ceu cine-busca-denovo', rotulo: 'Tentar de novo', som: 'pop', aoTocar: () => preparar(true) });
    const outro = botao({ icone: 'proximo', classe: 'redondo grama cine-busca-outro', rotulo: 'Ver outro desenho', som: 'pop', aoTocar: () => { const x = proximoDesenho(d.id); if (x) ir('cineminha', { desenho: x.id }); } });
    const adulto = botao({ icone: 'pais', classe: 'redondo branco cine-busca-adulto', rotulo: 'Área dos pais', aoTocar: async () => {
      if (await abrirPortao({ motivo: 'Baixar desenhos' })) ir('pais', { secao: 'desenhos', volta: { nome: 'cineminha', params: { desenho: d.id } } });
    } });
    const busca = el('div.cine-busca', el('div.cine-busca-roda', carinha), el('div.cine-busca-lado', conta, el('div.cine-busca-botoes', denovoBusca, outro, adulto)));
    function contar(chave) {
      const triste = chave !== 'buscando' && chave !== 'pronto';
      carinha.src = `assets/chars/sentir/rosto_${triste ? 'surpresa' : 'feliz'}.webp`;
      conta.textContent = FALAS[chave];
      busca.dataset.motivo = chave;
      if (vivo) { voz.parar(); voz.falar(FALAS[chave], { quem: 'ivy' }); }
    }
    const andouBusca = () => busca.style.setProperty('--parte', pacotes.progresso(d.id));
    const largar = pacotes.ouvir((id) => { if (id === d.id) andouBusca(); });

    async function preparar(tentarDeNovo = false) {
      if (tentarDeNovo && tela.dataset.estado !== 'parado') return;
      await pacotes.preparar();
      let baixou = false;
      for (;;) {
        if (!vivo) return;
        const aberta = daParaVer(d) ? await abrir(d) : null;
        if (!vivo) { aberta?.soltar(); return; }
        if (aberta) { fita?.soltar(); fita = aberta; break; }
        if (baixou) { estado('parado'); contar('erro'); return; } // baixou, mas o aparelho não guardou
        const r0 = baixar(d);
        andouBusca(); estado('baixando');
        // sem internet a resposta vem na hora: não promete "já já começa"
        const cedo = await Promise.race([r0, new Promise((ok) => setTimeout(ok, 250))]);
        if (vivo && !cedo) contar('buscando');
        const r = cedo || await r0;
        if (!vivo) return;
        if (!r.ok) { estado('parado'); contar(FALAS[r.motivo] ? r.motivo : 'erro'); return; }
        baixou = true;
      }
      video.src = fita.url;
      estado('capa');
      fx.pulsar(play);
      if (baixou) { voz.parar(); voz.falar(FALAS.pronto, { quem: 'ivy' }); }
    }
    async function tocar({ doComeco = false } = {}) {
      const meu = ++pedido;
      voz.parar(); // a Ivy ainda podia estar chamando
      if (doComeco) { video.currentTime = 0; contou = false; }
      estado('tocando');
      try { await video.play(); } catch (e) {
        if (!vivo || meu !== pedido) return;
        estado(video.currentTime > 0 ? 'pausado' : 'capa');
        fx.balancar(play);
        if (e?.name !== 'AbortError' && e?.name !== 'NotAllowedError') video.load(); // baixou errado: o próximo toque tenta de novo
      }
    }
    function pausar() { if (tela.dataset.estado !== 'tocando') return; pedido++; video.pause(); estado('pausado'); }

    const play = botao({ icone: PLAY, classe: 'redondo enorme grama cine-play', rotulo: 'Ver o desenho', som: 'pop', imediato: false, aoTocar: () => tocar() });
    const andou = el('div.cine-andou-cheio');
    const quadro = el('div.cine-quadro', video, el('div.cine-andou', andou), el('div.cine-espera.carregando-bolinhas', el('span'), el('span'), el('span')), busca, play);
    aoTocar(video, () => { if (tela.dataset.estado === 'tocando') pausar(); else if (tela.dataset.estado === 'pausado') tocar(); }, { som: null, imediato: false });

    const proximo = VARIOS ? proximoDesenho(d.id) : null;
    const fim = el('div.cine-fim',
      !d.brincar ? null : botao({ icone: d.brincar.icone || (d.brincar.letra ? svgLetra(d.brincar.letra) : icone(d.brincar.jogo)), texto: d.brincar.texto, classe: 'grande grama cine-brincar', som: 'pop', aoTocar: () => ir('rodada', { jogo: d.brincar.jogo, nivel: d.brincar.nivel, origem: 'cineminha', desenho: d.id }) }),
      botao({ icone: 'denovo', texto: 'Ver de novo', classe: 'grande ceu cine-denovo', som: 'pop', imediato: false, aoTocar: () => tocar({ doComeco: true }) }),
      proximo ? botao({ icone: 'proximo', texto: 'Próximo', classe: 'grande cine-proximo', rotulo: `Próximo desenho: ${proximo.nome}`, som: 'pop', aoTocar: () => ir('cineminha', { desenho: proximo.id }) }) : null,
    );
    const sair = () => (VARIOS ? ir('cineminha', { veioDe: d.id }) : ir('casa', { grupo: 'brincar' }));
    const tela = el('div.cineminha', { dados: { estado: 'abrindo' } },
      el('div.cine-fundo'),
      el('div.barra-tela', botao({ icone: 'voltar', classe: 'redondo branco', rotulo: 'Voltar', aoTocar: sair }), el('h1.titulo-tela', d.nome)),
      el('div.cine-palco', quadro, fim),
    );

    const conferirVisto = () => { if (!contou && video.duration && video.currentTime >= video.duration * QUASE_FIM) { contou = true; marcarVisto(d.id); } };
    video.addEventListener('timeupdate', () => { if (vivo && video.duration) andou.style.transform = `scaleX(${video.currentTime / video.duration})`; });
    video.addEventListener('ended', () => { if (!vivo) return; conferirVisto(); estado('fim'); fx.pulsar(fim.firstChild); });
    for (const [ev, esperando] of [['waiting', true], ['playing', false], ['pause', false], ['ended', false], ['error', false]]) {
      video.addEventListener(ev, () => tela.classList.toggle('esperando', esperando));
    }
    // o arquivo guardado estragou: joga fora e busca outro
    video.addEventListener('error', async () => {
      if (!vivo || !fita?.url.startsWith('blob:') || estragado) return;
      estragado = true; pedido++;
      await pacotes.apagar([d.id]);
      if (vivo) preparar();
    });
    // ligação, outra aba, tela apagada: o desenho espera a criança voltar
    const aoEsconder = () => { if (document.hidden) pausar(); };
    document.addEventListener('visibilitychange', aoEsconder);

    return {
      el: tela,
      voltar: sair,
      aoMostrar() { som.suspenderMusica(MOTIVO_MUSICA); preparar(); },
      destruir() {
        vivo = false; pedido++;
        conferirVisto(); largar(); voz.parar();
        document.removeEventListener('visibilitychange', aoEsconder);
        video.pause(); video.removeAttribute('src'); video.load(); // solta a memória do vídeo
        fita?.soltar();
        som.retomarMusica(MOTIVO_MUSICA);
      },
    };
  },
};
