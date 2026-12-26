// Gera src/jogos/idiomas/falas-voz.json: TODAS as frases que o jogo Idiomas pode dizer (formato combinado em
// docs/MODULOS-NOVOS.md): [{ texto, lang: 'pt-BR' | 'en' | 'es', quem: 'ivy' | 'leleco' }].
// As frases montadas ("Touch the red ball!", "Find three cats!") vão inteiras — são poucas centenas e soam
// melhor gravadas de uma vez. Rode depois de mudar o vocabulário:  node src/jogos/idiomas/gerar-falas.mjs
// (o e2e/jogos/idiomas.mjs confere que toda fala ouvida no roteiro está no arquivo).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LISTA, PALAVRAS, OBJETOS_COR, CONTAVEIS, DIALOGOS, LELECO,
  palavraFalada, frasePedir, frasePedirCor, frasePedirNumero, podePedir, podeGostar, fraseGostar, inicioGostar, fraseVer,
} from './vocabulario.js';
import { FALAS_IDIOMAS, apoioPt } from './falas.js';
import { BILINGUE } from './bilingue.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const saida = [];
const visto = new Set();
const add = (texto, lang, quem) => {
  const k = `${lang}|${quem}|${texto}`;
  if (visto.has(k)) return;
  visto.add(k);
  saida.push({ texto, lang, quem });
};

// Ivy explica em pt-BR
for (const t of Object.values(FALAS_IDIOMAS)) if (t !== FALAS_IDIOMAS.ouvirDeNovo) add(t, 'pt-BR', 'ivy');
// apoio em português do Leleco ("Maçã…")
for (const p of LISTA) add(apoioPt(p), 'pt-BR', 'leleco');

const numeros = LISTA.filter((p) => p.tema === 'numeros');
const cores = LISTA.filter((p) => p.tema === 'cores');
for (const lang of ['en', 'es']) {
  for (const v of Object.values(LELECO)) add(v[lang], lang, 'leleco');
  for (const p of LISTA) {
    add(palavraFalada(p, lang), lang, 'leleco');
    if (podePedir(p)) add(frasePedir(p, lang), lang, 'leleco');
    if (podeGostar(p)) add(fraseGostar(p, lang), lang, 'leleco');
  }
  for (const p of LISTA) if (podeGostar(p)) add(`${inicioGostar(p, lang)}…`, lang, 'leleco');
  for (const c of cores) for (const o of Object.values(OBJETOS_COR)) add(frasePedirCor(c, o, lang), lang, 'leleco');
  for (const n of numeros) {
    for (const id of CONTAVEIS) {
      add(frasePedirNumero(n, PALAVRAS[id], lang), lang, 'leleco');
      if (n.valor >= 2) add(fraseVer(n, PALAVRAS[id], lang), lang, 'leleco');
    }
  }
  add(lang === 'es' ? 'Veo…' : 'I see…', lang, 'leleco');
  for (const d of DIALOGOS) {
    add(d[lang].p, lang, 'leleco');
    add(d[lang].r, lang, 'ivy');
  }
  // Ivy bilíngue (elogios e cumprimentos pelo app) e o teste na Área dos pais
  for (const b of BILINGUE) add(b[lang], lang, 'ivy');
}

fs.writeFileSync(path.join(AQUI, 'falas-voz.json'), JSON.stringify(saida, null, 1) + '\n', 'utf8');
const porLang = saida.reduce((a, f) => ((a[f.lang] = (a[f.lang] || 0) + 1), a), {});
console.log(`falas-voz.json: ${saida.length} falas`, porLang);
