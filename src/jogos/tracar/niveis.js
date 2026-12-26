// Níveis do jogo Escrever, por faixa de idade (0: 3–4, 1: 5–6, 2: 7–8).
// Cada nível: { id, nome, formas: [ids de formas.js], semTracejado? }
// Uma rodada = as formas do nível, na ordem (4 a 6 formas; palavras contam como uma forma cada).
// Os 3 primeiros de cada faixa são grátis (a trilha cuida do cadeado). Ids estáveis: o progresso usa eles.

const mai = (s) => [...s].map((c) => 'mai:' + c);
const min = (s) => [...s].map((c) => 'min:' + c);
const num = (s) => [...s].map((c) => 'num:' + c);

export const NIVEIS = [
  // ---------------- 3 e 4 anos: pré-escrita, caminhos, formas, vogais e números 1–5 ----------------
  [
    { id: 'linhas-retas', nome: 'Linhas deitadas e em pé', formas: ['pre:deitada', 'pre:em-pe', 'cam:abelha-flor', 'pre:deitada', 'pre:em-pe'] },
    { id: 'caminhos-1', nome: 'Leva o bichinho até lá', formas: ['cam:abelha-flor', 'cam:carro-casa', 'cam:amora-bola', 'cam:foguete-lua'] },
    { id: 'inclinadas', nome: 'Linhas inclinadas', formas: ['pre:diagonal', 'pre:diagonal-2', 'pre:em-pe', 'pre:diagonal', 'pre:deitada'] },
    { id: 'zigue-ondas', nome: 'Zigue-zague e ondas', formas: ['pre:zigue', 'pre:ondas', 'cam:amora-bola', 'pre:zigue'] },
    { id: 'curvas', nome: 'Pontes e curvas', formas: ['pre:arco', 'pre:sorriso', 'pre:ondas', 'cam:carro-casa'] },
    { id: 'circulo', nome: 'Círculo', formas: ['pre:circulo', 'pre:arco', 'pre:sorriso', 'pre:circulo'] },
    { id: 'quadrado-triangulo', nome: 'Quadrado e triângulo', formas: ['pre:quadrado', 'pre:triangulo', 'pre:circulo', 'pre:quadrado'] },
    { id: 'lacada-espiral', nome: 'Laçadas e espiral', formas: ['pre:lacada', 'pre:espiral', 'pre:ondas', 'pre:lacada'] },
    { id: 'estrela-coracao', nome: 'Estrela e coração', formas: ['pre:estrela', 'pre:coracao', 'pre:circulo', 'pre:triangulo'] },
    { id: 'caminhos-2', nome: 'Caminhos com curvas', formas: ['cam:borboleta-flor', 'cam:foguete-lua', 'cam:carro-casa', 'cam:abelha-flor'] },
    { id: 'vogais-a-e-i', nome: 'Vogais A, E e I', formas: ['pre:em-pe', ...mai('IAE')] },
    { id: 'vogais-o-u', nome: 'Vogais O e U', formas: ['pre:circulo', 'mai:O', 'pre:sorriso', 'mai:U'] },
    { id: 'vogais', nome: 'Todas as vogais', formas: mai('AEIOU') },
    { id: 'numeros-1-3', nome: 'Números 1, 2 e 3', formas: [...num('123'), 'cam:amora-bola'] },
    { id: 'numeros-4-5', nome: 'Números 4 e 5', formas: num('4513') },
    { id: 'numeros-1-5', nome: 'Números de 1 a 5', formas: num('12345') },
    { id: 'mistura-0', nome: 'Grande mistura', formas: ['pre:coracao', 'mai:A', 'num:3', 'pre:estrela', 'mai:O'] },
  ],
  // ---------------- 5 e 6 anos: todos os números, maiúsculas, começo das minúsculas ----------------
  [
    { id: 'aquecer', nome: 'Aquecendo o dedinho', formas: ['pre:zigue', 'pre:ondas', 'pre:lacada', 'pre:espiral'] },
    { id: 'numeros-0-4', nome: 'Números de 0 a 4', formas: num('01234') },
    { id: 'numeros-5-9', nome: 'Números de 5 a 9', formas: num('56789') },
    { id: 'mai-a-e', nome: 'Letras A, B, C, D, E', formas: mai('ABCDE') },
    { id: 'mai-f-j', nome: 'Letras F, G, H, I, J', formas: mai('FGHIJ') },
    { id: 'mai-k-o', nome: 'Letras K, L, M, N, O', formas: mai('KLMNO') },
    { id: 'mai-p-t', nome: 'Letras P, Q, R, S, T', formas: mai('PQRST') },
    { id: 'mai-u-z', nome: 'Letras U, V, W, X, Y, Z', formas: mai('UVWXYZ') },
    { id: 'numeros-mistura', nome: 'Números misturados', formas: num('73960') },
    { id: 'vogais-maiusculas', nome: 'Vogais', formas: mai('AEIOU') },
    { id: 'formas', nome: 'Estrela, coração e espiral', formas: ['pre:estrela', 'pre:coracao', 'pre:espiral', 'pre:quadrado'] },
    { id: 'min-a-e', nome: 'Letras pequenas a, b, c, d, e', formas: min('abcde') },
    { id: 'min-vogais', nome: 'Vogais pequenas', formas: min('aeiou') },
    { id: 'grande-pequena', nome: 'Letra grande e letra pequena', formas: ['mai:A', 'min:a', 'mai:E', 'min:e', 'mai:O', 'min:o'] },
    { id: 'min-f-j', nome: 'Letras pequenas f, g, h, i, j', formas: min('fghij') },
    { id: 'min-k-o', nome: 'Letras pequenas k, l, m, n, o', formas: min('klmno') },
    { id: 'mistura-1', nome: 'Grande mistura', formas: ['mai:S', 'num:8', 'mai:G', 'num:2', 'mai:R'] },
  ],
  // ---------------- 7 e 8 anos: minúsculas, palavras, sem tracejado ----------------
  [
    { id: 'min-a-e', nome: 'Letras a, b, c, d, e', formas: min('abcde') },
    { id: 'min-f-j', nome: 'Letras f, g, h, i, j', formas: min('fghij') },
    { id: 'min-k-o', nome: 'Letras k, l, m, n, o', formas: min('klmno') },
    { id: 'min-p-t', nome: 'Letras p, q, r, s, t', formas: min('pqrst') },
    { id: 'min-u-z', nome: 'Letras u, v, w, x, y, z', formas: min('uvwxyz') },
    { id: 'palavras-sol-lua', nome: 'Palavras: SOL, LUA, IVY, OVO', formas: ['pal:SOL', 'pal:LUA', 'pal:IVY', 'pal:OVO', 'pal:sol'] },
    { id: 'sem-tracejado-numeros', nome: 'Sem tracejado: números', formas: num('23579'), semTracejado: true },
    { id: 'palavras-gato-bola', nome: 'Palavras: GATO, BOLA e PATO', formas: ['pal:GATO', 'pal:BOLA', 'pal:PATO', 'pal:gato', 'pal:bola'] },
    { id: 'palavras-uva-sapo', nome: 'Palavras: UVA, SAPO e VACA', formas: ['pal:UVA', 'pal:SAPO', 'pal:VACA', 'pal:uva', 'pal:sapo'] },
    { id: 'sem-tracejado-maiusculas', nome: 'Sem tracejado: letras grandes', formas: mai('ABRSG'), semTracejado: true },
    { id: 'mai-dificeis', nome: 'Letras grandes difíceis', formas: mai('KMWQR') },
    { id: 'palavras-amora', nome: 'Palavras: AMORA, LELECO e Ivy', formas: ['pal:AMORA', 'pal:LELECO', 'pal:Ivy', 'pal:Amora'] },
    { id: 'palavras-casa-dado', nome: 'Palavras: CASA, DADO e PIPA', formas: ['pal:CASA', 'pal:DADO', 'pal:PIPA', 'pal:casa', 'pal:bolo'] },
    { id: 'sem-tracejado-minusculas', nome: 'Sem tracejado: letras pequenas', formas: min('agksy'), semTracejado: true },
    { id: 'min-dificeis', nome: 'Letras pequenas difíceis', formas: min('fgkyz') },
    { id: 'numeros-revisao', nome: 'Todos os números', formas: num('024689') },
    { id: 'palavras-pequenas', nome: 'Palavras pequenas: rato, mel, pera, foca', formas: ['pal:rato', 'pal:mel', 'pal:pera', 'pal:foca', 'pal:flor'] },
    { id: 'sem-tracejado-palavras', nome: 'Sem tracejado: palavras', formas: ['pal:SOL', 'pal:UVA', 'pal:gato', 'pal:Ivy'], semTracejado: true },
    { id: 'formas-desafio', nome: 'Formas desafio', formas: ['pre:estrela', 'pre:espiral', 'pre:lacada', 'pre:coracao'] },
    { id: 'mistura-2', nome: 'Grande mistura', formas: ['pal:Ivy', 'num:8', 'mai:Q', 'min:g', 'pal:ZEBRA', 'pal:peixe'] },
  ],
];

export function niveisDaFaixa(faixa) {
  const lista = NIVEIS[Math.max(0, Math.min(2, faixa ?? 0))];
  return lista.map((n) => ({ ...n, formas: [...n.formas] }));
}
