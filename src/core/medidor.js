// Medidor de resposta ao toque, para testar no celular de verdade: abra o app com ?medir na URL.
// Mostra num cantinho quanto tempo cada toque levou até a tela mudar (Event Timing API do Chrome),
// as travadas longas (long tasks e quadros perdidos) e um botão "copiar" com o relatório.
// Não altera nada do app; só observa.

const LENTO = 150; // ms: a partir daqui a criança já sente demora

export function iniciarMedidor() {
  const eventos = []; // { quando, tipo, ms, espera, processa, alvo, onde }
  const travadas = []; // { quando, ms, tipo, onde }
  const t0 = performance.now();
  const seg = (t) => ((t - t0) / 1000).toFixed(1) + 's';

  const onde = () => {
    const tela = document.querySelector('[data-tela], [data-jogo], .tela');
    return tela?.dataset?.jogo || tela?.dataset?.tela || tela?.className?.split?.(' ')[0] || '?';
  };
  const descrever = (el) => {
    if (!el || !el.tagName) return '?';
    const rot = el.getAttribute?.('aria-label') || el.dataset?.cor || el.dataset?.item || '';
    const cls = (el.className && typeof el.className === 'string') ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return (el.tagName.toLowerCase() + cls + (rot ? ` "${rot.slice(0, 24)}"` : '')).slice(0, 60);
  };

  // ---------- caixa na tela ----------
  const caixa = document.createElement('div');
  caixa.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:2147483647;max-width:300px;font:11px/1.3 monospace;'
    + 'background:rgba(0,0,0,.72);color:#fff;padding:4px 6px;border-radius:6px;pointer-events:auto;white-space:pre;';
  const texto = document.createElement('div');
  const botoes = document.createElement('div');
  botoes.style.cssText = 'display:flex;gap:6px;margin-top:4px';
  const mkBotao = (rot, fn) => {
    const b = document.createElement('button');
    b.textContent = rot;
    b.style.cssText = 'font:11px monospace;padding:4px 8px;border-radius:4px;border:0;background:#fff;color:#000';
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(b); });
    botoes.append(b);
    return b;
  };
  let recolhido = false;
  mkBotao('copiar', async (b) => {
    const rel = relatorio();
    try { await navigator.clipboard.writeText(rel); b.textContent = 'copiado!'; }
    catch { prompt('Copie o relatório:', rel); }
    setTimeout(() => { b.textContent = 'copiar'; }, 1500);
  });
  mkBotao('limpar', () => { eventos.length = 0; travadas.length = 0; desenhar(); });
  mkBotao('–', (b) => { recolhido = !recolhido; b.textContent = recolhido ? '+' : '–'; desenhar(); });
  caixa.append(texto, botoes);
  document.body.append(caixa);

  let fps = 0;
  function desenhar() {
    const lentos = eventos.filter((e) => e.ms >= LENTO).length;
    const ult = eventos.slice(-5).reverse().map((e) => `${e.ms >= LENTO ? '!!' : '  '}${String(Math.round(e.ms)).padStart(5)}ms ${e.tipo.padEnd(11)} ${e.alvo.slice(0, 22)}`);
    const pior = eventos.reduce((m, e) => Math.max(m, e.ms), 0);
    const linhas = [`toques: ${eventos.length}  lentos(≥${LENTO}): ${lentos}  pior: ${Math.round(pior)}ms`,
      `travadas: ${travadas.length}  fps: ${fps}`];
    texto.textContent = recolhido ? linhas[0] : [...linhas, ...ult].join('\n');
  }

  function relatorio() {
    const tela = `${innerWidth}x${innerHeight} dpr${devicePixelRatio} ${screen.orientation?.type || ''}`;
    const cab = [`Mundo da Ivy - medidor (${new Date().toLocaleString('pt-BR')})`, navigator.userAgent, `tela ${tela}`,
      `memória: ${navigator.deviceMemory || '?'} GB, núcleos: ${navigator.hardwareConcurrency || '?'}`, ''];
    const ev = eventos.map((e) => `${e.quando} ${e.onde} ${e.tipo} ${Math.round(e.ms)}ms (espera ${Math.round(e.espera)}, processa ${Math.round(e.processa)}) ${e.alvo}`);
    const tr = travadas.map((t) => `${t.quando} ${t.onde} ${t.tipo} ${Math.round(t.ms)}ms`);
    return [...cab, 'TOQUES:', ...ev, '', 'TRAVADAS:', ...tr].join('\n');
  }

  // ---------- Event Timing: do toque até a tela pintar ----------
  const tiposToque = new Set(['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend']);
  try {
    new PerformanceObserver((lista) => {
      for (const e of lista.getEntries()) {
        if (!tiposToque.has(e.name)) continue;
        eventos.push({
          quando: seg(e.startTime), tipo: e.name, ms: e.duration,
          espera: e.processingStart - e.startTime, processa: e.processingEnd - e.processingStart,
          alvo: descrever(e.target), onde: onde(),
        });
        if (eventos.length > 400) eventos.shift();
      }
      desenhar();
    }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  } catch { texto.textContent = 'Este navegador não mede eventos (Event Timing).'; }

  // ---------- tarefas longas ----------
  try {
    new PerformanceObserver((lista) => {
      for (const e of lista.getEntries()) {
        if (e.duration < 100) continue;
        travadas.push({ quando: seg(e.startTime), ms: e.duration, tipo: 'tarefa-longa', onde: onde() });
      }
      desenhar();
    }).observe({ type: 'longtask', buffered: true });
  } catch { /* sem suporte */ }

  // ---------- quadros perdidos (rAF) e fps ----------
  let ultimo = performance.now(), quadros = 0, janela = ultimo;
  function quadro(t) {
    const gap = t - ultimo;
    if (gap > 250 && !document.hidden) travadas.push({ quando: seg(ultimo), ms: gap, tipo: 'tela-parada', onde: onde() });
    ultimo = t; quadros++;
    if (t - janela >= 1000) { fps = Math.round((quadros * 1000) / (t - janela)); quadros = 0; janela = t; desenhar(); }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  document.addEventListener('visibilitychange', () => { ultimo = performance.now(); });
  desenhar();
}
