// Utilitários do cantinho da Amora: escopo de timers/rAF/ouvintes (limpo de uma vez),
// arrasto com Pointer Events e pequenas contas.

/**
 * Escopo: tudo que uma cena cria (timers, quadros, ouvintes, animações) e que precisa ser limpo junto.
 *   const e = criarEscopo();  e.depois(ms, fn);  await e.aguardar(ms);  e.quadro(fn) (loop até fn devolver false)
 *   e.ouvir(alvo, evento, fn, opcoes);  e.filho();  e.limpar();  e.vivo
 */
export function criarEscopo(pai = null) {
  const timers = new Set();
  const quadros = new Set();
  const desfazer = new Set();
  const filhos = new Set();
  const e = {
    vivo: true,
    depois(ms, fn) {
      if (!e.vivo) return 0;
      const t = setTimeout(() => { timers.delete(t); if (e.vivo) fn(); }, ms);
      timers.add(t);
      return t;
    },
    cancelar(t) { clearTimeout(t); timers.delete(t); },
    /** promessa que só resolve se o escopo continuar vivo (senão fica pendente e é coletada) */
    aguardar(ms) { return new Promise((r) => e.depois(ms, r)); },
    /** chama fn(dt, t) a cada quadro enquanto ela não devolver false; devolve função que para */
    quadro(fn) {
      let ultimo = performance.now();
      const item = { id: 0 };
      const passo = (t) => {
        if (!e.vivo || !quadros.has(item)) return;
        const dt = Math.min(64, t - ultimo); ultimo = t;
        let continuar;
        try { continuar = fn(dt, t); } catch (err) { console.error(err); continuar = false; }
        if (continuar === false) { quadros.delete(item); return; }
        item.id = requestAnimationFrame(passo);
      };
      quadros.add(item);
      item.id = requestAnimationFrame(passo);
      return () => { cancelAnimationFrame(item.id); quadros.delete(item); };
    },
    ouvir(alvo, evento, fn, opcoes) {
      alvo.addEventListener(evento, fn, opcoes);
      const d = () => alvo.removeEventListener(evento, fn, opcoes);
      desfazer.add(d);
      return d;
    },
    aoLimpar(fn) { desfazer.add(fn); },
    filho() { const f = criarEscopo(e); filhos.add(f); return f; },
    limpar() {
      if (!e.vivo) return;
      e.vivo = false;
      for (const f of filhos) f.limpar();
      filhos.clear();
      timers.forEach(clearTimeout); timers.clear();
      for (const q of quadros) cancelAnimationFrame(q.id);
      quadros.clear();
      for (const d of desfazer) { try { d(); } catch {} }
      desfazer.clear();
      pai?._esquecer(e);
    },
    _esquecer(f) { filhos.delete(f); },
  };
  return e;
}

/**
 * Arrastar com Pointer Events (setPointerCapture). Os callbacks recebem { x, y, dx, dy, ev } em
 * coordenadas da tela. aoSoltar recebe também `moveu` (false = foi um toque simples).
 */
export function arrastavel(escopo, alvo, { aoComecar, aoMover, aoSoltar, limiar = 8 } = {}) {
  let ativo = null;
  escopo.ouvir(alvo, 'pointerdown', (ev) => {
    if (ev.button > 0 || ativo) return;
    ev.preventDefault();
    try { alvo.setPointerCapture(ev.pointerId); } catch {}
    ativo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, moveu: false };
    const r = aoComecar?.({ x: ev.clientX, y: ev.clientY, ev });
    if (r === false) ativo = null;
  });
  const mover = (ev) => {
    if (!ativo || ev.pointerId !== ativo.id) return;
    ativo.x = ev.clientX; ativo.y = ev.clientY;
    const dx = ev.clientX - ativo.x0, dy = ev.clientY - ativo.y0;
    if (!ativo.moveu && dx * dx + dy * dy > limiar * limiar) ativo.moveu = true;
    aoMover?.({ x: ev.clientX, y: ev.clientY, dx, dy, ev, moveu: ativo.moveu });
  };
  escopo.ouvir(alvo, 'pointermove', mover);
  const fim = (ev) => {
    if (!ativo || ev.pointerId !== ativo.id) return;
    // dedo rápido: o último pedaço do caminho só vem no aviso de soltar
    if (ev.type === 'pointerup' && (ev.clientX !== ativo.x || ev.clientY !== ativo.y)) mover(ev);
    const a = ativo; ativo = null;
    aoSoltar?.({ x: ev.clientX, y: ev.clientY, dx: ev.clientX - a.x0, dy: ev.clientY - a.y0, ev, moveu: a.moveu, cancelado: ev.type === 'pointercancel' });
  };
  escopo.ouvir(alvo, 'pointerup', fim);
  escopo.ouvir(alvo, 'pointercancel', fim);
}

export const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const aleatorio = (a, b) => a + Math.random() * (b - a);
export const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

/** espera uma animação WAAPI terminar sem rejeitar se ela for cancelada */
export function fim(anim) { return anim?.finished?.catch(() => {}) ?? Promise.resolve(); }

/** número por extenso curtinho (até 10), para contar petiscos */
export const EXTENSO = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];

/** aplica variáveis CSS com setProperty (o `estilo` do el() pode não aplicar '--var') */
export function comVars(alvo, vars) {
  for (const [k, v] of Object.entries(vars)) alvo.style.setProperty(k, v);
  return alvo;
}
