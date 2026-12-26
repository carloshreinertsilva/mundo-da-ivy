// Gera ícones e telas de abertura (Android e iOS) a partir de assets/icone/, com @capacitor/assets.
// O @capacitor/assets espera os nomes icon-only.png, icon-foreground.png, icon-background.png e splash.png
// numa pasta própria (caminho relativo à raiz); como assets/ do projeto é a pasta do jogo, montamos
// uma pasta temporária .icones-tmp/ (no .gitignore) e apagamos no fim.
import { mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const origem = join(raiz, 'assets', 'icone');
const TEMP_REL = '.icones-tmp';
const temp = join(raiz, TEMP_REL);
rmSync(temp, { recursive: true, force: true });
mkdirSync(temp);
const COR = '#8FD8E8';

try {
  copyFileSync(join(origem, 'icone_1024.png'), join(temp, 'icon-only.png'));
  copyFileSync(join(origem, 'icone_frente.png'), join(temp, 'icon-foreground.png'));
  copyFileSync(join(origem, 'icone_fundo.png'), join(temp, 'icon-background.png'));
  copyFileSync(join(origem, 'splash.png'), join(temp, 'splash.png'));
  copyFileSync(join(origem, 'splash.png'), join(temp, 'splash-dark.png'));
  const args = [
    'capacitor-assets', 'generate', '--android', '--ios',
    '--assetPath', TEMP_REL,
    '--iconBackgroundColor', `"${COR}"`, '--iconBackgroundColorDark', `"${COR}"`,
    '--splashBackgroundColor', `"${COR}"`, '--splashBackgroundColorDark', `"${COR}"`,
  ];
  execSync('npx ' + args.join(' '), { cwd: raiz, stdio: 'inherit' });
} finally {
  rmSync(temp, { recursive: true, force: true });
}
