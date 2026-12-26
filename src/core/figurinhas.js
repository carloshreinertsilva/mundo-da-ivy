// Álbum de figurinhas: 6 páginas × 12 figurinhas, usando nomes de assets/art.
// A cada 3 estrelas, 1 pacotinho. Sem repetidas enquanto houver inéditas.
//
//   PAGINAS                          -> [{ id, nome, capa, itens: [nomes] }]
//   ganharEstrelas(n)                -> quantos pacotinhos novos ficaram prontos
//   pacotinho()                      -> { estrelas (0..2), pendentes }
//   abrirPacotinho()                 -> { nome, nova, pagina } | null
//   figurinhaEspecial()              -> figurinha brilhante (baú da aventura)
//   possui(nome), contagem()

import { CONFIG } from '../../config.js';
import { store } from './store.js';

export const PAGINAS = [
  { id: 'fazenda', nome: 'Fazenda', capa: 'vaca', cor: '#9CD66B',
    itens: ['vaca', 'porco', 'galinha', 'pintinho', 'cavalo', 'ovelha', 'pato', 'cabra', 'coelho', 'cachorro', 'gato', 'peru'] },
  { id: 'selva', nome: 'Selva', capa: 'leao', cor: '#FFC93C',
    itens: ['leao', 'macaco', 'elefante', 'girafa', 'zebra', 'tigre', 'urso', 'raposa', 'coruja', 'esquilo', 'sapo', 'preguica'] },
  { id: 'mar', nome: 'Mar', capa: 'baleia', cor: '#8FD8E8',
    itens: ['peixe', 'baleia', 'golfinho', 'polvo', 'caranguejo', 'tartaruga', 'tubarao', 'foca', 'lagosta', 'agua-viva', 'camarao', 'pinguim'] },
  { id: 'comidas', nome: 'Gostosuras', capa: 'maca', cor: '#FF7A6B',
    itens: ['maca', 'banana', 'uva', 'laranja', 'morango', 'melancia', 'abacaxi', 'pera', 'cenoura', 'milho', 'bolo', 'sorvete'] },
  { id: 'brinquedos', nome: 'Brinquedos', capa: 'bola', cor: '#A77BCB',
    itens: ['bola', 'balao', 'carro', 'aviao', 'barco', 'trem', 'bicicleta', 'foguete', 'pipa', 'ursinho', 'tambor', 'dado'] },
  { id: 'ceu', nome: 'Céu e jardim', capa: 'arco-iris', cor: '#F0508A',
    itens: ['sol', 'lua', 'estrela', 'nuvem', 'arco-iris', 'flor', 'arvore', 'borboleta', 'abelha', 'joaninha', 'caracol', 'passarinho'] },
];

export const TODAS = PAGINAS.flatMap((p) => p.itens.map((nome) => ({ nome, pagina: p.id })));

export function paginaDe(nome) { return PAGINAS.find((p) => p.itens.includes(nome)) || null; }
export function possui(nome) { return !!store.estado.figurinhas[nome]; }
export function contagem() {
  const obtidas = TODAS.filter((f) => possui(f.nome)).length;
  return { obtidas, total: TODAS.length };
}
export function pacotinho() { return { ...store.estado.pacotinho }; }

export function ganharEstrelas(n) {
  let novos = 0;
  store.mudar((e) => {
    e.pacotinho.estrelas += Math.max(0, n | 0);
    while (e.pacotinho.estrelas >= CONFIG.estrelasPorPacotinho) {
      e.pacotinho.estrelas -= CONFIG.estrelasPorPacotinho;
      e.pacotinho.pendentes++;
      novos++;
    }
  }, 'pacotinho');
  return novos;
}

function sortear({ brilhante = false } = {}) {
  const ineditas = TODAS.filter((f) => !possui(f.nome));
  const lista = ineditas.length ? ineditas : TODAS;
  const f = lista[Math.floor(Math.random() * lista.length)];
  const nova = !possui(f.nome);
  store.mudar((e) => {
    const atual = e.figurinhas[f.nome] || { qtd: 0, brilhante: false, em: Date.now() };
    atual.qtd++;
    // repetida vira brilhante (assim nunca é "inútil" para a criança)
    if (brilhante || !nova) atual.brilhante = true;
    e.figurinhas[f.nome] = atual;
  }, 'figurinha');
  return { nome: f.nome, nova, pagina: f.pagina, brilhante: brilhante || !nova };
}

export function abrirPacotinho() {
  if (store.estado.pacotinho.pendentes <= 0) return null;
  store.mudar((e) => { e.pacotinho.pendentes--; }, 'pacotinho');
  return sortear();
}

export function figurinhaEspecial() { return sortear({ brilhante: true }); }
