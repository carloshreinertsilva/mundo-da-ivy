// Grátis × Clube da Ivy (PLANO §4). Nesta versão a loja e o anúncio são SIMULADOS:
// nenhum pagamento, nenhuma rede, nenhum SDK de anúncio. Tudo fica no aparelho.
//
//   clubeAtivo()                          -> assinatura ativa ou passe do dia válido
//   passeAtivo(), passeRestanteMs()       -> passe do dia (vale até a meia-noite)
//   nivelGratis(indice)                   -> os 3 primeiros níveis (0, 1, 2)
//   liberado(tipo, indice)                -> tipo: 'nivel' | 'colorir' | 'carimbo' | 'pincel' | 'historinha'
//   assinar(planoId)                      -> confirmação + provedorLoja.comprar; resolve true se assinou
//   restaurarCompras()                    -> provedorLoja.restaurar; resolve true se achou assinatura
//   cancelarAssinatura()                  -> provedorLoja.cancelar (na simulação: desliga na hora)
//   passeDoDia()                          -> provedorAnuncio.exibir; libera tudo até a meia-noite
//   pedirAdulto(guia?, { aoLiberar, item, onde })
//        para a criança: "Esse é do Clube! Chama um adulto." + botão "Sou adulto" → portão → Área dos pais,
//        seção Clube. Ao liberar, a Área dos pais volta sozinha para `item` (o que a criança tocou, já
//        aberto); sem liberar, o Voltar leva para `onde` (onde ela estava). Padrão: a tela atual.
//   definirProvedores({ loja, anuncio })  -> PONTO DE EXTENSÃO dos SDKs reais (ver abaixo)
//
// Regra: nenhuma oferta, preço ou link aparece para a criança sem passar pelo portão dos pais.

import { CONFIG } from '../../config.js';
import { store, proximaMeiaNoite } from './store.js';
import { el, botao, camada } from './ui.js';
import { abrirPortao } from './portao.js';
import { ir, telaAtual } from './navegacao.js';
import { voz } from './voz.js';
import { som } from './som.js';
import { FALAS } from '../dados/falas.js';

const GRATIS = {
  nivel: CONFIG.niveisGratis,
  colorir: CONFIG.paginasColorirGratis,
  historinha: CONFIG.historinhasGratis,
  carimbo: 6,
  pincel: 3,
};

// =====================================================================================================
// PONTO DE EXTENSÃO: provedorLoja e provedorAnuncio
// -----------------------------------------------------------------------------------------------------
// Para publicar, troque as implementações simuladas abaixo pelas dos SDKs reais (ex.: RevenueCat ou
// Google Play Billing / StoreKit para a loja; AdMob com anúncio "recompensado" só para o adulto), via
// definirProvedores({ loja, anuncio }) no main.js. O resto do app só conversa com estes contratos:
//
//   provedorLoja = {
//     nome: 'simulado',
//     async comprar(plano)  -> { plano, desde } | null      (plano = item de CONFIG.planos)
//     async restaurar()     -> { plano, desde } | null      (assinatura ainda válida na conta da loja)
//     async cancelar()      -> true                          (real: abre a página de assinaturas da loja,
//                                                             e a assinatura só cai no fim do período)
//   }
//   provedorAnuncio = {
//     nome: 'simulado',
//     async exibir()        -> true se o adulto assistiu até o fim (libera o passe do dia)
//   }
// =====================================================================================================

/** "conta da loja" simulada: fica fora do estado do app (sobrevive a "Zerar progresso"), como uma loja real */
const CHAVE_LOJA = 'mundodaivy.lojaSimulada';
const contaLoja = {
  ler() { try { return JSON.parse(localStorage.getItem(CHAVE_LOJA) || 'null'); } catch { return null; } },
  gravar(v) { try { if (v) localStorage.setItem(CHAVE_LOJA, JSON.stringify(v)); else localStorage.removeItem(CHAVE_LOJA); } catch {} },
};

const lojaSimulada = {
  nome: 'simulado',
  comprar(plano) {
    return new Promise((resolve) => {
      const conteudo = el('div.loja-simulada',
        el('span.selo-simulacao', 'SIMULAÇÃO: nenhuma cobrança'),
        el('h2', 'Confirmar assinatura'),
        el('p', `Clube da Ivy · plano ${plano.rotulo}`),
        el('p.loja-preco', `${plano.preco}${plano.exemplo ? ' (preço de exemplo)' : ''}`),
        plano.teste ? el('p.pequeno', `${plano.teste} (exemplo). Cancele quando quiser.`) : null,
        el('p.pequeno', 'Esta é uma loja de mentirinha para testar o app. Na versão final, a compra é feita pela loja do celular (Google Play ou App Store).'),
        el('div.linha-botoes',
          botao({ texto: 'Assinar (simulação)', classe: 'grama', aoTocar: () => c.fechar(true) }),
          botao({ texto: 'Agora não', classe: 'branco', aoTocar: () => c.fechar(false) }),
        ),
      );
      const c = camada(conteudo, { classe: 'janela-loja', aoFechar: (v) => {
        if (v !== true) return resolve(null);
        const assinatura = { plano: plano.id, desde: Date.now() };
        contaLoja.gravar(assinatura);
        resolve(assinatura);
      } });
    });
  },
  async restaurar() { return contaLoja.ler(); },
  async cancelar() { contaLoja.gravar(null); return true; },
};

const anuncioSimulado = {
  nome: 'simulado',
  exibir() {
    const dur = CONFIG.duracaoAnuncioSimuladoS;
    return new Promise((resolve) => {
      let resta = dur;
      const contador = el('div.anuncio-contador', String(resta));
      const barra = el('div.anuncio-barra', el('div.anuncio-barra-cheia'));
      const fechar = botao({ texto: 'Fechar', classe: 'branco desligado', aoTocar: () => c.fechar(true) });
      const conteudo = el('div.anuncio-simulado',
        el('span.selo-simulacao', 'ANÚNCIO SIMULADO'),
        el('div.anuncio-tela',
          el('div.anuncio-texto', 'Aqui apareceria um anúncio para o adulto.'),
          el('div.anuncio-sub', 'Simulação: nenhum anúncio real é carregado.'),
          contador,
        ),
        barra,
        el('div.linha-botoes', fechar),
      );
      const c = camada(conteudo, { fechavel: false, classe: 'janela-anuncio', aoFechar: (ok) => { clearInterval(t); resolve(ok === true); } });
      barra.firstChild.style.animationDuration = `${dur}s`;
      const t = setInterval(() => {
        resta--;
        contador.textContent = resta > 0 ? String(resta) : '✓';
        if (resta <= 0) { clearInterval(t); fechar.classList.remove('desligado'); }
      }, 1000);
    });
  },
};

let provedorLoja = lojaSimulada;
let provedorAnuncio = anuncioSimulado;

/** troca a loja e/ou o anúncio (SDKs reais). Sem argumento, volta aos simulados. */
export function definirProvedores({ loja, anuncio } = {}) {
  provedorLoja = loja || lojaSimulada;
  provedorAnuncio = anuncio || anuncioSimulado;
}
export function provedores() { return { loja: provedorLoja.nome, anuncio: provedorAnuncio.nome }; }
export const simulado = () => provedorLoja === lojaSimulada || provedorAnuncio === anuncioSimulado;

// ---------------- estado ----------------
export function clubeAtivo() {
  const c = store.estado.clube;
  return !!c.assinatura || (c.passeAte || 0) > Date.now();
}
export function passeAtivo() { return (store.estado.clube.passeAte || 0) > Date.now(); }
export function passeRestanteMs() { return Math.max(0, (store.estado.clube.passeAte || 0) - Date.now()); }
export function nivelGratis(indice) { return indice < GRATIS.nivel; }
export function liberado(tipo, indice) { return indice < (GRATIS[tipo] ?? Infinity) || clubeAtivo(); }
export function quantosGratis(tipo) { return GRATIS[tipo] ?? Infinity; }

// ---------------- ações (sempre a partir da Área dos pais) ----------------
export async function assinar(planoId) {
  const plano = CONFIG.planos.find((p) => p.id === planoId) || CONFIG.planos[0];
  const r = await provedorLoja.comprar(plano);
  if (!r) return false;
  store.mudar((e) => { e.clube.assinatura = { plano: r.plano || plano.id, desde: r.desde || Date.now(), simulada: provedorLoja === lojaSimulada }; }, 'clube');
  som.tocar('vitoria');
  return true;
}
/** compatibilidade com a versão anterior */
export const assinarSimulado = assinar;

export async function restaurarCompras() {
  const r = await provedorLoja.restaurar();
  if (!r) return false;
  store.mudar((e) => { e.clube.assinatura = { plano: r.plano, desde: r.desde || Date.now(), simulada: provedorLoja === lojaSimulada, restaurada: true }; }, 'clube');
  return true;
}

export async function cancelarAssinatura() {
  await provedorLoja.cancelar();
  store.mudar((e) => { e.clube.assinatura = null; }, 'clube');
}

export async function passeDoDia() {
  const ok = await provedorAnuncio.exibir();
  if (!ok) return false;
  store.mudar((e) => { e.clube.passeAte = proximaMeiaNoite(); }, 'clube');
  som.tocar('vitoria');
  return true;
}
export const passeDoDiaSimulado = passeDoDia;

// ---------------- volta para a criança depois de liberar ----------------
let retorno = null; // { item: {nome, params}, onde: {nome, params} }
/** a Área dos pais pega (uma vez) para onde voltar depois do portão do Clube */
export function pegarRetorno() {
  const r = retorno; retorno = null;
  return r && Date.now() - r.quando < 10 * 60 * 1000 ? r : null; // velho demais: ignora
}

/** quando a criança toca num cadeado */
export function pedirAdulto(guia, { aoLiberar, item, onde } = {}) {
  som.tocar('cadeado');
  voz.parar();
  if (guia) guia.dizer(FALAS.clubeCadeado); else voz.falar(FALAS.clubeCadeado);
  const aqui = telaAtual();
  const conteudo = el('div.pedir-adulto',
    el('div.pedir-adulto-cadeado', { html: '<svg viewBox="0 0 64 64"><path d="M20 30 V22 A12 12 0 0 1 44 22 V30" fill="none" stroke="#3B2440" stroke-width="7"/><rect x="13" y="28" width="38" height="28" rx="9" fill="#FFC93C" stroke="#3B2440" stroke-width="5"/><circle cx="32" cy="40" r="4.5" fill="#3B2440"/><rect x="30" y="41" width="4" height="8" rx="2" fill="#3B2440"/></svg>' }),
    el('h2', 'Chama um adulto!'),
    el('div.linha-botoes',
      botao({ texto: 'Sou adulto', icone: 'pais', classe: 'lilas', aoTocar: async () => {
        c.fechar();
        const ok = await abrirPortao({ motivo: 'Clube da Ivy' });
        if (!ok) return;
        retorno = { item: item || aqui, onde: onde || aqui, quando: Date.now() };
        if (aoLiberar) aoLiberar(); else ir('pais', { secao: 'clube' });
      } }),
    ),
  );
  const c = camada(conteudo, { classe: 'janela-pedir-adulto' });
}
