// Área dos pais (sempre atrás do portão): idade, nome, limite diário, som/música/voz, idioma do jogo Idiomas,
// Clube da Ivy (assinatura SIMULADA), resumo do que a criança aprendeu,
// zerar progresso, política de privacidade e créditos/licenças (src/telas/creditos.js).

import { CONFIG } from '../../config.js';
import { store, hojeISO } from '../core/store.js';
import { el, aoTocar, botao, perguntar, camada } from '../core/ui.js';
import { ir } from '../core/navegacao.js';
import { som } from '../core/som.js';
import { voz } from '../core/voz.js';
import { simulado, assinar, restaurarCompras, cancelarAssinatura, pegarRetorno, quantosGratis } from '../core/clube.js';
import { icone, iconeIlha } from '../core/icones.js';
import { segundosHoje, OPCOES_PAUSA_MOVIMENTO, pausaMovimentoMin, definirPausaMovimento } from '../core/descanso.js';
import { resumoSemana } from '../core/aprendizado.js';
import { contagem } from '../core/figurinhas.js';
import { DESENHOS } from '../dados/desenhos.js';
import { HISTORINHAS } from '../dados/historinhas.js';
import { MISSOES } from '../dados/juntinhos.js';
import { pacotes } from '../core/pacotes.js';
import { fase, paraBaixar, pesoDe, baixar } from '../dados/filmoteca.js';
import { flores } from '../core/diario.js';
import { carregarTodos, niveisDe } from '../jogos/registro.js';
import { secaoCreditos } from './creditos.js';
import { recadoFamilia } from './recado.js';

function secao(titulo, ...conteudo) {
  return el('section.pais-cartao.cartao', el('h2', titulo), ...conteudo);
}

function escolhas(opcoes, atual, aoEscolher) {
  const g = el('div.pais-escolhas');
  const desenhar = (valor) => [...g.children].forEach((b) => b.classList.toggle('ativa', b.dataset.valor === String(valor)));
  for (const o of opcoes) {
    const b = el('button.pais-opcao', { type: 'button', dados: { valor: String(o.valor) } }, o.rotulo);
    aoTocar(b, () => { aoEscolher(o.valor); desenhar(o.valor); });
    g.append(b);
  }
  desenhar(atual);
  return g;
}

function alternar(rotulo, ligado, aoMudar) {
  const b = el('button.pais-alternar', { type: 'button', role: 'switch', 'aria-checked': String(ligado) },
    el('span.pais-alternar-rotulo', rotulo), el('span.pais-chave', el('span.pais-chave-bola')));
  b.classList.toggle('ligado', ligado);
  aoTocar(b, () => {
    ligado = !ligado;
    b.classList.toggle('ligado', ligado);
    b.setAttribute('aria-checked', String(ligado));
    aoMudar(ligado);
  });
  return b;
}

const fmtMin = (s) => `${Math.floor(s / 60)} min`;

export default {
  async criar(params = {}) {
    const e = store.estado;
    const jogos = (await carregarTodos()).filter((j) => j.jogo);

    // ---- idade e nome ----
    const idade = secao('Idade da criança',
      el('p.pais-ajuda', 'Muda a dificuldade de todos os jogos. O progresso de cada faixa fica guardado.'),
      escolhas(CONFIG.faixas.map((f) => ({ valor: f.id, rotulo: f.rotulo })), e.perfil.faixa,
        (v) => { store.mudar((s) => { s.perfil.faixa = v; }, 'perfil'); desenharSemana(); desenharAprendeu(); }),
    );
    const campoNome = el('input.pais-nome', { type: 'text', maxlength: '20', placeholder: 'Nome (opcional)', value: e.perfil.nome || '', autocomplete: 'off' });
    campoNome.addEventListener('change', () => { store.mudar((s) => { s.perfil.nome = campoNome.value.trim().slice(0, 20); }, 'perfil'); desenharSemana(); });
    const nome = secao('Nome', el('p.pais-ajuda', 'Opcional. Aparece no balão da Ivy quando ela diz oi e no resumo da semana.'), campoNome);

    // ---- tempo ----
    const tempo = secao('Tempo por dia',
      el('p.pais-ajuda', `Hoje: ${fmtMin(segundosHoje())} de brincadeira. Ao acabar o tempo, a Ivy dá boa-noite e só um adulto libera mais.`),
      escolhas(CONFIG.opcoesLimiteMin.map((m) => ({ valor: m, rotulo: m ? `${m} min` : 'Sem limite' })), e.config.limiteMin,
        (v) => store.mudar((s) => { s.config.limiteMin = v; }, 'config')),
      el('h3.pais-sub', 'Pausa para se mexer'),
      el('p.pais-ajuda', 'Depois desse tempo de tela, ao terminar a rodada, a Ivy convida para 1 minutinho de movimento (dá para pular com "Depois").'),
      escolhas(OPCOES_PAUSA_MOVIMENTO.map((m) => ({ valor: m, rotulo: m ? `A cada ${m} min` : 'Desligada' })), pausaMovimentoMin(), definirPausaMovimento),
    );

    // ---- som ----
    const sons = secao('Som',
      el('div.pais-alternadores',
        alternar('Efeitos', e.config.som !== false, (v) => { store.mudar((s) => { s.config.som = v; }, 'config'); if (v) som.tocar('certo'); }),
        alternar('Música', e.config.musica !== false, (v) => { store.mudar((s) => { s.config.musica = v; }, 'config'); som.aplicarConfig(); }),
        alternar('Voz da Ivy e da turma', e.config.voz === true, (v) => { store.mudar((s) => { s.config.voz = v; }, 'config'); voz.parar(); if (v) voz.falar('Oi! Eu sou a Ivy!'); }),
      ),
      el('p.pais-ajuda', 'Com a voz desligada, a turma fala só pelos balões: leia em voz alta para quem ainda não lê.'),
    );

    // ---- idiomas (jogo "Viagem do Leleco") ----
    const idiomas = secao('Idiomas',
      el('p.pais-ajuda', 'Na ilha Idiomas, o Leleco ensina palavras em outra língua. Escolha qual (com "Os dois", as rodadas alternam).'),
      escolhas([{ valor: 'en', rotulo: 'Inglês' }, { valor: 'es', rotulo: 'Espanhol' }, { valor: 'ambos', rotulo: 'Os dois' }],
        ['en', 'es', 'ambos'].includes(e.config.idioma) ? e.config.idioma : 'en',
        (v) => store.mudar((s) => { s.config.idioma = v; }, 'config')),
      el('div.pais-alternadores',
        alternar('Ivy bilíngue', e.config.ivyBilingue === true, (v) => {
          store.mudar((s) => { s.config.ivyBilingue = v; }, 'config');
          voz.parar();
          if (v) {
            const l = store.estado.config.idioma === 'es' ? 'es' : 'en';
            voz.falar(l === 'es' ? '¡Muy bien!' : 'Very good!', { lang: l });
          }
        }),
      ),
      el('p.pais-ajuda', 'Com a Ivy bilíngue ligada, às vezes ela completa um elogio ou um oi no idioma escolhido ("Muito bem! Very good!"). No jogo Idiomas o Leleco fala sempre, mesmo com a voz desligada acima, porque ali o som faz parte da brincadeira.'),
    );
    idiomas.id = 'pais-idiomas';

    // ---- clube ----
    const retorno = params.secao === 'clube' ? pegarRetorno() : null;
    const comNiveis = jogos.filter((j) => j.jogo.tipo !== 'livre').length;
    const clubeCorpo = el('div.pais-clube');
    const dataBR = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const item = (ic, texto) => el('li', el('span.pais-lista-icone', { html: ic }), el('span', texto));
    function liberou() {
      desenharClube();
      if (!retorno?.item) return;
      // volta para onde a criança estava, com o item já aberto
      const c = camada(el('div.pais-liberado', el('h2', 'Tudo liberado!'), el('p', 'Voltando para a brincadeira…')), { fechavel: false });
      setTimeout(() => { c.fechar(); ir(retorno.item.nome, retorno.item.params || {}); }, 1300);
    }
    function desenharClube() {
      clubeCorpo.innerHTML = '';
      const c = store.estado.clube;
      if (simulado()) clubeCorpo.append(el('span.selo-simulacao', 'SIMULAÇÃO: nenhuma cobrança'));
      // estado atual
      if (c.assinatura) {
        const plano = CONFIG.planos.find((p) => p.id === c.assinatura.plano);
        clubeCorpo.append(el('p.pais-status.ativo', `Clube ativo desde ${dataBR(c.assinatura.desde)} (plano ${plano?.rotulo || c.assinatura.plano}). Tudo liberado.`));
      } else {
        clubeCorpo.append(el('p.pais-status', 'Agora: versão grátis.'));
      }
      // o que é grátis × o que o Clube libera
      clubeCorpo.append(el('div.pais-comparar',
        el('div.pais-coluna', el('h3', 'Grátis'), el('ul.pais-lista',
          item(icone('ok'), `Os ${CONFIG.niveisGratis} primeiros níveis de cada jogo`),
          item(iconeIlha('colorir'), `${quantosGratis('colorir')} páginas de colorir`),
          item(iconeIlha('desenhar'), `Desenhar com ${quantosGratis('pincel')} pincéis e ${quantosGratis('carimbo')} carimbos`),
          item(iconeIlha('historinhas'), `${quantosGratis('historinha')} historinhas e todas as missões Juntinhos`),
          item(iconeIlha('cineminha'), `Os ${DESENHOS.length} desenhos do Cineminha`),
          item(icone('bau'), 'Aventura do dia, álbum, jardim e galeria'),
        )),
        el('div.pais-coluna.clube', el('h3', 'Clube da Ivy'), el('ul.pais-lista',
          item(icone('estrela'), `Todos os níveis dos ${comNiveis} jogos de níveis`),
          item(iconeIlha('colorir'), 'Todas as páginas de colorir'),
          item(iconeIlha('desenhar'), 'Todos os pincéis e carimbos'),
          item(iconeIlha('historinhas'), `As ${HISTORINHAS.length} historinhas`),
          item(icone('bau'), 'Aventura do dia com novidades de todos os níveis'),
        )),
      ));
      clubeCorpo.append(el('p.pais-ajuda', 'O Mundo da Ivy não tem anúncios, nem na versão grátis.'));
      if (c.assinatura) {
        clubeCorpo.append(el('div.linha-botoes.pais-clube-botoes',
          botao({ texto: 'Cancelar assinatura (simulação)', classe: 'branco pequeno', aoTocar: async () => {
            const ok = await perguntar({ titulo: 'Cancelar assinatura?', texto: 'Os itens do Clube voltam a ficar com cadeado. O progresso continua guardado.',
              botoes: [{ texto: 'Cancelar assinatura', valor: true, classe: 'coral' }, { texto: 'Manter', valor: false, classe: 'grama' }] });
            if (ok) { await cancelarAssinatura(); desenharClube(); }
          } })));
        return;
      }
      // planos
      clubeCorpo.append(el('div.pais-planos', CONFIG.planos.map((p) => {
        const b = el('button.pais-plano-cartao', { type: 'button', dados: { plano: p.id } },
          p.teste ? el('span.pais-plano-selo', p.teste) : null,
          el('span.pais-plano-nome', p.rotulo),
          el('span.pais-plano-preco', p.curto || p.preco),
          p.destaque ? el('span.pais-plano-destaque', p.destaque) : null,
          p.exemplo ? el('span.pais-plano-exemplo', 'preço de exemplo') : null,
        );
        aoTocar(b, async () => { if (await assinar(p.id)) liberou(); });
        return b;
      })));
      clubeCorpo.append(el('div.linha-botoes.pais-clube-botoes',
        botao({ texto: 'Restaurar compras', classe: 'branco pequeno pais-restaurar', aoTocar: async () => {
          const ok = await restaurarCompras();
          if (ok) liberou();
          else perguntar({ titulo: 'Nenhuma assinatura encontrada', texto: 'Não achamos uma assinatura ativa nesta conta da loja (simulação).', botoes: [{ texto: 'OK', valor: true, classe: 'grama' }] });
        } })));
    }
    desenharClube();
    const clube = secao('Clube da Ivy', clubeCorpo);
    clube.id = 'pais-clube';

    // ---- esta semana: o que aprendeu, o que treina e uma ideia para fazer junto ----
    const semana = secao('Esta semana');
    semana.id = 'pais-semana';
    function desenharSemana() {
      const r = resumoSemana(store.faixa() ?? 0);
      const quem = store.estado.perfil.nome || 'A criança';
      const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
      const bloco = (titulo, ...conteudo) => el('div.pais-semana-bloco', el('h3.pais-sub', titulo), ...conteudo);
      const junto = el('div.pais-junto', el('h3.pais-sub', 'Para fazer junto hoje'), el('p', r.junto), el('p.pais-ajuda', 'Longe da tela, em cinco minutinhos.'));
      // o que fizeram em dupla nos últimos 7 dias
      const desde = new Date(Date.parse(`${hojeISO()}T12:00:00Z`) - 6 * 86400000).toISOString().slice(0, 10);
      const naSemana = (dias) => Object.entries(dias).filter(([d]) => d >= desde && d <= hojeISO()).sort().map(([, id]) => id);
      const missoes = [...new Set(naSemana(store.estado.juntinhos.feitas))].map((id) => MISSOES.find((m) => m.id === id)?.nome).filter(Boolean);
      const livros = [...new Set(naSemana(store.estado.historinhas.dias))].map((id) => HISTORINHAS.find((h) => h.id === id)?.nome).filter(Boolean);
      const emDupla = !missoes.length && !livros.length ? [] : [el('div.pais-semana-bloco.pais-dupla', el('h3.pais-sub', 'Vocês fizeram juntos'), el('ul.pais-semana-lista.bem',
        missoes.length ? el('li', `${missoes.length === 1 ? 'Missão' : 'Missões'}: ${missoes.join(', ')}.`) : null,
        livros.length ? el('li', `${livros.length === 1 ? 'Historinha ouvida' : 'Historinhas ouvidas'}: ${livros.join(', ')}`) : null))];
      if (!r.rodadas) {
        semana.replaceChildren(semana.firstChild, ...emDupla,
          el('p.pais-ajuda', 'Depois das primeiras brincadeiras, aqui aparece o que a criança aprendeu e o que está treinando.'), junto);
        return;
      }
      const tempo = r.minutos ? ` (${r.minutos} min)` : '';
      semana.replaceChildren(semana.firstChild,
        el('p.pais-semana-frase', `${quem} brincou em ${plural(r.dias, 'dia', 'dias')}${tempo} e completou ${plural(r.rodadas, 'brincadeira', 'brincadeiras')}.`),
        ...(r.vaiBem.length ? [bloco('Já faz bem', el('ul.pais-semana-lista.bem', r.vaiBem.map((x) => el('li', x.texto, el('span.pais-semana-conta', `acertou de primeira ${x.certas} das últimas ${x.total}`)))))] : []),
        ...(r.treinando.length ? [bloco('Está treinando', el('ul.pais-semana-lista', r.treinando.map((x) => el('li', x.texto))),
          el('p.pais-ajuda', 'Errar faz parte: isso volta nas próximas aventuras do dia.'))] : []),
        ...(!r.vaiBem.length && !r.treinando.length ? [el('p.pais-ajuda', 'Mais algumas rodadas de Letras, Números, Bichos ou Idiomas e já dá para dizer o que vai bem.')] : []),
        ...emDupla,
        ...(r.praticou.length ? [el('p.pais-texto', `Também praticou: ${r.praticou.join('; ')}.`)] : []),
        junto);
    }
    desenharSemana();

    // ---- caminho dos jogos (refeito ao trocar a idade) ----
    const aprendeu = secao('Caminho nos jogos');
    aprendeu.classList.add('fechado');
    const verCaminho = botao({ texto: 'Ver cada jogo', classe: 'branco pequeno pais-ver-caminho', aoTocar: () => {
      const fechado = aprendeu.classList.toggle('fechado');
      verCaminho.querySelector('span').replaceChildren(fechado ? 'Ver cada jogo' : 'Fechar');
    } });
    function desenharAprendeu() {
      const faixa = store.faixa() ?? 0;
      const linhas = jogos.filter((j) => j.jogo.tipo !== 'livre').map(({ id, nome, jogo }) => {
        const todos = niveisDe(jogo, faixa);
        const niveis = todos.filter((n) => !n.surpresa);
        const feitosTodos = todos.filter((n) => store.estrelas(id, faixa, n.id) > 0);
        const feitos = feitosTodos.filter((n) => !n.surpresa);
        const surpresas = feitosTodos.length - feitos.length;
        const estrelas = feitosTodos.reduce((s, n) => s + store.estrelas(id, faixa, n.id), 0);
        const ultimo = feitosTodos[feitosTodos.length - 1];
        return el('div.pais-aprendeu',
          el('div.pais-aprendeu-nome', jogo.nome || nome),
          el('div.pais-barra', el('div.pais-barra-cheia', { estilo: { width: `${niveis.length ? (feitos.length / niveis.length) * 100 : 0}%`, background: jogo.cor } })),
          el('div.pais-aprendeu-texto', feitos.length
            ? `${feitos.length} de ${niveis.length} níveis${surpresas ? ` e mais ${surpresas} ${surpresas === 1 ? 'fase surpresa' : 'fases surpresa'}` : ''} · ${estrelas} estrelas · último: ${ultimo.nome || ultimo.id}`
            : 'Ainda não jogou nesta faixa.'),
        );
      });
      const { obtidas, total } = contagem();
      aprendeu.replaceChildren(aprendeu.firstChild, el('p.pais-ajuda', `Figurinhas: ${obtidas} de ${total}. Flores no jardim: ${flores().length}. Desenhos vistos no Cineminha: ${DESENHOS.filter((d) => store.estado.cineminha.vistos[d.id]).length} de ${DESENHOS.length}.`),
        verCaminho, el('div.pais-caminho', ...linhas));
    }
    desenharAprendeu();

    // ---- desenhos do Cineminha guardados no aparelho ----
    const cartaoDesenhos = secao('Desenhos do Cineminha');
    cartaoDesenhos.id = 'pais-desenhos';
    let baixandoTodos = false, avisoDesenhos = '';
    const MOTIVOS = {
      'sem-internet': 'Sem internet agora. Os desenhos já baixados continuam funcionando.',
      'sem-wifi': 'Este aparelho está na internet do celular. Conecte ao Wi-Fi ou desligue "Baixar só no Wi-Fi".',
      'sem-espaco': 'Falta espaço no aparelho. Libere um pouco e tente de novo.',
      erro: 'Não deu certo agora. Tente de novo daqui a pouco.',
    };
    const mb = (b) => `${Math.max(1, Math.round(b / 1e6))} MB`;
    const linhaDesenhos = el('p.pais-texto'), barraDesenhos = el('div.pais-barra-cheia', { estilo: { background: 'var(--grama)' } });
    const caixaBarra = el('div.pais-barra', barraDesenhos), recado = el('p.pais-status', { 'aria-live': 'polite' }), botoesDesenhos = el('div.linha-botoes');
    cartaoDesenhos.append(
      el('p.pais-ajuda', 'Alguns desenhos vêm no app; os outros são baixados quando a criança abre e ficam guardados para ver sem internet.'),
      linhaDesenhos, caixaBarra, recado, botoesDesenhos,
      el('div.pais-alternadores', alternar('Baixar só no Wi-Fi', e.config.soWifi !== false, (v) => { store.mudar((s) => { s.config.soWifi = v; }, 'config'); avisoDesenhos = ''; desenharDesenhos(); })),
    );
    async function baixarTodos() {
      if (baixandoTodos) return;
      baixandoTodos = true; avisoDesenhos = ''; desenharDesenhos();
      for (const d of paraBaixar()) {
        if (!baixandoTodos) break;
        const r = await baixar(d);
        if (!r.ok) { avisoDesenhos = MOTIVOS[r.motivo] || ''; break; }
      }
      baixandoTodos = false; desenharDesenhos();
    }
    function pararDesenhos() { baixandoTodos = false; paraBaixar().forEach((d) => pacotes.parar(d.id)); }
    let botoesDe = '';
    function desenharDesenhos() {
      const lista = paraBaixar(), prontos = lista.filter((d) => fase(d) === 'guardado');
      const faltam = lista.filter((d) => fase(d) !== 'guardado'), soma = (l) => l.reduce((s, d) => s + pesoDe(d), 0);
      cartaoDesenhos.hidden = !lista.length;
      linhaDesenhos.textContent = `${DESENHOS.length - faltam.length} de ${DESENHOS.length} desenhos prontos para ver sem internet${prontos.length ? ` (${mb(soma(prontos))} baixados)` : ''}.`;
      const andando = lista.some((d) => fase(d) === 'baixando');
      caixaBarra.hidden = !andando && !baixandoTodos;
      barraDesenhos.style.width = `${(lista.reduce((s, d) => s + pesoDe(d) * pacotes.progresso(d.id), 0) / (soma(lista) || 1)) * 100}%`;
      recado.textContent = avisoDesenhos; recado.hidden = !avisoDesenhos;
      // os botões só são refeitos quando mudam (o progresso avisa muitas vezes por segundo)
      const quais = `${andando || baixandoTodos}|${faltam.length}|${prontos.length}`;
      if (quais === botoesDe) return;
      botoesDe = quais;
      botoesDesenhos.replaceChildren(...[
        andando || baixandoTodos ? botao({ texto: 'Parar', classe: 'branco pequeno pais-des-parar', aoTocar: pararDesenhos })
          : faltam.length ? botao({ texto: `Baixar todos (${mb(soma(faltam))})`, classe: 'grama pequeno pais-des-todos', aoTocar: baixarTodos }) : null,
        prontos.length && !andando && !baixandoTodos ? botao({ texto: 'Apagar os baixados', classe: 'branco pequeno pais-des-apagar', aoTocar: async () => {
          const ok = await perguntar({ titulo: 'Apagar os desenhos baixados?', texto: `Libera ${mb(soma(prontos))}. Dá para baixar de novo quando quiser.`,
            botoes: [{ texto: 'Apagar', valor: true, classe: 'coral' }, { texto: 'Manter', valor: false, classe: 'grama' }] });
          if (ok) pacotes.apagar(prontos.map((d) => d.id));
        } }) : null].filter(Boolean));
    }
    const largarPacotes = pacotes.ouvir(desenharDesenhos);
    await pacotes.preparar();
    desenharDesenhos();

    // ---- zerar ----
    const zerar = secao('Zerar progresso',
      el('p.pais-ajuda', 'Apaga estrelas, figurinhas, jardim, desenhos da galeria, dados dos jogos e configurações deste aparelho. Uma assinatura continua na conta da loja (use "Restaurar compras").'),
      botao({ texto: 'Zerar tudo', classe: 'coral pequeno', aoTocar: async () => {
        const ok = await perguntar({ titulo: 'Zerar todo o progresso?', texto: 'Isso não pode ser desfeito.',
          botoes: [{ texto: 'Zerar', valor: true, classe: 'coral' }, { texto: 'Cancelar', valor: false, classe: 'grama' }] });
        if (ok) { store.zerar(); ir('boasvindas'); }
      } }),
    );

    const privacidade = secao('Privacidade',
      el('p.pais-texto', 'O Mundo da Ivy não tem login, não coleta dados e não envia nada sobre a criança. O progresso fica guardado neste aparelho; se o backup do aparelho estiver ligado, uma cópia pode ir para a conta Google ou Apple da família. A internet é usada só para baixar desenhos do Cineminha, de um servidor na Cloudflare, que, como em todo download, recebe o endereço de internet do aparelho. Não há links externos nem compras fora desta área protegida.'),
      el('p.pais-versao', `${CONFIG.nome} · versão ${CONFIG.versao}`),
    );

    // ---- faltou espaço e desenhos antigos da Galeria saíram para o progresso caber: conta uma vez ----
    const trocadas = store.estado.obrasTrocadas || 0;
    const avisos = !trocadas ? [] : [secao('Pouco espaço no aparelho',
      el('p.pais-texto', `Para não perder o progresso, ${trocadas === 1 ? 'o desenho mais antigo da Galeria foi apagado' : `os ${trocadas} desenhos mais antigos da Galeria foram apagados`}. Liberar espaço no aparelho evita que isso se repita.`))];
    if (trocadas) store.mudar((s) => { s.obrasTrocadas = 0; }, 'config');

    const comoFunciona = secao('Como funciona',
      el('p.pais-ajuda', 'O recado que aparece na primeira abertura: tempo por dia, resumo da semana e o que fica com os adultos.'),
      botao({ texto: 'Ler de novo', classe: 'branco pequeno pais-recado', aoTocar: () => recadoFamilia() }));

    // ---- atalhos: no celular a página é comprida ----
    const atalhos = el('nav.pais-atalhos', { 'aria-label': 'Ir para' },
      [['Semana', semana], ['Clube', clube], ['Tempo', tempo], ['Idade', idade], ['Som', sons], ['Idiomas', idiomas]].map(([texto, alvo]) => {
        const b = el('button.pais-opcao', { type: 'button' }, texto);
        aoTocar(b, () => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        return b;
      }));

    // veio de um cadeado: o Voltar leva de volta para onde a criança estava
    const sair = () => (params.volta ? ir(params.volta.nome, params.volta.params || {}) : retorno?.onde ? ir(retorno.onde.nome, retorno.onde.params || {}) : ir('casa'));
    const voltar = botao({ icone: 'casa', classe: 'redondo rosa', rotulo: 'Voltar para a casa', aoTocar: sair });
    const area = el('div.pais-area.rolavel', atalhos, el('div.pais-colunas', ...avisos, semana, clube, tempo, idade, nome, aprendeu, sons, cartaoDesenhos, idiomas, comoFunciona, zerar, privacidade, secaoCreditos()));
    const tela = el('div.pais',
      el('div.barra-tela', voltar, el('h1.titulo-tela', 'Área dos pais')),
      area,
    );

    return {
      el: tela,
      voltar: sair,
      destruir() { largarPacotes(); baixandoTodos = false; },
      aoMostrar() {
        som.musica(false);
        const alvo = { clube, desenhos: cartaoDesenhos }[params.secao];
        if (alvo) setTimeout(() => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
      },
    };
  },
};
