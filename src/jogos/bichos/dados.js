// Fichas dos bichos do jogo Bichos: fatos conferidos, escritos para crianças de 3 a 8 anos.
// Regra: na dúvida, o campo fica vazio (null) e o bicho não entra naquela brincadeira.
//
// FICHAS[nome] = {
//   classe:  'mamifero' | 'ave' | 'peixe' | 'inseto' | 'reptil' | 'anfibio' | 'outro'
//   move:    'anda' | 'voa' | 'nada' | null   (só quando é o jeito principal e sem ambiguidade)
//   patas:   2 | 4 | 6 | null                  (só quando a figura mostra e não há dúvida)
//   come:    'plantas' | 'carne' | null        (só herbívoros e carnívoros claros)
//   mora:    'fazenda' | 'mar' | 'floresta' | 'gelo' | 'savana' | null  (para "Onde mora?")
//   moraTambem: outra casa que também vale (pinguim e foca vivem no gelo e nadam no mar)
//   som:     onomatopeia inconfundível | null  (para "Quem faz...?"; o som sintetizado fica em sons.js)
//   sombra:  true se a silhueta da figura é reconhecível (figuras só de rosto ficam de fora)
//   espia:   true se um pedacinho de cima (orelha, chifre, crista) já dá pista no esconde-esconde
//   fato:    o que a Ivy ensina ao acertar: UMA frase curta (≤ ~45 letras), falada sem segurar o jogo
//   dicas:   chaves de PISTAS para o "Quem sou eu?", da mais difícil para a mais fácil
//   curiosidade: explicação curta dos casos que enganam (baleia, pinguim, morcego...)
// }
// Os nomes são os da arte (src/dados/arte.js); rótulo e artigo (o gênero) vêm de lá.

export const FICHAS = {
  // ---------------- fazenda ----------------
  vaca: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'fazenda', som: 'muuu', sombra: true, espia: true,
    fato: 'A vaca dá leite!',
    dicas: ['capim', 'daLeite', 'somMuuu'],
  },
  porco: {
    classe: 'mamifero', move: 'anda', patas: 4, come: null, mora: 'fazenda', som: 'óinc óinc', sombra: true, espia: true,
    fato: 'O porco rola na lama para se refrescar!',
    dicas: ['lama', 'focinho', 'somOinc'],
  },
  cavalo: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'fazenda', som: 'hiiii', sombra: true, espia: true,
    fato: 'O cavalo consegue dormir em pé!',
    dicas: ['crina', 'montaria', 'correRapido'],
  },
  ovelha: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'fazenda', som: 'béé', sombra: true, espia: true,
    fato: 'Do pelo da ovelha fazem a lã!',
    dicas: ['fofinho', 'la', 'somBee'],
  },
  cabra: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'fazenda', som: null, sombra: true, espia: true,
    fato: 'A cabra adora subir nas pedras!',
    dicas: ['barbicha', 'pedras'],
  },
  galo: {
    classe: 'ave', move: null, patas: 2, come: null, mora: 'fazenda', som: 'cocoricó', sombra: true, espia: true,
    fato: 'O galo canta quando o sol nasce!',
    dicas: ['crista', 'cantaCedo', 'somCocorico'],
  },
  galinha: {
    classe: 'ave', move: null, patas: null, come: null, mora: 'fazenda', som: null, sombra: false, espia: true,
    fato: 'A galinha bota ovos!',
    dicas: ['botaOvos', 'cisca'],
  },
  pintinho: {
    classe: 'ave', move: null, patas: null, come: null, mora: 'fazenda', som: 'piu piu', sombra: true, espia: false,
    fato: 'O pintinho nasce de um ovo!',
    dicas: ['amarelinho', 'nasceOvo', 'somPiu'],
  },
  pato: {
    classe: 'ave', move: null, patas: null, come: null, mora: 'fazenda', som: 'quá quá', sombra: true, espia: true,
    fato: 'O pato tem pés de remo para nadar!',
    dicas: ['bicoAchatado', 'nadaLago', 'somQua'],
  },
  peru: {
    classe: 'ave', move: null, patas: null, come: null, mora: 'fazenda', som: 'glu glu', sombra: true, espia: false,
    fato: 'O peru abre o rabo como um leque!',
    dicas: ['leque', 'somGlu'],
  },
  cachorro: {
    classe: 'mamifero', move: 'anda', patas: 4, come: null, mora: null, som: 'au au', sombra: true, espia: true,
    fato: 'O cachorro abana o rabo quando está feliz!',
    dicas: ['abanaRabo', 'osso', 'somAu'],
  },
  gato: {
    classe: 'mamifero', move: 'anda', patas: 4, come: null, mora: null, som: 'miau', sombra: true, espia: true,
    fato: 'O gato anda sem fazer barulho!',
    dicas: ['bigodes', 'novelo', 'somMiau'],
  },
  coelho: {
    classe: 'mamifero', move: null, patas: null, come: 'plantas', mora: null, som: null, sombra: true, espia: true,
    fato: 'O coelho anda pulando!',
    dicas: ['orelhasCompridas', 'andaPulando', 'cenoura'],
  },
  rato: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: null, som: null, sombra: true, espia: true,
    fato: 'O rato tem um rabo bem fininho!',
    dicas: ['pequenininho', 'raboFino'],
  },

  // ---------------- floresta ----------------
  macaco: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'floresta', som: 'u-u á-á', sombra: true, espia: true,
    fato: 'O macaco pula de galho em galho!',
    dicas: ['galhoEmGalho', 'raboComprido', 'banana'],
  },
  gorila: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'floresta', som: null, sombra: true, espia: true,
    fato: 'O gorila é o maior macaco do mundo!',
    dicas: ['maiorMacaco', 'batePeito'],
  },
  preguica: {
    classe: 'mamifero', move: null, patas: null, come: 'plantas', mora: 'floresta', som: null, sombra: true, espia: false,
    fato: 'A preguiça dorme pendurada na árvore!',
    dicas: ['devagarzinho', 'penduradaArvore'],
  },
  papagaio: {
    classe: 'ave', move: 'voa', patas: 2, come: null, mora: 'floresta', som: 'currupaco', sombra: true, espia: true,
    fato: 'O papagaio imita a nossa voz!',
    dicas: ['penasColoridas', 'imitaVoz', 'arvoreEmArvore'],
  },
  onca: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'carne', mora: 'floresta', som: null, sombra: true, espia: false,
    fato: 'A onça-pintada nada muito bem!',
    dicas: ['pintasPretas', 'cacaFloresta'],
  },
  coruja: {
    classe: 'ave', move: 'voa', patas: 2, come: 'carne', mora: 'floresta', som: 'uhu', sombra: true, sombraAlvo: false, espia: true,
    fato: 'A coruja fica acordada de noite!',
    dicas: ['acordadaNoite', 'olhosGrandes', 'somUhu'],
  },
  esquilo: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'floresta', som: null, sombra: true, espia: true,
    fato: 'O esquilo guarda nozes para depois!',
    dicas: ['raboPeludo', 'nozes'],
  },
  urso: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'floresta', som: null, sombra: false, espia: true,
    fato: 'O urso adora mel!',
    dicas: ['dormeFrio', 'grandePeludo', 'mel'],
  },
  cervo: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'floresta', som: null, sombra: true, espia: true,
    fato: 'Os chifres do cervo parecem galhos!',
    dicas: ['chifresGalhos', 'folhasCapim'],
  },
  lobo: {
    classe: 'mamifero', move: null, patas: null, come: 'carne', mora: 'floresta', som: 'auuuu', sombra: false, espia: true,
    fato: 'O lobo uiva para chamar a família!',
    dicas: ['cachorroGrande', 'uiva'],
  },
  morcego: {
    classe: 'mamifero', move: 'voa', patas: null, come: null, mora: 'floresta', som: null, sombra: true, espia: false,
    fato: 'O morcego dorme de cabeça para baixo!',
    dicas: ['cabecaBaixo', 'voaNoite', 'mamiferoAsas'],
    curiosidade: 'O morcego voa, mas é mamífero!',
  },
  raposa: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'floresta', som: null, sombra: false, espia: true,
    fato: 'A raposa tem orelhas pontudas!',
    dicas: ['orelhasPontudas', 'peloLaranja'],
  },
  sapo: {
    classe: 'anfibio', move: null, patas: null, come: null, mora: null, som: 'croac', sombra: false, espia: true,
    fato: 'O sapo pega insetos com a língua!',
    dicas: ['linguaInsetos', 'puloAlto', 'somCroac'],
    curiosidade: 'O sapo não é réptil: é anfíbio!',
  },
  cobra: {
    classe: 'reptil', move: null, patas: null, come: 'carne', mora: null, som: 'ssss', sombra: true, espia: false,
    fato: 'A cobra não tem patas: ela rasteja!',
    dicas: ['semPatas', 'arrasta', 'somSsss'],
  },
  jacare: {
    classe: 'reptil', move: null, patas: null, come: 'carne', mora: null, som: null, sombra: true, espia: false,
    fato: 'O jacaré tem muitos dentes!',
    dicas: ['escamasDuras', 'rioLago', 'dentes'],
  },
  tartaruga: {
    classe: 'reptil', move: null, patas: null, come: null, mora: null, som: null, sombra: true, espia: false,
    fato: 'A tartaruga carrega o casco nas costas!',
    dicas: ['escondeMedo', 'andaDevagar', 'casco'],
  },
  lagartixa: {
    classe: 'reptil', move: null, patas: null, come: null, mora: null, som: null, sombra: true, espia: false,
    fato: 'A lagartixa sobe pelas paredes!',
    dicas: ['paredes', 'comeInsetos'],
  },

  // ---------------- savana e outros lugares ----------------
  leao: {
    classe: 'mamifero', move: 'anda', patas: null, come: 'carne', mora: 'savana', som: 'GRRR', sombra: false, espia: true,
    fato: 'O leão é chamado de rei dos bichos!',
    dicas: ['rei', 'juba', 'somGrrr'],
  },
  tigre: {
    classe: 'mamifero', move: null, patas: null, come: 'carne', mora: null, som: null, sombra: false, espia: true,
    fato: 'O tigre tem listras e adora nadar!',
    dicas: ['listrasPretas', 'gatao'],
  },
  elefante: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'savana', som: null, sombra: true, espia: true,
    fato: 'O elefante bebe água com a tromba!',
    dicas: ['maiorTerra', 'orelhasEnormes', 'tromba'],
  },
  girafa: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'savana', som: null, sombra: true, espia: true,
    fato: 'A girafa é o bicho mais alto do mundo!',
    dicas: ['folhasAlto', 'peloManchas', 'pescoco'],
  },
  zebra: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: 'savana', som: null, sombra: true, espia: true,
    fato: 'Cada zebra tem listras diferentes!',
    dicas: ['comoCapim', 'pareceCavalo', 'listradaPB'],
  },
  rinoceronte: {
    classe: 'mamifero', move: 'anda', patas: null, come: 'plantas', mora: 'savana', som: null, sombra: true, espia: true,
    fato: 'O rinoceronte tem chifre no nariz!',
    dicas: ['peleCinza', 'chifreNariz'],
  },
  hipopotamo: {
    classe: 'mamifero', move: null, patas: null, come: 'plantas', mora: 'savana', som: null, sombra: true, espia: true,
    fato: 'O hipopótamo adora ficar na água!',
    dicas: ['diaNoRio', 'bocaEnorme'],
  },
  camelo: {
    classe: 'mamifero', move: 'anda', patas: 4, come: 'plantas', mora: null, som: null, sombra: true, espia: true,
    fato: 'O camelo aguenta dias sem beber água!',
    dicas: ['deserto', 'semBeber', 'corcovas'],
  },
  canguru: {
    classe: 'mamifero', move: null, patas: null, come: 'plantas', mora: null, som: null, sombra: true, sombraAlvo: false, espia: true,
    fato: 'O canguru leva o filhote numa bolsa!',
    dicas: ['pernasTras', 'bolsa'],
  },
  coala: {
    classe: 'mamifero', move: null, patas: null, come: 'plantas', mora: 'floresta', som: null, sombra: false, espia: true,
    fato: 'O coala come folhas de eucalipto!',
    dicas: ['abracado', 'eucalipto'],
  },
  panda: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'floresta', som: null, sombra: false, espia: true,
    fato: 'O panda come bambu o dia inteiro!',
    dicas: ['pretoBrancoPeludo', 'bambu'],
  },
  flamingo: {
    classe: 'ave', move: null, patas: 2, come: null, mora: null, som: null, sombra: true, espia: true,
    fato: 'O flamingo fica numa perna só!',
    dicas: ['umaPerna', 'corDeRosa'],
  },
  pavao: {
    classe: 'ave', move: null, patas: null, come: null, mora: null, som: null, sombra: true, espia: true,
    fato: 'As penas do pavão parecem ter olhos!',
    dicas: ['penasOlhos', 'lequeColorido'],
  },
  aguia: {
    classe: 'ave', move: 'voa', patas: null, come: 'carne', mora: null, som: null, sombra: true, espia: true,
    fato: 'A águia enxerga muito longe!',
    dicas: ['garrasBico', 'enxergaLonge', 'voaAlto'],
  },
  passarinho: {
    classe: 'ave', move: 'voa', patas: 2, come: null, mora: 'floresta', som: null, sombra: true, espia: true,
    fato: 'O passarinho faz ninho nas árvores!',
    dicas: ['ninho', 'asasPenas'],
  },
  ourico: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: null, som: null, sombra: true, espia: true,
    fato: 'O ouriço vira uma bolinha de espinhos!',
    dicas: ['espinhosCostas', 'viraBolinha'],
  },

  // ---------------- mar e gelo ----------------
  peixe: {
    classe: 'peixe', move: 'nada', patas: null, come: null, mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'O peixe respira debaixo da água!',
    dicas: ['respiraAgua', 'nadadeirasEscamas'],
  },
  baleia: {
    classe: 'mamifero', move: 'nada', patas: null, come: null, mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'A baleia solta um jato de água!',
    dicas: ['respiraAr', 'jatoAgua', 'enormeMar'],
    curiosidade: 'A baleia mora no mar, mas é mamífero!',
  },
  golfinho: {
    classe: 'mamifero', move: 'nada', patas: null, come: null, mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'O golfinho adora pular fora da água!',
    dicas: ['esperto', 'marRespiraAr', 'pulaAgua'],
    curiosidade: 'O golfinho é mamífero: ele respira ar!',
  },
  tubarao: {
    classe: 'peixe', move: 'nada', patas: null, come: 'carne', mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'O tubarão troca de dentes a vida toda!',
    dicas: ['peixeGrandao', 'dentesAfiados'],
  },
  baiacu: {
    classe: 'peixe', move: 'nada', patas: null, come: null, mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'O baiacu incha como uma bola!',
    dicas: ['espinhos', 'ficaRedondo'],
  },
  polvo: {
    classe: 'outro', move: 'nada', patas: null, come: null, mora: 'mar', som: null, sombra: true, sombraAlvo: false, espia: false,
    fato: 'O polvo tem oito braços!',
    dicas: ['tinta', 'oitoBracos'],
  },
  caranguejo: {
    classe: 'outro', move: null, patas: null, come: null, mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'O caranguejo anda de lado!',
    dicas: ['duasGarras', 'andaDeLado'],
  },
  'agua-viva': {
    classe: 'outro', move: 'nada', patas: null, come: null, mora: 'mar', som: null, sombra: true, espia: false,
    fato: 'A água-viva não tem ossos!',
    dicas: ['semOssos', 'molinha'],
  },
  pinguim: {
    classe: 'ave', move: null, patas: 2, come: null, mora: 'gelo', moraTambem: 'mar', som: null, sombra: true, espia: true,
    fato: 'O pinguim não voa, mas nada muito bem!',
    dicas: ['marGelado', 'aveNaoVoa', 'pretoBranco'],
    curiosidade: 'O pinguim é ave, mas usa as asas para nadar!',
  },
  foca: {
    classe: 'mamifero', move: null, patas: null, come: null, mora: 'gelo', moraTambem: 'mar', som: null, sombra: true, sombraAlvo: false, espia: false,
    fato: 'A gordura da foca protege do frio!',
    dicas: ['bigodesNadadeiras', 'nadaMarGelado'],
  },
  'urso-polar': {
    classe: 'mamifero', move: null, patas: null, come: 'carne', mora: 'gelo', som: null, sombra: false, espia: true,
    fato: 'O urso-polar tem pelo branquinho!',
    dicas: ['geloNada', 'peloBranco'],
  },

  // ---------------- jardim (bichinhos) ----------------
  abelha: {
    classe: 'inseto', move: 'voa', patas: 6, come: null, mora: null, som: 'bzzz', sombra: true, espia: true,
    fato: 'A abelha faz mel com as flores!',
    dicas: ['visitaFlores', 'fazMel', 'somBzzz'],
  },
  borboleta: {
    classe: 'inseto', move: 'voa', patas: null, come: null, mora: null, som: null, sombra: true, espia: true,
    fato: 'A borboleta já foi uma lagarta!',
    dicas: ['eraLagarta', 'asasColoridas'],
  },
  joaninha: {
    classe: 'inseto', move: null, patas: 6, come: null, mora: null, som: null, sombra: true, espia: true,
    fato: 'A joaninha tem bolinhas nas asas!',
    dicas: ['insetoPequeno', 'vermelhaBolinhas'],
  },
  formiga: {
    classe: 'inseto', move: 'anda', patas: 6, come: null, mora: null, som: null, sombra: true, espia: false,
    fato: 'A formiga carrega coisas bem pesadas!',
    dicas: ['formigueiro', 'trabalhaMuito', 'carregaFolhas'],
  },
  grilo: {
    classe: 'inseto', move: null, patas: 6, come: null, mora: null, som: 'cri cri', sombra: true, espia: false,
    fato: 'O grilo canta esfregando as asas!',
    dicas: ['pulaMuito', 'somCriCri'],
  },
  aranha: {
    classe: 'outro', move: 'anda', patas: null, come: 'carne', mora: null, som: null, sombra: true, espia: false,
    fato: 'A aranha faz teias!',
    dicas: ['oitoPatas', 'teias'],
    curiosidade: 'A aranha tem oito patas: não é inseto!',
  },
  caracol: {
    classe: 'outro', move: null, patas: null, come: 'plantas', mora: null, som: null, sombra: true, espia: false,
    fato: 'O caracol carrega uma concha!',
    dicas: ['rastro', 'concha'],
  },
  minhoca: {
    classe: 'outro', move: null, patas: null, come: null, mora: null, som: null, sombra: true, espia: false,
    fato: 'A minhoca vive embaixo da terra!',
    dicas: ['semPatasOlhos', 'embaixoTerra'],
  },
};

// ---------------- pistas do "Quem sou eu?" ----------------
// Cada pista é um atributo: o texto que a Ivy fala, um ícone (nome de arte ou 'svg:<ícone de cenarios.js>')
// e `vale`: TODOS os outros bichos para quem a frase também seria verdade (na dúvida, entra: é mais seguro).
// Quem tem a pista em `dicas` já vale. '@ave', '@inseto'... incluem a classe inteira.
// Na geração, uma opção errada nunca pode satisfazer todas as pistas mostradas (ver mecanicas.js).
const OVIPAROS = '@ave @reptil @peixe @inseto sapo aranha caracol polvo caranguejo minhoca';
const CAPIM = 'vaca cavalo ovelha cabra zebra cervo hipopotamo rinoceronte canguru coelho camelo elefante girafa';

export const PISTAS = {
  capim: { t: 'Eu como capim o dia todo.', ico: 'folha', vale: CAPIM },
  daLeite: { t: 'Eu dou leite.', ico: 'leite', vale: 'cabra ovelha camelo cavalo' },
  somMuuu: { t: 'Eu faço muuu!', ico: 'nota-musical', vale: '' },
  lama: { t: 'Adoro rolar na lama.', ico: 'svg:nada', vale: 'hipopotamo rinoceronte elefante' },
  focinho: { t: 'Meu focinho é redondo.', ico: 'bola', vale: '' },
  somOinc: { t: 'Eu faço óinc óinc!', ico: 'nota-musical', vale: '' },
  crina: { t: 'Tenho crina e um rabo comprido.', ico: 'pincel', vale: 'zebra leao' },
  montaria: { t: 'As pessoas andam montadas em mim.', ico: 'coroa', vale: 'camelo elefante' },
  correRapido: { t: 'Eu corro muito rápido.', ico: 'foguete', vale: 'zebra onca leao tigre cervo canguru coelho lobo cachorro girafa gato raposa' },
  fofinho: { t: 'Meu pelo é bem fofinho.', ico: 'nuvem', vale: 'coelho coala panda gato pintinho urso urso-polar cachorro esquilo raposa' },
  la: { t: 'Do meu pelo fazem lã.', ico: 'camiseta', vale: 'cabra camelo' },
  somBee: { t: 'Eu faço béé!', ico: 'nota-musical', vale: 'cabra' },
  barbicha: { t: 'Tenho chifres e barbicha.', ico: 'svg:anda', vale: '' },
  pedras: { t: 'Adoro subir nas pedras.', ico: 'svg:anda', vale: 'lagartixa' },
  crista: { t: 'Tenho uma crista vermelha na cabeça.', ico: 'coroa', vale: 'galinha' },
  cantaCedo: { t: 'Eu canto bem cedinho.', ico: 'sol', vale: 'passarinho galinha' },
  somCocorico: { t: 'Eu faço cocoricó!', ico: 'nota-musical', vale: '' },
  botaOvos: { t: 'Eu boto ovos.', ico: 'ovo', vale: OVIPAROS },
  cisca: { t: 'Eu cisco o chão procurando milho.', ico: 'milho', vale: 'galo pintinho peru' },
  amarelinho: { t: 'Sou pequeno e amarelinho.', ico: 'sol', vale: 'abelha passarinho' },
  nasceOvo: { t: 'Eu nasci de um ovo.', ico: 'ovo', vale: OVIPAROS },
  somPiu: { t: 'Eu faço piu piu!', ico: 'nota-musical', vale: 'passarinho' },
  bicoAchatado: { t: 'Tenho o bico achatado.', ico: 'svg:ave', vale: '' },
  nadaLago: { t: 'Adoro nadar no lago.', ico: 'svg:nada', vale: 'sapo jacare hipopotamo tartaruga peixe cobra' },
  somQua: { t: 'Eu faço quá quá!', ico: 'nota-musical', vale: '' },
  leque: { t: 'Abro as penas do rabo como um leque.', ico: 'pena', vale: 'pavao' },
  somGlu: { t: 'Eu faço glu glu!', ico: 'nota-musical', vale: '' },
  abanaRabo: { t: 'Abano o rabo quando estou feliz.', ico: 'coracao', vale: 'lobo raposa' },
  osso: { t: 'Adoro roer um osso.', ico: 'osso', vale: 'lobo raposa' },
  somAu: { t: 'Eu faço au au!', ico: 'nota-musical', vale: 'lobo raposa' },
  bigodes: { t: 'Tenho bigodes compridos.', ico: 'pincel', vale: 'rato foca leao tigre onca coelho raposa cachorro lobo esquilo' },
  novelo: { t: 'Adoro brincar com novelo de lã.', ico: 'laco', vale: '' },
  somMiau: { t: 'Eu faço miau!', ico: 'nota-musical', vale: '' },
  orelhasCompridas: { t: 'Tenho orelhas bem compridas.', ico: 'svg:anda', vale: 'canguru elefante' },
  andaPulando: { t: 'Ando pulando.', ico: 'svg:anda', vale: 'canguru sapo grilo' },
  cenoura: { t: 'Adoro cenoura.', ico: 'cenoura', vale: 'cavalo' },
  pequenininho: { t: 'Sou pequenininho.', ico: 'svg:inseto', vale: 'formiga joaninha abelha grilo aranha caracol minhoca pintinho passarinho lagartixa sapo esquilo borboleta' },
  raboFino: { t: 'Tenho um rabo comprido e fino.', ico: 'pincel', vale: 'macaco lagartixa' },
  galhoEmGalho: { t: 'Pulo de galho em galho.', ico: 'arvore', vale: 'esquilo gorila passarinho papagaio' },
  raboComprido: { t: 'Tenho um rabo comprido.', ico: 'pincel', vale: 'rato cavalo zebra esquilo leao tigre onca gato cachorro lobo raposa lagartixa jacare canguru cobra pavao vaca girafa' },
  banana: { t: 'Adoro comer banana.', ico: 'banana', vale: 'gorila' },
  maiorMacaco: { t: 'Sou o maior macaco do mundo.', ico: 'trofeu', vale: '' },
  batePeito: { t: 'Bato no peito com as mãos.', ico: 'tambor', vale: '' },
  devagarzinho: { t: 'Faço tudo bem devagarzinho.', ico: 'relogio', vale: 'tartaruga caracol minhoca coala' },
  penduradaArvore: { t: 'Vivo pendurada nas árvores.', ico: 'arvore', vale: 'morcego coala macaco' },
  penasColoridas: { t: 'Minhas penas são bem coloridas.', ico: 'arco-iris', vale: 'pavao galo passarinho peru pato flamingo' },
  imitaVoz: { t: 'Sei imitar a voz das pessoas.', ico: 'nota-musical', vale: '' },
  arvoreEmArvore: { t: 'Eu voo de árvore em árvore.', ico: 'arvore', vale: 'passarinho coruja aguia morcego esquilo macaco' },
  pintasPretas: { t: 'Meu pelo amarelo tem pintas pretas.', ico: 'dado', vale: '' },
  cacaFloresta: { t: 'Moro na floresta e caço outros bichos.', ico: 'arvore', vale: 'lobo coruja raposa tigre cobra urso aguia' },
  acordadaNoite: { t: 'Fico acordada de noite.', ico: 'lua', vale: 'morcego lobo grilo raposa gato rato ourico sapo' },
  olhosGrandes: { t: 'Meus olhos são grandes e redondos.', ico: 'oculos', vale: 'sapo' },
  somUhu: { t: 'Eu faço uhu!', ico: 'nota-musical', vale: '' },
  raboPeludo: { t: 'Tenho um rabo bem peludo.', ico: 'pincel', vale: 'raposa lobo gato cachorro' },
  nozes: { t: 'Guardo nozes e sementes.', ico: 'svg:plantas', vale: 'rato' },
  dormeFrio: { t: 'No frio, durmo por muito tempo.', ico: 'boneco-de-neve', vale: 'ourico tartaruga sapo morcego esquilo cobra urso-polar' },
  grandePeludo: { t: 'Sou grande e peludo.', ico: 'trofeu', vale: 'urso-polar gorila panda' },
  mel: { t: 'Adoro mel.', ico: 'mel', vale: 'abelha' },
  chifresGalhos: { t: 'Meus chifres parecem galhos.', ico: 'arvore', vale: '' },
  folhasCapim: { t: 'Como folhas e capim.', ico: 'folha', vale: `${CAPIM} coala preguica panda` },
  cachorroGrande: { t: 'Pareço um cachorro grande.', ico: 'osso', vale: 'cachorro raposa' },
  uiva: { t: 'De noite eu uivo: auuuu!', ico: 'lua', vale: 'cachorro' },
  cabecaBaixo: { t: 'Durmo de cabeça para baixo.', ico: 'lua', vale: '' },
  voaNoite: { t: 'Voo de noite.', ico: 'lua', vale: 'coruja' },
  mamiferoAsas: { t: 'Sou mamífero e tenho asas.', ico: 'svg:mamifero', vale: '' },
  orelhasPontudas: { t: 'Tenho orelhas pontudas e rabo peludo.', ico: 'pincel', vale: 'lobo esquilo gato' },
  peloLaranja: { t: 'Meu pelo é laranja.', ico: 'laranja', vale: 'tigre esquilo gato' },
  linguaInsetos: { t: 'Pego insetos com a minha língua.', ico: 'svg:inseto', vale: 'lagartixa' },
  puloAlto: { t: 'Pulo muito alto.', ico: 'foguete', vale: 'canguru grilo coelho golfinho' },
  somCroac: { t: 'Eu faço croac!', ico: 'nota-musical', vale: '' },
  semPatas: { t: 'Não tenho patas.', ico: 'pegadas', vale: 'minhoca peixe baleia golfinho tubarao baiacu caracol agua-viva polvo foca' },
  arrasta: { t: 'Ando me arrastando no chão.', ico: 'svg:anda', vale: 'minhoca caracol' },
  somSsss: { t: 'Eu faço ssss!', ico: 'nota-musical', vale: '' },
  escamasDuras: { t: 'Minha pele tem escamas duras.', ico: 'svg:reptil', vale: 'cobra lagartixa tartaruga peixe baiacu tubarao' },
  rioLago: { t: 'Vivo nos rios e lagos.', ico: 'svg:nada', vale: 'sapo pato hipopotamo peixe tartaruga cobra' },
  dentes: { t: 'Minha boca é cheia de dentes.', ico: 'escova-de-dentes', vale: 'tubarao leao tigre lobo onca hipopotamo' },
  escondeMedo: { t: 'Quando tenho medo, me escondo.', ico: 'casa', vale: 'caracol ourico polvo coelho rato esquilo' },
  andaDevagar: { t: 'Ando bem devagar.', ico: 'relogio', vale: 'preguica caracol minhoca' },
  casco: { t: 'Carrego um casco nas costas.', ico: 'casa', vale: 'caracol caranguejo' },
  paredes: { t: 'Subo pelas paredes.', ico: 'janela', vale: 'aranha formiga caracol joaninha' },
  comeInsetos: { t: 'Como mosquitos e outros insetos.', ico: 'svg:inseto', vale: 'sapo aranha passarinho morcego joaninha' },
  rei: { t: 'Dizem que sou o rei dos bichos.', ico: 'coroa', vale: '' },
  juba: { t: 'Tenho uma juba bem grande.', ico: 'sol', vale: '' },
  somGrrr: { t: 'Eu faço GRRR!', ico: 'nota-musical', vale: 'tigre onca urso' },
  listrasPretas: { t: 'Meu pelo laranja tem listras pretas.', ico: 'pincel', vale: '' },
  gatao: { t: 'Sou um gatão bem grande.', ico: 'trofeu', vale: 'leao onca' },
  maiorTerra: { t: 'Sou o maior bicho da terra.', ico: 'trofeu', vale: '' },
  orelhasEnormes: { t: 'Minhas orelhas são enormes.', ico: 'svg:anda', vale: 'coelho' },
  tromba: { t: 'Tenho uma tromba comprida.', ico: 'trompete', vale: '' },
  folhasAlto: { t: 'Como folhas lá do alto das árvores.', ico: 'arvore', vale: 'elefante' },
  peloManchas: { t: 'Meu pelo tem manchas.', ico: 'dado', vale: 'onca vaca cachorro' },
  pescoco: { t: 'Tenho o pescoço bem comprido.', ico: 'trofeu', vale: 'flamingo camelo' },
  comoCapim: { t: 'Como capim.', ico: 'folha', vale: CAPIM },
  pareceCavalo: { t: 'Pareço um cavalo.', ico: 'svg:anda', vale: 'cavalo' },
  listradaPB: { t: 'Sou listrada de preto e branco.', ico: 'pincel', vale: '' },
  peleCinza: { t: 'Minha pele é grossa e cinza.', ico: 'pincel', vale: 'elefante hipopotamo' },
  chifreNariz: { t: 'Tenho chifre em cima do nariz.', ico: 'svg:anda', vale: '' },
  diaNoRio: { t: 'Passo o dia dentro do rio.', ico: 'svg:nada', vale: 'jacare peixe pato sapo' },
  bocaEnorme: { t: 'Minha boca é enorme.', ico: 'escova-de-dentes', vale: 'jacare baleia tubarao' },
  deserto: { t: 'Moro no deserto.', ico: 'cacto', vale: 'cobra lagartixa' },
  semBeber: { t: 'Aguento muitos dias sem beber água.', ico: 'xicara', vale: 'lagartixa' },
  corcovas: { t: 'Tenho corcovas nas costas.', ico: 'cacto', vale: '' },
  pernasTras: { t: 'Ando pulando com as pernas de trás.', ico: 'foguete', vale: 'coelho sapo' },
  bolsa: { t: 'Carrego meu filhote numa bolsa.', ico: 'presente', vale: 'coala' },
  abracado: { t: 'Vivo abraçado nas árvores.', ico: 'arvore', vale: 'preguica macaco' },
  eucalipto: { t: 'Como folhas de eucalipto.', ico: 'folha', vale: '' },
  pretoBrancoPeludo: { t: 'Sou preto e branco e peludo.', ico: 'pincel', vale: 'vaca zebra' },
  bambu: { t: 'Adoro comer bambu.', ico: 'svg:plantas', vale: '' },
  umaPerna: { t: 'Muitas vezes fico numa perna só.', ico: 'pegadas', vale: '' },
  corDeRosa: { t: 'Sou cor-de-rosa.', ico: 'flor', vale: 'porco' },
  penasOlhos: { t: 'Minhas penas têm desenhos que parecem olhos.', ico: 'oculos', vale: 'borboleta' },
  lequeColorido: { t: 'Abro o rabo como um leque colorido.', ico: 'arco-iris', vale: 'peru' },
  garrasBico: { t: 'Tenho garras e bico curvado.', ico: 'svg:ave', vale: 'coruja papagaio' },
  enxergaLonge: { t: 'Enxergo muito longe.', ico: 'oculos', vale: 'coruja' },
  voaAlto: { t: 'Voo bem alto no céu.', ico: 'nuvem', vale: 'passarinho papagaio' },
  ninho: { t: 'Faço ninho nas árvores.', ico: 'arvore', vale: 'papagaio aguia coruja esquilo' },
  asasPenas: { t: 'Tenho asas e penas.', ico: 'pena', vale: '@ave' },
  espinhosCostas: { t: 'Tenho espinhos nas costas.', ico: 'cacto', vale: 'baiacu' },
  viraBolinha: { t: 'Quando me assusto, viro uma bolinha.', ico: 'bola', vale: 'baiacu' },
  respiraAgua: { t: 'Respiro debaixo da água.', ico: 'svg:nada', vale: 'tubarao baiacu polvo caranguejo agua-viva' },
  nadadeirasEscamas: { t: 'Tenho nadadeiras e escamas.', ico: 'svg:nada', vale: 'tubarao baiacu' },
  respiraAr: { t: 'Respiro ar, igual a você.', ico: 'balao', vale: '@mamifero @ave @reptil @inseto sapo aranha caracol minhoca' },
  jatoAgua: { t: 'Solto um jato de água pela cabeça.', ico: 'svg:nada', vale: 'golfinho' },
  enormeMar: { t: 'Sou enorme e moro no mar.', ico: 'trofeu', vale: 'tubarao' },
  esperto: { t: 'Sou muito esperto e brincalhão.', ico: 'lampada', vale: 'macaco papagaio cachorro foca baleia gato polvo' },
  marRespiraAr: { t: 'Moro no mar, mas respiro ar.', ico: 'balao', vale: 'baleia foca pinguim tartaruga urso-polar' },
  pulaAgua: { t: 'Adoro pular fora da água.', ico: 'svg:nada', vale: 'baleia peixe foca' },
  peixeGrandao: { t: 'Sou um peixe grandão.', ico: 'trofeu', vale: 'baleia' },
  dentesAfiados: { t: 'Tenho muitos dentes afiados.', ico: 'escova-de-dentes', vale: 'jacare leao tigre lobo onca' },
  espinhos: { t: 'Tenho espinhos.', ico: 'cacto', vale: 'ourico' },
  ficaRedondo: { t: 'Quando me assusto, fico redondo como uma bola.', ico: 'bola', vale: 'ourico' },
  tinta: { t: 'Solto tinta para me esconder.', ico: 'paleta', vale: '' },
  oitoBracos: { t: 'Tenho oito braços.', ico: 'svg:nada', vale: 'aranha' },
  duasGarras: { t: 'Tenho duas garras grandes.', ico: 'svg:nada', vale: '' },
  andaDeLado: { t: 'Ando de lado.', ico: 'pegadas', vale: '' },
  semOssos: { t: 'Não tenho ossos.', ico: 'osso', vale: 'polvo minhoca caracol aranha caranguejo @inseto' },
  molinha: { t: 'Sou molinha e quase transparente.', ico: 'balao', vale: '' },
  marGelado: { t: 'Nado muito bem no mar gelado.', ico: 'boneco-de-neve', vale: 'foca urso-polar baleia' },
  aveNaoVoa: { t: 'Sou uma ave que não voa.', ico: 'pena', vale: 'galinha peru pintinho' },
  pretoBranco: { t: 'Sou preto e branco.', ico: 'pincel', vale: 'zebra panda vaca' },
  bigodesNadadeiras: { t: 'Tenho bigodes e nadadeiras.', ico: 'svg:nada', vale: '' },
  nadaMarGelado: { t: 'Nado no mar gelado.', ico: 'boneco-de-neve', vale: 'pinguim urso-polar baleia' },
  geloNada: { t: 'Moro no gelo e nado muito bem.', ico: 'boneco-de-neve', vale: 'pinguim foca' },
  peloBranco: { t: 'Meu pelo é branquinho.', ico: 'nuvem', vale: 'ovelha coelho foca' },
  visitaFlores: { t: 'Visito as flores.', ico: 'flor', vale: 'borboleta joaninha passarinho' },
  fazMel: { t: 'Eu faço mel.', ico: 'mel', vale: '' },
  somBzzz: { t: 'Eu faço bzzz!', ico: 'nota-musical', vale: '' },
  eraLagarta: { t: 'Antes eu era uma lagarta.', ico: 'folha', vale: '' },
  asasColoridas: { t: 'Minhas asas são coloridas.', ico: 'arco-iris', vale: 'joaninha papagaio pavao passarinho' },
  insetoPequeno: { t: 'Sou um inseto pequenininho.', ico: 'svg:inseto', vale: '@inseto' },
  vermelhaBolinhas: { t: 'Sou vermelha com bolinhas pretas.', ico: 'dado', vale: '' },
  formigueiro: { t: 'Moro num formigueiro.', ico: 'casa', vale: '' },
  trabalhaMuito: { t: 'Sou pequenininha e trabalho muito.', ico: 'svg:inseto', vale: 'abelha' },
  carregaFolhas: { t: 'Carrego folhas nas costas.', ico: 'folha', vale: '' },
  pulaMuito: { t: 'Pulo muito.', ico: 'foguete', vale: 'canguru sapo coelho' },
  somCriCri: { t: 'Canto cri cri de noite.', ico: 'nota-musical', vale: '' },
  oitoPatas: { t: 'Tenho oito patas.', ico: 'pegadas', vale: 'polvo' },
  teias: { t: 'Faço teias para pegar insetos.', ico: 'svg:inseto', vale: '' },
  rastro: { t: 'Deixo um rastro molhadinho.', ico: 'svg:nada', vale: 'minhoca' },
  concha: { t: 'Carrego uma concha nas costas.', ico: 'casa', vale: 'tartaruga caranguejo' },
  semPatasOlhos: { t: 'Não tenho patas nem olhos.', ico: 'pegadas', vale: 'agua-viva' },
  embaixoTerra: { t: 'Vivo embaixo da terra.', ico: 'svg:plantas', vale: 'formiga cobra' },
};

// conjunto de bichos para quem cada pista vale (o dono da pista + `vale`, com as classes expandidas)
const VALE = {};
for (const [chave, p] of Object.entries(PISTAS)) {
  const s = new Set();
  for (const tok of p.vale.split(/\s+/).filter(Boolean)) {
    if (tok.startsWith('@')) Object.keys(FICHAS).forEach((n) => { if (FICHAS[n].classe === tok.slice(1)) s.add(n); });
    else s.add(tok);
  }
  VALE[chave] = s;
}
for (const [n, f] of Object.entries(FICHAS)) (f.dicas || []).forEach((k) => VALE[k]?.add(n));

/** a pista `chave` é verdade para o bicho `nome`? */
export function pistaVale(chave, nome) { return !!VALE[chave]?.has(nome); }
/** o bicho satisfaz TODAS as pistas? (então não pode ser opção errada) */
export function satisfazTodas(nome, chaves) { return chaves.every((k) => pistaVale(k, nome)); }
/** texto da pista */
export const textoPista = (k) => PISTAS[k]?.t || k;

// bichos que se parecem (ou têm pistas parecidas): nunca aparecem juntos como opções.
// Reforço: no "Quem sou eu?" a regra que manda é satisfazTodas (acima).
export const PARECIDOS = [
  ['vaca', 'boi'], ['ovelha', 'cabra'], ['cavalo', 'zebra'],
  ['galo', 'galinha', 'pintinho', 'peru', 'pato', 'pavao', 'passarinho'],
  ['leao', 'tigre', 'onca'], ['cachorro', 'lobo', 'raposa'], ['urso', 'urso-polar', 'panda', 'coala'],
  ['baleia', 'golfinho', 'tubarao', 'foca'], ['peixe', 'baiacu', 'tubarao'], ['macaco', 'gorila', 'esquilo'], ['polvo', 'agua-viva'],
  ['jacare', 'lagartixa'], ['cobra', 'minhoca', 'caracol'], ['tartaruga', 'caracol', 'preguica'], ['rinoceronte', 'hipopotamo'],
  ['coelho', 'rato', 'esquilo'], ['abelha', 'joaninha', 'grilo'], ['aguia', 'coruja', 'papagaio', 'passarinho'],
  ['camelo', 'girafa'], ['ourico', 'baiacu'], ['foca', 'pinguim'], ['coala', 'preguica'],
];

export function parecidos(a, b) {
  return a === b || PARECIDOS.some((g) => g.includes(a) && g.includes(b));
}

// silhuetas que se confundem (para "Quem é pela sombra?" difícil, que usa bichos da mesma família)
export const SOMBRAS_IGUAIS = [
  ['cavalo', 'zebra'], ['golfinho', 'tubarao'], ['jacare', 'lagartixa'], ['cobra', 'minhoca'], ['macaco', 'gorila'],
  ['ovelha', 'cabra'], ['rinoceronte', 'hipopotamo'], ['peixe', 'baiacu'], ['abelha', 'grilo'], ['galo', 'peru'],
];
export const sombrasIguais = (a, b) => a === b || SOMBRAS_IGUAIS.some((g) => g.includes(a) && g.includes(b));

// famílias de silhuetas parecidas (sombra difícil, faixa 2): as opções vêm da mesma família
export const FAMILIAS_SOMBRA = [
  ['elefante', 'rinoceronte', 'hipopotamo', 'camelo', 'girafa', 'cervo', 'zebra', 'onca'],
  ['aguia', 'coruja', 'papagaio', 'flamingo', 'pavao', 'pinguim', 'pato', 'galo', 'passarinho'],
  ['peixe', 'baleia', 'tubarao', 'golfinho', 'baiacu', 'caranguejo', 'foca'],
  ['abelha', 'borboleta', 'joaninha', 'formiga', 'aranha', 'caracol', 'grilo'],
  ['jacare', 'cobra', 'tartaruga', 'lagartixa', 'caracol'],
  ['macaco', 'gorila', 'preguica', 'esquilo', 'rato', 'ourico', 'morcego'],
];

// grupos de bichos (para sombra, som e esconde-esconde)
export const GRUPOS = {
  fazenda: ['vaca', 'porco', 'cavalo', 'ovelha', 'cabra', 'galo', 'pato', 'pintinho', 'cachorro', 'gato', 'coelho', 'peru', 'galinha'],
  selvagem: ['macaco', 'gorila', 'preguica', 'papagaio', 'onca', 'coruja', 'esquilo', 'urso', 'cervo', 'leao', 'tigre',
    'elefante', 'girafa', 'zebra', 'rinoceronte', 'hipopotamo', 'camelo', 'canguru', 'coala', 'panda', 'cobra', 'jacare',
    'tartaruga', 'flamingo', 'pavao', 'aguia', 'raposa', 'lobo'],
  mar: ['peixe', 'baleia', 'golfinho', 'tubarao', 'baiacu', 'polvo', 'caranguejo', 'agua-viva', 'pinguim', 'foca', 'urso-polar'],
  jardim: ['abelha', 'borboleta', 'joaninha', 'formiga', 'grilo', 'aranha', 'caracol', 'minhoca', 'lagartixa'],
  ceu: ['passarinho', 'papagaio', 'coruja', 'aguia', 'borboleta', 'abelha', 'morcego', 'joaninha'],
};
GRUPOS.todos = Object.keys(FICHAS);
// sombra difícil (faixa 2): nada dos bichos da fazenda (já vistos na faixa 0)
GRUPOS.dificil = Object.keys(FICHAS).filter((n) => !GRUPOS.fazenda.includes(n));

/** bichos do(s) grupo(s) pedido(s), filtrados por uma condição da ficha */
export function bichosDe(grupos, filtro = () => true) {
  const lista = [].concat(grupos || 'todos').flatMap((g) => GRUPOS[g] || [g]);
  return [...new Set(lista)].filter((n) => FICHAS[n] && filtro(FICHAS[n], n));
}

// ---------------- "Onde mora?" ----------------
export const AMBIENTES = {
  fazenda: { rotulo: 'Fazenda', fala: 'na fazenda' },
  mar: { rotulo: 'Mar', fala: 'no mar' },
  floresta: { rotulo: 'Floresta', fala: 'na floresta' },
  gelo: { rotulo: 'Gelo', fala: 'no gelo' },
  savana: { rotulo: 'Savana', fala: 'na savana' },
};
// bichos da floresta que também aparecem na fazenda: ficam fora quando as duas casas estão na tela
export const FLORESTA_OU_FAZENDA = ['passarinho', 'coruja', 'morcego', 'raposa', 'lobo', 'esquilo'];

// ---------------- "Classificar" ----------------
// cada critério: o campo da ficha, as caixas possíveis e como falar
export const CLASSES = {
  mamifero: { rotulo: 'Mamífero', plural: 'mamíferos', porque: 'Os mamíferos mamam leite quando são filhotes.' },
  ave: { rotulo: 'Ave', plural: 'aves', porque: 'As aves têm penas e bico.' },
  peixe: { rotulo: 'Peixe', plural: 'peixes', porque: 'Os peixes respiram debaixo da água com as guelras.' },
  inseto: { rotulo: 'Inseto', plural: 'insetos', porque: 'Os insetos têm seis patas.' },
  reptil: { rotulo: 'Réptil', plural: 'répteis', porque: 'Os répteis respiram ar e põem ovos na terra.' },
};

export const MOVIMENTOS = {
  anda: { rotulo: 'Anda', verbo: 'anda' },
  voa: { rotulo: 'Voa', verbo: 'voa' },
  nada: { rotulo: 'Nada', verbo: 'nada' },
};

export const COMIDAS = {
  plantas: { rotulo: 'Plantas', fala: 'plantas' },
  carne: { rotulo: 'Carne', fala: 'carne' },
};

// ---------------- "Quem é diferente?" ----------------
// membros: 3 sorteados; intrusos: 1 sorteado (nenhum intruso pode servir no critério; nenhum membro pode falhar nele).
// `criterio` é dito em todas as faixas ("Um deles não mora no gelo"); `pergunta` é a fala completa da faixa 2.
export const CONJUNTOS = {
  mar: {
    membros: ['peixe', 'baleia', 'polvo', 'caranguejo', 'tubarao', 'agua-viva'],
    intrusos: ['vaca', 'cavalo', 'porco', 'ovelha', 'girafa', 'elefante', 'macaco'],
    nomeGrupo: 'Moram no mar', criterio: 'Um deles não mora no mar.', chip: 'Quem não mora no mar?',
    pergunta: 'Três moram no mar. Quem não mora no mar?',
    explica: (o) => `${o} não mora no mar!`,
  },
  fazenda: {
    membros: ['vaca', 'porco', 'cavalo', 'ovelha', 'galo', 'cabra'],
    intrusos: ['polvo', 'tubarao', 'baleia', 'agua-viva', 'caranguejo', 'pinguim'],
    nomeGrupo: 'Moram na fazenda', criterio: 'Um deles não mora na fazenda.', chip: 'Quem não mora na fazenda?',
    pergunta: 'Três moram na fazenda. Quem não mora na fazenda?',
    explica: (o) => `${o} não mora na fazenda!`,
  },
  gelo: {
    membros: ['pinguim', 'foca', 'urso-polar'],
    intrusos: ['camelo', 'girafa', 'zebra', 'macaco', 'elefante', 'leao'],
    nomeGrupo: 'Moram no gelo', criterio: 'Um deles não mora no gelo.', chip: 'Quem não mora no gelo?',
    pergunta: 'Três moram no gelo. Quem não mora no gelo?',
    explica: (o) => `${o} não mora no gelo!`,
  },
  voam: {
    membros: ['borboleta', 'abelha', 'passarinho', 'coruja', 'papagaio', 'aguia'],
    intrusos: ['elefante', 'vaca', 'cobra', 'tartaruga', 'hipopotamo', 'porco', 'girafa'],
    nomeGrupo: 'Voam', criterio: 'Um deles não voa.', chip: 'Quem não voa?',
    pergunta: 'Três voam. Quem não voa?',
    explica: (o) => `${o} não voa!`,
  },
  nadam: {
    membros: ['peixe', 'tubarao', 'polvo', 'baleia', 'golfinho', 'agua-viva'],
    intrusos: ['girafa', 'galo', 'borboleta', 'coruja', 'camelo'],
    nomeGrupo: 'Nadam', criterio: 'Um deles não nada no mar.', chip: 'Quem não nada no mar?',
    pergunta: 'Três nadam no mar. Quem não nada no mar?',
    explica: (o) => `${o} não nada no mar!`,
  },
  // faixa 2: classes (os casos que enganam viram curiosidade)
  aves: {
    membros: ['galo', 'pato', 'coruja', 'papagaio', 'flamingo', 'aguia', 'pinguim'],
    intrusos: ['morcego', 'borboleta', 'abelha'],
    nomeGrupo: 'Aves', criterio: 'Um deles não é ave.', chip: 'Quem não é ave?',
    pergunta: 'Três são aves. Quem não é ave?',
    explica: (o) => `${o} não é ave: não tem penas!`,
  },
  mamiferos: {
    membros: ['vaca', 'cavalo', 'cachorro', 'gato', 'elefante', 'girafa', 'macaco', 'baleia', 'morcego'],
    intrusos: ['galo', 'pato', 'papagaio', 'tubarao', 'cobra', 'jacare', 'peixe'],
    nomeGrupo: 'Mamíferos', criterio: 'Um deles não é mamífero.', chip: 'Quem não é mamífero?',
    pergunta: 'Três são mamíferos. Quem não é mamífero?',
    explica: (o) => `${o} não é mamífero!`,
  },
  // peixes: só há 3 figuras de peixe, então a variedade vem dos intrusos (vários bichos do mar)
  peixes: {
    membros: ['peixe', 'tubarao', 'baiacu'],
    intrusos: ['baleia', 'golfinho', 'foca', 'polvo', 'caranguejo', 'agua-viva', 'pinguim', 'tartaruga'],
    nomeGrupo: 'Peixes', criterio: 'Um deles não é peixe.', chip: 'Quem não é peixe?',
    pergunta: 'Três são peixes. Quem não é peixe?',
    explica: (o) => `${o} mora na água, mas não é peixe!`,
  },
  // o contrário: mamíferos que vivem na água, e um peixe no meio
  mamiferosAgua: {
    membros: ['baleia', 'golfinho', 'foca', 'hipopotamo', 'urso-polar'],
    intrusos: ['peixe', 'tubarao', 'baiacu'],
    nomeGrupo: 'Mamíferos', criterio: 'Um deles não é mamífero.', chip: 'Quem é peixe?',
    pergunta: 'Três são mamíferos. Quem é peixe?',
    explica: (o) => `${o} é peixe: respira debaixo da água!`,
  },
  insetos: {
    membros: ['abelha', 'borboleta', 'formiga', 'joaninha', 'grilo'],
    intrusos: ['aranha', 'minhoca', 'caracol'],
    nomeGrupo: 'Insetos', criterio: 'Um deles não é inseto.', chip: 'Quem não é inseto?',
    pergunta: 'Três são insetos. Quem não é inseto?',
    explica: (o) => `${o} não é inseto: os insetos têm seis patas!`,
  },
  repteis: {
    membros: ['cobra', 'jacare', 'tartaruga', 'lagartixa'],
    intrusos: ['sapo', 'peixe', 'pato'],
    nomeGrupo: 'Répteis', criterio: 'Um deles não é réptil.', chip: 'Quem não é réptil?',
    pergunta: 'Três são répteis. Quem não é réptil?',
    // o porquê depende do intruso (o pato também respira ar e põe ovos na terra!)
    explica: (o, nome) => ({
      peixe: 'O peixe não é réptil: respira debaixo da água!',
      pato: 'O pato não é réptil: é ave e tem penas!',
      sapo: 'O sapo não é réptil: é anfíbio!',
    }[nome] || `${o} não é réptil!`),
  },
};
