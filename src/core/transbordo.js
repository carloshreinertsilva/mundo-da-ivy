// Barra de botões que nunca depende de rolagem com o dedo (paletas e ferramentas do Colorir e do Desenhar).
//
//   const t = criarTransbordo(barra, { onde, rotulo, classe, icone })
//   t.encaixar()   -> mostra os botões que cabem; se faltar espaço, o último lugar vira um botão "mais"
//                     que abre uma janelinha (dentro de `onde`) com os que ficaram de fora
//   t.marcar()     -> o "mais" avisa quando o item escolhido (.ativa/.ativo/.escolhida) está lá dentro
//   t.fechar()     -> fecha a janelinha, se estiver aberta
//
// A janelinha leva os PRÓPRIOS botões (com seus ouvintes e estilos de jogo) e devolve cada um ao seu lugar
// ao fechar. Fica dentro de `onde` (a raiz do jogo) para herdar as variáveis e seletores de estilo do jogo.
// Tocar num item fecha a janelinha; tocar fora dela também.

import { el, aoTocar, botao } from './ui.js';
import { icone as iconeSvg } from './icones.js';

const FORA = 'transbordo-fora';
const ESCOLHIDO = '.ativa, .ativo, .escolhida';
/** lado dos itens na janelinha: o maior que caiba, entre estes limites */
const LADO_MIN = 56, LADO_MAX = 72, VAO = 12;

export function criarTransbordo(barra, { onde, rotulo = 'Mais', classe = '', icone = iconeSvg('mais') } = {}) {
  const mais = el('button.transbordo-mais', { type: 'button', 'aria-label': rotulo, classe, html: icone });
  mais.hidden = true;
  barra.append(mais);
  let aberta = null;

  const itens = () => [...barra.children].filter((e) => e !== mais);
  const escondidos = () => itens().filter((e) => e.classList.contains(FORA));
  // pela caixa de leiaute de cada item (sem transform nem sombra: o escolhido que cresce não conta)
  const transborda = () => itens().concat(mais.hidden ? [] : [mais]).some((e) => {
    if (e.classList.contains(FORA) || e.offsetParent !== barra) return false;
    return e.offsetLeft < -1 || e.offsetTop < -1
      || e.offsetLeft + e.offsetWidth > barra.clientWidth + 1 || e.offsetTop + e.offsetHeight > barra.clientHeight + 1;
  });

  function marcar() {
    const sel = escondidos().find((e) => e.matches(ESCOLHIDO));
    mais.classList.toggle('tem-escolhido', !!sel);
    const c = sel?.style.getPropertyValue('--c');
    if (c) mais.style.setProperty('--escolhido', c); else mais.style.removeProperty('--escolhido');
  }

  function encaixar() {
    if (aberta || !barra.isConnected) return;
    if (getComputedStyle(barra).position === 'static') barra.style.position = 'relative';
    for (const e of itens()) e.classList.remove(FORA);
    barra.append(mais);
    mais.hidden = true;
    if (transborda()) {
      mais.hidden = false;
      // de trás para a frente, até caber (só os que aparecem de fato: os escondidos pelo CSS não contam)
      const visiveis = itens().filter((e) => getComputedStyle(e).display !== 'none');
      for (let i = visiveis.length - 1; i > 0 && transborda(); i--) visiveis[i].classList.add(FORA);
    }
    marcar();
  }

  function abrir() {
    const lista = escondidos().filter((e) => { e.classList.remove(FORA); const ok = getComputedStyle(e).display !== 'none'; e.classList.add(FORA); return ok; });
    if (!lista.length || aberta) return;
    const grade = el('div.transbordo-grade');
    const lugares = lista.map((e) => { const marca = document.createComment('transbordo'); e.before(marca); return [e, marca]; });
    for (const [e] of lugares) { e.classList.remove(FORA); grade.append(e); }
    const fechar = botao({ icone: 'fechar', classe: 'redondo pequeno branco transbordo-fechar', rotulo: 'Fechar', aoTocar: () => fecharJanela() });
    const janela = el('div.transbordo-janela', { role: 'dialog', 'aria-label': rotulo }, grade, fechar);
    const fundo = el('div.transbordo-fundo', janela);
    fundo.addEventListener('pointerdown', (ev) => { if (ev.target === fundo) fecharJanela(); });
    // escolheu um item: o próprio botão já reagiu; a janelinha fecha quando o dedo sai. Ouve na janela toda
    // porque o item pode ter aberto algo por cima (ex.: "chama um adulto") e o fim do toque cair lá
    grade.addEventListener('pointerdown', (ev) => {
      if (!ev.target.closest('button')) return;
      const fim = (e) => {
        window.removeEventListener('pointerup', fim, true); window.removeEventListener('pointercancel', fim, true);
        if (e.type === 'pointerup') setTimeout(fecharJanela, 140);
      };
      window.addEventListener('pointerup', fim, true); window.addEventListener('pointercancel', fim, true);
    });
    (onde || barra.parentElement).append(fundo);
    aberta = { fundo, lugares };
    // maior lado que faz todos caberem sem rolar
    const r = fundo.getBoundingClientRect();
    const cj = getComputedStyle(janela);
    const larg = Math.min(r.width - 16, 640) - (parseFloat(cj.paddingLeft) + parseFloat(cj.paddingRight));
    const alt = r.height - 16 - (parseFloat(cj.paddingTop) + parseFloat(cj.paddingBottom));
    const n = lista.length;
    let melhor = { s: 0, cols: n };
    for (let cols = 1; cols <= n; cols++) {
      const linhas = Math.ceil(n / cols);
      const s = Math.min((larg - (cols - 1) * VAO) / cols, (alt - (linhas - 1) * VAO) / linhas);
      if (s > melhor.s + 0.5) melhor = { s, cols };
    }
    const lado = Math.floor(Math.max(LADO_MIN, Math.min(LADO_MAX, melhor.s)));
    grade.style.setProperty('--lado', `${lado}px`);
    grade.style.gridTemplateColumns = `repeat(${melhor.cols}, ${lado}px)`;
  }

  function fecharJanela() {
    if (!aberta) return;
    const { fundo, lugares } = aberta;
    aberta = null;
    for (const [e, marca] of lugares) { e.classList.remove('apertado'); marca.replaceWith(e); }
    fundo.classList.add('saindo');
    setTimeout(() => fundo.remove(), 180);
    encaixar();
  }

  aoTocar(mais, abrir, { som: 'pop' });
  return { encaixar, marcar, fechar: fecharJanela, mais, get aberta() { return !!aberta; } };
}
