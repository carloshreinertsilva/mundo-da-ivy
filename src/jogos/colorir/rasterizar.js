// Transforma o SVG pintado numa imagem JPEG (fundo branco, lado maior ≤ 720 px) para a Galeria.
// Serializa o SVG → Blob → URL de objeto → Image → canvas. A URL de objeto é sempre revogada.

const urlsVivas = new Set();

export function revogarTudo() {
  for (const u of urlsVivas) URL.revokeObjectURL(u);
  urlsVivas.clear();
}

// 720 px / JPEG 0,8: ~25–40 KB por obra (24 obras do Colorir cabem com folga no localStorage)
export async function rasterizar(svg, { max = 720, qualidade = 0.8, margem = 0.05, limiteMs = 4000 } = {}) {
  const vb = svg.viewBox?.baseVal;
  const w = vb && vb.width ? vb.width : 400, h = vb && vb.height ? vb.height : 400;
  const borda = Math.round(max * margem);
  const esc = (max - borda * 2) / Math.max(w, h);
  const W = Math.round(w * esc), H = Math.round(h * esc);

  const clone = svg.cloneNode(true);
  clone.querySelectorAll('.cl-anim').forEach((x) => x.remove());
  clone.removeAttribute('class');
  clone.removeAttribute('style');
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(W));
  clone.setAttribute('height', String(H));
  const texto = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([texto], { type: 'image/svg+xml;charset=utf-8' }));
  urlsVivas.add(url);
  try {
    const img = new Image();
    img.decoding = 'async';
    // nunca espera para sempre: sem resposta em `limiteMs`, desiste (quem chamou libera a mesa e segue)
    await new Promise((ok, erro) => {
      const t = setTimeout(() => { img.onload = img.onerror = null; erro(new Error('a pintura demorou demais para virar imagem')); }, limiteMs);
      img.onload = () => { clearTimeout(t); ok(); };
      img.onerror = () => { clearTimeout(t); erro(new Error('não consegui desenhar a pintura')); };
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = W + borda * 2;
    canvas.height = H + borda * 2;
    const c = canvas.getContext('2d');
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.drawImage(img, borda, borda, W, H);
    return canvas.toDataURL('image/jpeg', qualidade);
  } finally {
    URL.revokeObjectURL(url);
    urlsVivas.delete(url);
  }
}
