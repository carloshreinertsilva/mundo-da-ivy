// Copia para www/ (a pasta que o Capacitor empacota no app) só o que o jogo usa em tempo de execução:
// index.html, config.js, styles/, src/ e assets/ (sem os originais de música, sem documentação de ferramentas,
// sem os PNGs grandes do ícone, que viram ícone nativo pelo `npm run assets`). Nada de tool/ nem e2e/.
// Uso: node scripts/build-www.mjs                                  (site: tudo junto)
//      node scripts/build-www.mjs --app --endereco=https://…/desenhos/   (lojas: só os desenhos de CONFIG.desenhos.noApp
//      vão dentro; os outros vão para distribuicao/desenhos/, a pasta para publicar nesse endereço)
//      node scripts/build-www.mjs --app                            (sem endereço: todos os desenhos dentro do app)
import { cpSync, rmSync, mkdirSync, renameSync, readFileSync, writeFileSync, statSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const saida = join(raiz, 'www');

// arquivos de documentação e de trabalho que não vão para o app (as licenças das figuras vão)
const FORA = [
  /\.(py|mjs|map|psd|xcf|wav|ogg)$/i,
  /(^|[\\/])\.[^\\/]+$/,            // arquivos ocultos
  /^assets[\\/]icone([\\/]|$)/,     // ícone e splash viram recursos nativos
  /^assets[\\/]musica[\\/]CREDITOS\.md$/, // os créditos aparecem na Área dos pais (lidos do indice.json)
  /^src[\\/].*\.md$/,               // LEIAME dos jogos
];

function copiar(rel) {
  cpSync(join(raiz, rel), join(saida, rel), {
    recursive: true,
    filter: (origem) => {
      const r = relative(raiz, origem);
      return !FORA.some((re) => re.test(r));
    },
  });
}

rmSync(saida, { recursive: true, force: true });
mkdirSync(saida);
for (const f of ['index.html', 'config.js', 'styles', 'src', 'assets']) {
  if (existsSync(join(raiz, f))) copiar(f);
}

// no app não há aba de navegador: tira o favicon (evita carregar um PNG de 800 KB à toa)
const html = join(saida, 'index.html');
writeFileSync(html, readFileSync(html, 'utf8').replace(/\s*<link rel="icon"[^>]*>/, ''));

// ---------- desenhos que o app baixa ----------
const APP = process.argv.includes('--app');
const endereco = (process.argv.find((a) => a.startsWith('--endereco=')) || '').slice(11);
const { DESENHOS } = await import(new URL('../src/dados/desenhos.js', import.meta.url));
const { ARQUIVOS } = await import(new URL('../src/dados/desenhos-arquivos.js', import.meta.url));
const { CONFIG } = await import(new URL('../config.js', import.meta.url));
for (const d of DESENHOS) { // se o vídeo mudou e a anotação não, o app recusaria o arquivo baixado
  const b = readFileSync(join(raiz, d.video)), a = ARQUIVOS[d.id];
  if (!a || a.bytes !== b.length || a.sha !== createHash('sha256').update(b).digest('hex')) throw new Error(`${d.id}: vídeo diferente do anotado. Rode: node tool/catalogo-desenhos.mjs`);
}
if (APP) {
  const LINHA = /desenhos: \{ noApp: .*\},/;
  const cfg = join(saida, 'config.js'), txt = readFileSync(cfg, 'utf8');
  if (!LINHA.test(txt)) throw new Error('config.js: não achei a linha "desenhos: { noApp: … }"');
  if (endereco) {
    if (!/^https?:\/\/.+\/$/.test(endereco)) throw new Error('--endereco precisa ser um endereço completo terminado em /');
    const fora = join(raiz, 'distribuicao', 'desenhos');
    rmSync(fora, { recursive: true, force: true });
    cpSync(join(raiz, 'assets', 'desenhos'), fora, { recursive: true });
    // o app roda em outro endereço (https://localhost, capacitor://localhost): o site precisa deixar ele ler
    writeFileSync(join(fora, 'vercel.json'), JSON.stringify({ headers: [{ source: '/(.*)', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] }] }, null, 2));
    for (const d of DESENHOS) if (!CONFIG.desenhos.noApp.includes(d.id)) rmSync(join(saida, d.video));
    writeFileSync(cfg, txt.replace(LINHA, `desenhos: { noApp: ${JSON.stringify(CONFIG.desenhos.noApp)}, endereco: ${JSON.stringify(endereco)} },`));
  } else {
    writeFileSync(cfg, txt.replace(LINHA, "desenhos: { noApp: 'todos', endereco: '' },"));
    console.warn('AVISO: sem --endereco, o app sai com todos os desenhos dentro (pesado).');
  }
}

// ---------- abrir rápido no site ----------
// O código vai para pastas com o carimbo do conteúdo (src-<carimbo>/, styles-<carimbo>/): podem ficar
// guardadas no aparelho para sempre e, quando algo muda, o endereço muda junto (nunca mistura versões).
// index.html já pede todos os módulos de uma vez (modulepreload) em vez de descobri-los em cascata, e
// sw.js guarda código e figuras no aparelho (voz e música ficam no cache normal do navegador).
const listar = (dir) => readdirSync(join(saida, dir), { withFileTypes: true })
  .flatMap((d) => (d.isDirectory() ? listar(`${dir}/${d.name}`) : [`${dir}/${d.name}`])).sort();
const carimboDe = (arquivos) => {
  const h = createHash('sha1');
  for (const f of arquivos) h.update(f).update(readFileSync(join(saida, f)));
  return h.digest('hex').slice(0, 10);
};
const codigo = carimboDe(['config.js', ...listar('src'), ...listar('styles')]);
const figuras = listar('assets').filter((f) => !/^assets\/(voz|musica)\//.test(f));
const versao = carimboDe(['config.js', ...listar('src'), ...listar('styles'), ...figuras]);
for (const d of ['src', 'styles']) renameSync(join(saida, d), join(saida, `${d}-${codigo}`));
const modulos = listar(`src-${codigo}`).filter((f) => f.endsWith('.js') && !/\/(_modelo|medidor)/.test(f));
writeFileSync(html, readFileSync(html, 'utf8')
  .replaceAll('"styles/', `"styles-${codigo}/`).replace('"src/main.js"', `"src-${codigo}/main.js"`)
  .replace('</head>', `${['config.js', ...modulos].map((f) => `  <link rel="modulepreload" href="${f}">`).join('\n')}\n</head>`));
const guardar = ['config.js', ...modulos, ...listar(`src-${codigo}`).filter((f) => /\.css$/.test(f)), ...listar(`styles-${codigo}`),
  ...figuras.filter((f) => /\.(svg|webp|png|json|woff2)$/i.test(f))];
writeFileSync(join(saida, 'sw.js'), readFileSync(join(raiz, 'scripts/sw-modelo.js'), 'utf8')
  .replace('__VERSAO__', versao).replace('__GUARDAR__', JSON.stringify(guardar)));
writeFileSync(join(saida, 'vercel.json'), JSON.stringify({ headers: [
  { source: '/(src|styles)-(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] },
] }, null, 2));

// resumo do tamanho
function tamanho(p) {
  const st = statSync(p);
  if (!st.isDirectory()) return st.size;
  return readdirSync(p).reduce((s, n) => s + tamanho(join(p, n)), 0);
}
const mb = (b) => (b / 1024 / 1024).toFixed(1) + ' MB';
const partes = readdirSync(saida).map((n) => `${n}${statSync(join(saida, n)).isDirectory() ? sep : ''} ${mb(tamanho(join(saida, n)))}`);
console.log(`www/ pronto: ${mb(tamanho(saida))} (${partes.join(', ')})`);
