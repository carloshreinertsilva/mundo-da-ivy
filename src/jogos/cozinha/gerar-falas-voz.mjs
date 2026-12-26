// Gera src/jogos/cozinha/falas-voz.json (todas as frases do jogo Cozinha, para a gravação em lote).
// Uso, na raiz do projeto:  node src/jogos/cozinha/gerar-falas-voz.mjs
import fs from 'node:fs';
import { listarFalas } from './falas.js';

const lista = listarFalas();
const destino = new URL('./falas-voz.json', import.meta.url);
fs.writeFileSync(destino, JSON.stringify(lista, null, 1) + '\n', 'utf8');
console.log(`${lista.length} falas em ${destino.pathname}`);
