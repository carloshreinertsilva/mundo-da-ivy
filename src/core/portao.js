// Portão dos pais: uma multiplicação digitada num teclado numérico próprio. Só texto; a voz só entra na pausa ("Chama um adulto!").
// Cada erro troca a conta e, depois de 3 seguidos, o portão descansa 30 s; sem toque por INATIVO_MS o portão fecha sozinho
// (a criança não fica presa nele). Um teclado físico também funciona (dígitos, Backspace, Enter, Esc).
//
//   const ok = await abrirPortao({ motivo: 'Área dos pais' });  -> true se o adulto acertou

import { el, botao, camada } from './ui.js';
import { voz } from './voz.js';
import { fx } from './fx.js';
import { som } from './som.js';

const INATIVO_MS = 40000;
const ERROS_SEGUIDOS = 3;
const PAUSA_MS = 30000; // depois de 3 erros o portão descansa: chutar várias vezes não adianta
let erros = 0, descansaAte = 0; // valem mesmo fechando e abrindo de novo

function novaConta(anterior) {
  for (;;) {
    // dois algarismos vezes um: fora da tabuada que a criança de 7 e 8 anos decora, fácil para o adulto
    const a = 12 + Math.floor(Math.random() * 5); // 12..16
    const b = 3 + Math.floor(Math.random() * 4); // 3..6
    if (!anterior || anterior.r !== a * b) return { a, b, r: a * b };
  }
}

export function abrirPortao({ motivo = 'Só para adultos' } = {}) {
  voz.parar();
  return new Promise((resolve) => {
    let conta = novaConta();
    let digitado = '';
    let inativo = 0, relogio = 0;
    const descansando = () => Date.now() < descansaAte;
    const cutucar = () => { clearTimeout(inativo); inativo = setTimeout(() => c.fechar(false), INATIVO_MS); };

    const pergunta = el('div.portao-pergunta');
    const instrucao = el('p.portao-instrucao', { 'aria-live': 'polite' });
    const visor = el('div.portao-visor', { 'aria-live': 'polite' });
    const atualizar = () => {
      pergunta.textContent = `${conta.a} × ${conta.b} = ?`;
      const falta = Math.ceil((descansaAte - Date.now()) / 1000);
      instrucao.textContent = falta > 0 ? `Vamos esperar ${falta} s para tentar de novo.` : 'Digite o resultado:';
      teclas.classList.toggle('descansando', falta > 0);
      clearTimeout(relogio);
      if (falta > 0) relogio = setTimeout(atualizar, 1000);
      visor.textContent = digitado || ' ';
      visor.classList.toggle('vazio', !digitado);
    };

    const teclas = el('div.portao-teclado');
    const tecla = (rotulo, fn, classe = 'branco') => {
      const b = botao({ texto: rotulo, classe: `portao-tecla ${classe}`, aoTocar: fn, imediato: true, som: 'toque' });
      teclas.append(b);
      return b;
    };
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) tecla(String(n), () => digitar(String(n)));
    tecla('', apagar, 'areia').insertAdjacentHTML('beforeend', '<svg viewBox="0 0 64 64"><path d="M22 14 H52 A4 4 0 0 1 56 18 V46 A4 4 0 0 1 52 50 H22 L8 32 Z" fill="#fff" stroke="#3B2440" stroke-width="5" stroke-linejoin="round"/><path d="M28 24 L44 40 M44 24 L28 40" stroke="#3B2440" stroke-width="6" stroke-linecap="round"/></svg>');
    teclas.lastChild.setAttribute('aria-label', 'Apagar');
    tecla('0', () => digitar('0'));
    const ok = tecla('OK', confirmar, 'grama');
    ok.setAttribute('aria-label', 'Confirmar');

    function digitar(d) { cutucar(); if (!descansando() && digitado.length < 3) { digitado += d; atualizar(); } }
    function apagar() { cutucar(); digitado = digitado.slice(0, -1); atualizar(); }
    function confirmar() {
      cutucar();
      if (!digitado || descansando()) return;
      if (Number(digitado) === conta.r) {
        erros = 0;
        som.tocar('certo');
        c.fechar(true);
        return;
      }
      if (++erros >= ERROS_SEGUIDOS) { erros = 0; descansaAte = Date.now() + PAUSA_MS; voz.falar('Chama um adulto!'); }
      som.tocar('erro');
      fx.balancar(visor);
      digitado = '';
      conta = novaConta(conta); // conta nova a cada tentativa
      atualizar();
    }

    const conteudo = el('div.portao',
      el('div.portao-cabeca', el('span.portao-cadeado', { html: '<svg viewBox="0 0 64 64"><path d="M20 30 V22 A12 12 0 0 1 44 22 V30" fill="none" stroke="#3B2440" stroke-width="7"/><rect x="13" y="28" width="38" height="28" rx="9" fill="#FFC93C" stroke="#3B2440" stroke-width="5"/></svg>' }),
        el('div', el('h2', 'Pergunta para um adulto'), el('p.portao-motivo', motivo))),
      instrucao, pergunta, visor, teclas,
    );
    const teclado = (e) => {
      if (/^[0-9]$/.test(e.key)) digitar(e.key);
      else if (e.key === 'Backspace') apagar();
      else if (e.key === 'Enter') confirmar();
      else if (e.key === 'Escape') c.fechar(false);
      else return;
      e.preventDefault();
      e.stopPropagation(); // uma tecla do portão pode estar com o foco: o Enter não vale também como toque nela
    };
    document.addEventListener('keydown', teclado, true);
    const c = camada(conteudo, { classe: 'janela-portao', aoFechar: (v) => {
      clearTimeout(inativo); clearTimeout(relogio);
      document.removeEventListener('keydown', teclado, true);
      resolve(v === true);
    } });
    atualizar();
    cutucar();
  });
}
