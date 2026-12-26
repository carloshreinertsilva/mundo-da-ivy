// Desfazer/refazer com parcimônia de memória e de tempo:
// - guarda só o RETÂNGULO que cada passo mudou (como estava antes), num canvas pequeno;
// - mantém um "espelho" da folha (como estava ao fim do último passo). No início de um traço NÃO copia a
//   folha inteira: ao fechar o passo, recorta o "antes" do espelho e atualiza só aquele retângulo.
//   O custo de cada passo é proporcional à área alterada, não ao tamanho da folha.
// - limite de passos e de memória total (em "folhas inteiras" de pixels): o mais antigo sai primeiro.
//
//   const h = criarHistorico(bufferCanvas, { limite: 10, folhas: 3 });
//   h.comecar()                 -> no início de um passo (1º dedo encostou / carimbo / limpar)
//   h.marcar(x0, y0, x1, y1)    -> caixa alterada durante o passo
//   h.terminar()                -> fecha o passo (se algo mudou)
//   h.desfazer() / h.refazer()  -> true se fez algo
//   h.sincronizar()             -> a folha mudou por fora do histórico (rascunho restaurado): recopia tudo
//   h.deslocar(dx, dy)          -> a folha foi recortada/aumentada com o desenho deslocado (girar a tela)
//   h.podeDesfazer / h.podeRefazer, h.limpar(), h.destruir()

export function criarHistorico(buffer, { limite = 10, folhas = 3 } = {}) {
  const c = buffer.getContext('2d');
  const espelho = document.createElement('canvas');
  const ce = espelho.getContext('2d');
  let pilha = [];
  let refeitos = [];
  let aberto = false;
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0, mudou = false;

  function sincronizar() {
    if (espelho.width !== buffer.width || espelho.height !== buffer.height) {
      espelho.width = buffer.width; espelho.height = buffer.height;
    } else {
      ce.clearRect(0, 0, espelho.width, espelho.height);
    }
    ce.drawImage(buffer, 0, 0);
  }
  sincronizar();

  function recorte(origem, x, y, w, h) {
    const t = document.createElement('canvas');
    t.width = w; t.height = h;
    t.getContext('2d').drawImage(origem, x, y, w, h, 0, 0, w, h);
    return t;
  }
  /** copia o retângulo da folha para o espelho (o espelho volta a ser igual à folha ali) */
  function atualizarEspelho(x, y, w, h) {
    ce.clearRect(x, y, w, h);
    ce.drawImage(buffer, x, y, w, h, x, y, w, h);
  }
  function liberar(lista) { for (const e of lista) { e.img.width = e.img.height = 0; } }
  function custo(lista) { let n = 0; for (const e of lista) n += e.w * e.h; return n; }
  function aparar() {
    const teto = folhas * buffer.width * buffer.height;
    while (pilha.length > limite || (pilha.length > 1 && custo(pilha) + custo(refeitos) > teto)) {
      liberar(pilha.splice(0, 1));
    }
  }
  function trocar(de, para) {
    const e = de.pop();
    if (!e) return false;
    const agora = recorte(buffer, e.x, e.y, e.w, e.h);
    c.save();
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.shadowBlur = 0;
    c.clearRect(e.x, e.y, e.w, e.h);
    c.drawImage(e.img, e.x, e.y);
    c.restore();
    atualizarEspelho(e.x, e.y, e.w, e.h);
    e.img.width = e.img.height = 0;
    para.push({ x: e.x, y: e.y, w: e.w, h: e.h, img: agora });
    return true;
  }

  return {
    get podeDesfazer() { return pilha.length > 0; },
    get podeRefazer() { return refeitos.length > 0; },
    get passos() { return pilha.length; },
    get aberto() { return aberto; },

    comecar() {
      if (aberto) return;
      aberto = true; mudou = false;
      if (espelho.width !== buffer.width || espelho.height !== buffer.height) sincronizar();
    },

    marcar(a, b, cc, d) {
      if (!aberto) return;
      if (!mudou) { x0 = a; y0 = b; x1 = cc; y1 = d; mudou = true; return; }
      if (a < x0) x0 = a; if (b < y0) y0 = b; if (cc > x1) x1 = cc; if (d > y1) y1 = d;
    },

    terminar() {
      if (!aberto) return false;
      aberto = false;
      if (!mudou) return false;
      const x = Math.max(0, Math.floor(x0)), y = Math.max(0, Math.floor(y0));
      const w = Math.min(buffer.width, Math.ceil(x1)) - x, h = Math.min(buffer.height, Math.ceil(y1)) - y;
      if (w <= 0 || h <= 0) return false;
      pilha.push({ x, y, w, h, img: recorte(espelho, x, y, w, h) });
      atualizarEspelho(x, y, w, h);
      liberar(refeitos); refeitos = [];
      aparar();
      return true;
    },

    desfazer() { return trocar(pilha, refeitos); },
    refazer() { return trocar(refeitos, pilha); },

    sincronizar,

    deslocar(dx, dy) {
      for (const e of pilha) { e.x += dx; e.y += dy; }
      for (const e of refeitos) { e.x += dx; e.y += dy; }
      sincronizar();
      aparar();
    },

    limpar() { liberar(pilha); liberar(refeitos); pilha = []; refeitos = []; aberto = false; },

    destruir() { this.limpar(); espelho.width = espelho.height = 0; },
  };
}
