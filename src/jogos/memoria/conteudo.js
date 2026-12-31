// Conteúdo das cartas do jogo Memória: sorteia os pares de um tabuleiro conforme os tipos do nível.
// Cada par: { parId, tipo, frentes: [frente, frente], fala, porque }
//   frente = { arte, sombra? } | { texto, estilo: 'numero'|'letra'|'conta' } | { arte, n } (quantidade)
//   fala   = o que a Ivy diz ao formar o par; porque = faixa curta mostrada por 1 s (pares "diferentes")

import { POR_LETRA, POR_ROTULO } from '../../dados/arte.js';
import { rotuloArte } from '../../core/recursos.js';
import { porExtenso } from '../../dados/falas.js';
import { FALAS_MEMORIA as F, maiuscula } from './falas.js';

// bichos fáceis de reconhecer (corpo inteiro e bem diferentes entre si)
export const BICHOS = ['cachorro', 'gato', 'vaca', 'porco', 'cavalo', 'galinha', 'pato', 'ovelha', 'coelho',
  'macaco', 'leao', 'elefante', 'girafa', 'zebra', 'tigre', 'urso', 'panda', 'sapo', 'coruja', 'peixe', 'baleia',
  'polvo', 'tartaruga', 'pinguim', 'borboleta', 'joaninha', 'abelha', 'caracol', 'dinossauro', 'unicornio',
  'raposa', 'pintinho', 'golfinho', 'caranguejo', 'coala', 'flamingo'];
// silhuetas que não se confundem
const SOMBRAS = ['cachorro', 'gato', 'vaca', 'cavalo', 'galinha', 'pato', 'coelho', 'elefante', 'girafa',
  'tartaruga', 'borboleta', 'caracol', 'peixe', 'baleia', 'polvo', 'pinguim', 'dinossauro', 'caranguejo',
  'coruja', 'macaco', 'flamingo', 'abelha', 'sapo', 'golfinho'];
const FRUTAS = ['maca', 'banana', 'uva', 'morango', 'laranja', 'melancia', 'abacaxi', 'pera', 'cereja',
  'limao', 'kiwi', 'manga', 'coco', 'abacate'];
// objetos para a carta de quantidade (nunca usados como figura única no mesmo tabuleiro)
const QUANTIDADE = [
  { arte: 'maca', plural: 'maçãs', fem: true },
  { arte: 'estrela', plural: 'estrelas', fem: true },
  { arte: 'morango', plural: 'morangos', fem: false },
  { arte: 'bola', plural: 'bolas', fem: true },
  { arte: 'coracao', plural: 'corações', fem: false },
  { arte: 'flor', plural: 'flores', fem: true },
  { arte: 'banana', plural: 'bananas', fem: true },
];
// maiúscula × minúscula: primeiro as que mudam bastante de forma.
// "I" e "L" nunca no mesmo tabuleiro (o "I" maiúsculo e o "l" minúsculo são parecidos demais).
const LETRAS_FACEIS = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'R', 'T'];
const LETRAS_TODAS = [...LETRAS_FACEIS, 'C', 'J', 'O', 'P', 'Q', 'S', 'U', 'V', 'Z'];
// letra × figura: a primeira palavra de POR_LETRA (curada), só letras com palavra fácil
const LETRAS_FIGURA = 'ABCDEFGHIJLMNOPQRSTUVZ'.split('');
// letras que não podem aparecer juntas no tabuleiro
const EXCLUI = { I: ['L'], L: ['I'] };

/** marca a letra como usada (e as que se confundem com ela) */
function usarLetra(usados, L) {
  usados.letra.add(L);
  (EXCLUI[L] || []).forEach((x) => usados.letra.add(x));
}

function figuraDaLetra(L) {
  const rotulo = (POR_LETRA[L] || [])[0];
  return rotulo ? POR_ROTULO[rotulo] || null : null;
}

/**
 * sorteia `pares` pares para o nível. Os tipos se alternam (mistura) e o conteúdo nunca se repete
 * (um mesmo número, letra ou figura não aparece em dois pares diferentes).
 */
export function sortearPares(nivel, rng) {
  const tipos = nivel.tipos?.length ? nivel.tipos : ['igual'];
  const usados = { arte: new Set(), numero: new Set(), letra: new Set() };
  const qtd = rng.escolher(QUANTIDADE); // um objeto só para as quantidades deste tabuleiro
  usados.arte.add(qtd.arte);
  const ordemTipos = Array.from({ length: nivel.pares }, (_, i) => tipos[i % tipos.length]);
  const pares = [];
  for (let i = 0; i < nivel.pares; i++) {
    const par = gerarPar(ordemTipos[i], nivel, rng, usados, qtd) || gerarPar('igual', nivel, rng, usados, qtd);
    par.parId = `p${i + 1}`;
    pares.push(par);
  }
  return pares;
}

function livre(lista, set, rng) {
  const ok = lista.filter((x) => !set.has(x));
  return ok.length ? rng.escolher(ok) : null;
}

function gerarPar(tipo, nivel, rng, usados, qtd) {
  switch (tipo) {
    case 'igual':
    case 'frutas': {
      const nome = livre(tipo === 'frutas' ? FRUTAS : BICHOS, usados.arte, rng);
      if (!nome) return null;
      usados.arte.add(nome);
      const rot = rotuloArte(nome);
      return { tipo, frentes: [{ arte: nome }, { arte: nome }], fala: `${maiuscula(rot)}!`, porque: null };
    }
    case 'sombra': {
      const nome = livre(SOMBRAS, usados.arte, rng);
      if (!nome) return null;
      usados.arte.add(nome);
      const frase = `${maiuscula(rotuloArte(nome))}! ${F.sombraDe}`;
      return { tipo, frentes: [{ arte: nome }, { arte: nome, sombra: true }], fala: frase, porque: frase };
    }
    case 'numero': {
      const ate = nivel.ate || 5;
      const n = livre(Array.from({ length: ate }, (_, k) => k + 1), usados.numero, rng);
      if (!n) return null;
      usados.numero.add(n);
      const coisa = n === 1 ? rotuloArte(qtd.arte) : qtd.plural;
      const extenso = porExtenso(n, { feminino: qtd.fem });
      const frase = `${n} ${F.e} ${extenso} ${coisa}!`;
      return { tipo, frentes: [{ texto: String(n), estilo: 'numero' }, { arte: qtd.arte, n }], fala: frase, porque: frase };
    }
    case 'letra': {
      const L = livre(nivel.letras === 'todas' ? LETRAS_TODAS : LETRAS_FACEIS, usados.letra, rng);
      if (!L) return null;
      usarLetra(usados, L);
      return {
        tipo,
        frentes: [{ texto: L, estilo: 'letra' }, { texto: L.toLowerCase(), estilo: 'letra' }],
        fala: `${L}, ${F.grandeEPequena}`,
        porque: `${L} ${F.e} ${L.toLowerCase()}!`,
      };
    }
    case 'figura': {
      const candidatas = LETRAS_FIGURA.filter((L) => !usados.letra.has(L) && figuraDaLetra(L) && !usados.arte.has(figuraDaLetra(L)));
      if (!candidatas.length) return null;
      const L = rng.escolher(candidatas);
      const nome = figuraDaLetra(L);
      usarLetra(usados, L); usados.arte.add(nome);
      const frase = `${L} ${F.de} ${rotuloArte(nome)}!`;
      return { tipo, frentes: [{ texto: L, estilo: 'letra' }, { arte: nome }], fala: frase, porque: frase };
    }
    case 'conta': {
      // resultado único no tabuleiro; contas de mais (e de menos no modo misto)
      for (let tentativa = 0; tentativa < 40; tentativa++) {
        const menos = nivel.contas === 'misto' && rng.chance(0.5);
        let a, b, r;
        if (menos) { a = rng.int(3, 10); b = rng.int(1, a - 1); r = a - b; }
        else { r = rng.int(2, 10); a = rng.int(1, r - 1); b = r - a; }
        if (usados.numero.has(r)) continue;
        usados.numero.add(r);
        const op = menos ? '−' : '+';
        const falaOp = menos ? F.menos : F.mais;
        return {
          tipo,
          frentes: [{ texto: `${a}${op}${b}`, estilo: 'conta' }, { texto: String(r), estilo: 'numero' }],
          fala: `${porExtenso(a)} ${falaOp} ${porExtenso(b)} ${F.da} ${porExtenso(r)}!`,
          porque: `${a} ${op} ${b} = ${r}`,
        };
      }
      return null;
    }
    default:
      return null;
  }
}
