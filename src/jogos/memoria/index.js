// Jogo Memória: memória visual, atenção e associação.
// Mecânicas (variam por nível — ver niveis.js):
//   pares      cartas viradas: bicho–bicho, bicho–sombra, número–quantidade, A–a, letra–figura, conta–resultado
//   sumiu      "Quem sumiu?": as figuras dançam, a criança toca em "pronto!", a cortina fecha e uma some
//   sequencia  "Sequência da Amora": repetir a sequência de bichos e notas (cada tecla com seu som)
//   casinhas   "Onde estava?": os bichos entram andando nas casinhas; "pronto!" fecha as portas
// A criança controla o ritmo: "pronto!" (ou tocar na cena) adianta, e as comemorações são curtas e puláveis.
// Segue o contrato do PLANO §6 e as regras de ouro: errar não pune, sem cronômetro, 1 a 3 estrelas.

import { niveisDaFaixa } from './niveis.js';
import { criarRelogio } from './util.js';
import { jogarPares } from './pares.js';
import { jogarSumiu } from './sumiu.js';
import { jogarSequencia } from './sequencia.js';
import { jogarCasinhas } from './casinhas.js';
import { FALAS_MEMORIA } from './falas.js';

const MECANICAS = { pares: jogarPares, sumiu: jogarSumiu, sequencia: jogarSequencia, casinhas: jogarCasinhas };

export default {
  falas: FALAS_MEMORIA, // frases fixas: baixadas ao abrir, para soarem na hora (voz.adiantar)
  id: 'memoria',
  nome: 'Memória',
  cor: '#A77BCB',
  tipo: 'rodada',
  estilo: new URL('./estilo.css', import.meta.url).href,

  niveis(faixa) { return niveisDaFaixa(faixa); },

  criar(ctx) {
    const relogio = criarRelogio();
    ctx.palco.classList.add('mem-palco');
    const jogar = MECANICAS[ctx.nivel.modo] || jogarPares;
    const mecanica = jogar(ctx, relogio) || {};

    // a grade se reorganiza ao girar a tela (e depois da entrada da tela, que anima com escala)
    let quadro = 0;
    const aoRedimensionar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => mecanica.ajustar?.());
    };
    window.addEventListener('resize', aoRedimensionar);
    relogio.depois(700, () => mecanica.ajustar?.());

    return {
      destruir() {
        relogio.limpar();
        cancelAnimationFrame(quadro);
        window.removeEventListener('resize', aoRedimensionar);
      },
    };
  },
};
