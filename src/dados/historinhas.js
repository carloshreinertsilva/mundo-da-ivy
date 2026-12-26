// Historinhas: livrinhos contados pela Ivy (telas/historinhas.js). Textos aprovados em docs/juntinhos/roteiros.json.
// Cada página é uma cena num mundo de 7:4 (100 × 100): x = centro, h = altura e y = chão, em % do mundo.
//   foco: para onde a câmera olha no celular em pé (só cabe um pedaço do mundo)
//   luz: 'acesa' | 'escura' (o fundo tem as duas versões: <fundo>.webp e <fundo>-escuro.webp)
//   atores: { nome: { img, x, h, y?, anima?, vira? } }; o mesmo nome desliza de uma página para outra
//   depois: [{ quando, vez?, ...mudança }] = o que muda na cena quando a palavra é dita (tempos em historinhas-tempos.js)
//   z: ordem na frente; giro: graus; vira: espelhado
// O texto precisa ser igual ao gravado (assets/voz/indice.json).

const IVY = 'assets/chars/sentir/ivy_', MEXER = 'assets/chars/mexer/';
const ivy = (cara, x = 47, extra = {}) => ({ img: `${IVY}${cara}.webp`, x, h: 58, ...extra });
const amora = (x = 66, extra = {}) => ({ img: `${MEXER}amora_sentada.webp`, x, h: 34, ...extra });
const sombraAmora = (extra = {}) => ({ img: `${MEXER}amora_sentada.webp`, x: 62, h: 54, y: 18, sombra: true, ...extra });

const H = 'assets/historias/';
const ivyDe = (pose, x, h = 58, extra = {}) => ({ img: `${MEXER}ivy_${pose}.webp`, x, h, ...extra });
const leleco = (x, extra = {}) => ({ img: 'assets/chars/leleco.webp', x, h: 27, y: 40, ...extra });
const obj = (nome, x, h, extra = {}) => ({ img: `${H}${nome}.svg`, x, h, z: 3, ...extra });
const bicho = (nome, x, h, y) => ({ img: `assets/art/${nome}.svg`, x, h, y, anima: 'respira' });
const broto = (x, h = 13) => ({ img: 'assets/art/muda.svg', x, h, y: 10, z: 2, anima: 'cresce' });
const girassol = (x) => ({ img: 'assets/art/girassol.svg', x, h: 46, y: 10, z: 2, anima: 'cresce' });
const dormindo = (x) => ({ img: `${MEXER}amora_deitada.webp`, x, h: 14, anima: 'respira' });
// mesa: na frente de quem está atrás dela (z 2); em cima dela, z 3 ou mais (tampo a 31% do chão)
const mesa = { img: `${H}mesa.svg`, x: 53, h: 32, y: 1, z: 2 };
const tigela = (x) => ({ tigela: { img: 'assets/art/tigela.svg', x, h: 17, y: 30, z: 4 } });
const fruta = (x, y = 42, z = 3, h = 10, anima = '') => ({ img: 'assets/art/morango.svg', x, y, z, h, anima });
const metades = (a, d) => ({ a: obj('meio-morango', a, 14, { y: 31, vira: true }), d: obj('meio-morango', d, 14, { y: 31 }) });
const papel = (nome, x = 57) => obj(nome, x, 27, { y: 31 });
const b = (t, x, y, giro = 0) => obj(`bloco-${t}`, x, { g: 12, m: 11.5, p: 10.5 }[t], { y, giro });
const caidos = { b1: b('p', 57, 3, -14), b2: b('m', 64, 4, 8), b3: b('m', 73, 3, -6), b4: b('p', 80, 5, 24) };
const torre = { b5: b('g', 53, 3), b2: b('m', 53, 15), b3: b('m', 53, 26.5), b1: b('p', 53, 38), b4: b('p', 53, 48.5) };
const portaClara = { img: `${H}porta-clara.svg`, x: 87, h: 53, y: 23, fixo: true };
const beijos = Object.fromEntries([[50, 50], [54, 38], [59, 54], [65, 46], [70, 34], [33, 46]].map(([x, y], i) => [`k${i}`, obj('beijo', x, i % 2 ? 9 : 12, { y, z: 4, anima: 'voa' })]));

// As primeiras (config.js: historinhasGratis) são grátis; as outras são do Clube.
export const HISTORINHAS = [
  {
    id: 'noite-escura', nome: 'Quem apagou a luz?', fundo: 'assets/historias/quarto',
    paginas: [
      { fala: 'Era quase hora de dormir. Eu estava no quarto com a Amora. De repente, puf! A luz apagou. Ficou tudo bem escurinho.', luz: 'acesa', foco: 54,
        atores: { ivy: ivy('feliz'), amora: amora() },
        depois: [{ quando: 'puf', luz: 'escura', atores: { ivy: ivy('surpresa'), amora: amora() } }] },
      { fala: 'Aí eu vi uma sombra na parede. Ela era grande. Ela tinha duas orelhas enormes! Meu coração fez tum, tum, tum.', luz: 'escura', foco: 54,
        atores: { sombra: sombraAmora({ anima: 'cresce' }), ivy: ivy('medo', 42, { anima: 'treme' }) } },
      { fala: 'Eu respirei bem devagar. Cheirei a flor... soprei a vela. E perguntei baixinho: quem está aí?', luz: 'escura', foco: 50,
        atores: { sombra: sombraAmora(), ivy: { img: `${MEXER}ivy_respirar.webp`, x: 42, h: 58, anima: 'respira' } } },
      { fala: 'A sombra balançou o rabo. A sombra fez: au! Ué... sombra faz au? Era a Amora! A lua estava brilhando atrás dela.', luz: 'escura', foco: 50,
        atores: { sombra: sombraAmora({ anima: 'balanca' }), ivy: ivy('surpresa', 42) },
        depois: [{ quando: 'era', atores: { sombra: sombraAmora({ anima: 'balanca' }), ivy: ivy('feliz', 42), amora: amora(63, { anima: 'pula' }) } }] },
      { fala: 'Eu também me assustei! Mas agora eu gosto dessa sombra.', quem: 'leleco', luz: 'escura', foco: 58,
        atores: { sombra: sombraAmora(), leleco: { img: 'assets/chars/leleco.webp', x: 50, h: 24, y: 44, anima: 'voa' }, amora: amora(66) } },
      { fala: 'A gente brincou de fazer sombra com a mão. Fiz um passarinho, fiz um coelho. E o escuro virou brincadeira.', luz: 'escura', foco: 52,
        atores: { ivy: { img: `${MEXER}ivy_bracos_cima.webp`, x: 42, h: 62 }, amora: amora(68) },
        depois: [
          { quando: 'passarinho', atores: { ivy: { img: `${MEXER}ivy_bracos_cima.webp`, x: 42, h: 62 }, amora: amora(68), ave: { img: 'assets/art/passarinho.svg', x: 56, h: 24, y: 58, sombra: true, anima: 'voa' } } },
          { quando: 'coelho', atores: { ivy: { img: `${MEXER}ivy_bracos_cima.webp`, x: 42, h: 62 }, amora: amora(68), ave: { img: 'assets/art/passarinho.svg', x: 56, h: 24, y: 58, sombra: true, anima: 'voa' }, coelho: { img: 'assets/art/coelho.svg', x: 70, h: 26, y: 50, sombra: true, anima: 'pula' } } },
        ] },
      { fala: 'Depois a luz voltou, mas eu já estava com sono. Boa noite, sombra. Boa noite, lua. Boa noite, Amora.', luz: 'acesa', foco: 55,
        atores: { ivy: ivy('sono', 45), amoraDeitada: { img: `${MEXER}amora_deitada.webp`, x: 64, h: 14, anima: 'respira' } } },
    ],
    pergunta: { fala: 'E você, o que ajuda você a ficar calminho no escuro? Conta para quem está aí do seu lado.', luz: 'acesa', foco: 55,
      atores: { ivy: ivy('calma', 45), amoraDeitada: { img: `${MEXER}amora_deitada.webp`, x: 64, h: 14, anima: 'respira' } } },
  },
  {
    id: 'boa-noite-bichos', nome: 'Boa noite, bichinhos', fundo: `${H}campo`,
    paginas: [
      { fala: 'O sol foi embora bem devagar. O céu ficou azul, depois roxo, depois bem escurinho. Chegou a hora de dormir.', luz: 'acesa', foco: 52,
        atores: { ivy: ivy('calma', 44, { h: 52 }), amora: amora(60, { h: 30 }) }, depois: [{ quando: 'roxo', luz: 'escura' }, { quando: 'chegou', atores: { ivy: ivy('sono', 44, { h: 52 }), amora: amora(60, { h: 30 }) } }] },
      { fala: 'Lá no lago, o pato fechou as asas. Boa noite, pato. Lá na árvore, o macaco abraçou o rabo. Boa noite, macaco.', luz: 'escura', foco: 22,
        atores: { pato: bicho('pato', 24, 16, 34), macaco: bicho('macaco', 74, 22, 22) }, depois: [{ quando: 'la', vez: 2, foco: 78 }] },
      { fala: 'A ovelha deitou na grama macia. O coelho entrou na toca quentinha. Boa noite, ovelha. Boa noite, coelho.', luz: 'escura', foco: 52,
        atores: { ovelha: bicho('ovelha', 42, 28, 6) }, depois: [{ quando: 'coelho', atores: { ovelha: bicho('ovelha', 42, 28, 6), coelho: bicho('coelho', 62, 22, 9), monte: obj('montinho', 62, 13, { y: 4, z: 2 }) } }] },
      { fala: 'Eu não estou com sono. Eu não estou nem um pouquinho com... uaaah... sono.', quem: 'leleco', luz: 'escura', foco: 52, atores: { leleco: leleco(52, { y: 24, h: 38, anima: 'balanca' }) } },
      { fala: 'O Leleco guardou o bico embaixo da asa e dormiu. Boa noite, Leleco. Dorme bem.', luz: 'escura', foco: 52,
        atores: { leleco: { img: `${H}leleco-dormindo.webp`, x: 52, h: 36, y: 8, anima: 'respira' } } },
      { fala: 'A Amora deu uma volta, deu outra volta e deitou pertinho de mim. Ela está respirando devagar. Vamos respirar igual a ela?', luz: 'escura', foco: 52,
        atores: { ivy: ivyDe('tatu', 42, 40), amora: amora(66, { h: 30, anima: 'balanca' }) },
        depois: [{ quando: 'deitou', atores: { ivy: ivyDe('tatu', 42, 40), amoraDeitada: dormindo(61) } }] },
      { fala: 'Puxa o ar... e solta. Puxa o ar... e solta. As estrelas estão cuidando do céu. Boa noite para você também. Até amanhã.', luz: 'escura', foco: 50,
        atores: { ivy: ivyDe('respirar', 45, 52, { anima: 'respira' }), amoraDeitada: dormindo(61) } },
    ],
    pergunta: { fala: 'Qual foi a parte mais gostosa do seu dia? Fala baixinho, e depois fecha os olhinhos.', luz: 'escura', foco: 51,
      atores: { ivy: ivyDe('tatu', 42, 40, { anima: 'respira' }), amoraDeitada: dormindo(61) } },
  },
  {
    id: 'sementinha', nome: 'A semente dorminhoca', fundo: `${H}jardim`,
    paginas: [
      { fala: 'Eu ganhei uma semente bem pequenininha. Fiz um buraquinho na terra, coloquei a semente lá dentro e cobri com carinho.', foco: 52,
        atores: { ivy: ivy('feliz', 40), semente: obj('semente', 59, 11, { y: 20, anima: 'voa' }) },
        depois: [{ quando: 'fiz', atores: { ivy: { img: `${MEXER}ivy_tocar_pes.webp`, x: 42, h: 45 }, semente: obj('semente', 57, 9, { y: 8 }) } },
          { quando: 'cobri', atores: { ivy: { img: `${MEXER}ivy_tocar_pes.webp`, x: 42, h: 45 }, monte: obj('montinho', 59, 9, { y: 4 }) } }] },
      { fala: 'No outro dia, corri para o jardim. Cadê a flor? Não tinha flor nenhuma. Só terra.', foco: 50,
        atores: { ivy: ivyDe('marchar', 38), monte: obj('montinho', 59, 9, { y: 4 }) },
        depois: [{ quando: 'cade', atores: { ivy: ivy('surpresa', 42), monte: obj('montinho', 59, 9, { y: 4 }) } }, { quando: 'so', atores: { ivy: ivy('triste', 42), monte: obj('montinho', 59, 9, { y: 4 }) } }] },
      { fala: 'Acorda, semente! Acorda! Já é de manhã!', quem: 'leleco', foco: 54,
        atores: { ivy: ivy('calma', 38), leleco: leleco(60, { y: 30, anima: 'voa' }), monte: obj('montinho', 59, 9, { y: 4 }) } },
      { fala: 'A Amora colocou a orelha no chão, para escutar. Shhh. A semente estava dormindo. Semente gosta de dormir bastante.', foco: 52,
        atores: { ivy: ivy('calma', 33), monte: obj('montinho', 70, 9, { y: 4 }), amora: { img: `${MEXER}amora_espreguicar.webp`, x: 53, h: 30, y: 4, anima: 'respira' } } },
      { fala: 'Então a gente cuidou dela. Um pouquinho de água. Um pouquinho de sol. Um dia, dois dias, três dias, quatro dias.', foco: 54,
        atores: { ivy: ivy('feliz', 38), monte: obj('montinho', 59, 9, { y: 4 }) },
        depois: [{ quando: 'agua', atores: { ivy: ivy('feliz', 38), monte: obj('montinho', 59, 9, { y: 4 }), regador: obj('regador', 65, 20, { y: 20, anima: 'balanca' }) } },
          { quando: 'sol', atores: { ivy: ivy('feliz', 38), monte: obj('montinho', 59, 9, { y: 4 }), sol: { img: 'assets/art/sol.svg', x: 66, h: 22, y: 46, anima: 'respira' } } }] },
      { fala: 'E numa manhã bem quietinha, apareceu uma folhinha verde. Só uma! A Amora cheirou bem de levinho.', foco: 54,
        atores: { ivy: ivy('calma', 37), monte: obj('montinho', 55, 9, { y: 4 }) },
        depois: [{ quando: 'apareceu', atores: { ivy: ivy('surpresa', 37), broto: broto(55), monte: obj('montinho', 55, 9, { y: 4 }) } },
          { quando: 'amora', atores: { ivy: ivy('feliz', 37), broto: broto(55), monte: obj('montinho', 55, 9, { y: 4 }), amora: { img: `${MEXER}amora_espreguicar.webp`, x: 71, h: 28, y: 4, vira: true } } }] },
      { fala: 'A folhinha cresceu, cresceu, e virou uma flor amarela. Ela demorou. E eu gostei de esperar por ela.', foco: 53,
        atores: { ivy: ivy('feliz', 38), broto: broto(55, 20), monte: obj('montinho', 55, 9, { y: 4 }), amora: amora(71) },
        depois: [{ quando: 'virou', atores: { ivy: ivyDe('bracos_cima', 38, 62), flor: girassol(55), monte: obj('montinho', 55, 9, { y: 4 }), amora: amora(71, { anima: 'pula' }) } },
          { quando: 'gostei', atores: { ivy: ivy('calma', 38), flor: girassol(55), monte: obj('montinho', 55, 9, { y: 4 }), amora: amora(71) } }] },
    ],
    pergunta: { fala: 'O que você está esperando crescer ou chegar? Conta para quem está com você.', foco: 53,
      atores: { ivy: ivy('calma', 38), flor: girassol(55), monte: obj('montinho', 55, 9, { y: 4 }), amora: amora(71) } },
  },
  {
    id: 'ultimo-morango', nome: 'O último morango', fundo: `${H}cozinha`,
    paginas: [
      { fala: 'Tinha uma tigela cheia de morangos. Um para mim, um para o Leleco. Outro para mim, outro para o Leleco. Que delícia!', foco: 52,
        atores: { ivy: ivy('feliz', 40), mesa, ...tigela(53), m1: fruta(50.6), m2: fruta(53, 44), m3: fruta(55.4), leleco: leleco(67, { y: 32, h: 27, z: 1 }) },
        depois: [{ quando: 'um', atores: { ivy: ivy('feliz', 40), mesa, ...tigela(53), m1: fruta(43, 33, 4), m2: fruta(53, 44), m3: fruta(55.4), leleco: leleco(67, { y: 32, h: 27, z: 1 }) } },
          { quando: 'um', vez: 2, atores: { ivy: ivy('feliz', 40), mesa, ...tigela(53), m1: fruta(43, 33, 4), m2: fruta(53, 44), m3: fruta(62, 33, 4), leleco: leleco(67, { y: 32, h: 27, z: 1, anima: 'pula' }) } }] },
      { fala: 'Aí a gente olhou para a tigela. Só tinha um. Um morango só, bem grande e bem vermelho.', foco: 52,
        atores: { ivy: ivy('surpresa', 40), mesa, ...tigela(53), m2: fruta(53, 42, 3, 13), leleco: leleco(67, { y: 32, h: 27, z: 1 }) } },
      { fala: 'É meu! Eu vi primeiro!', quem: 'leleco', foco: 54,
        atores: { ivy: ivy('surpresa', 40), mesa, ...tigela(53), m2: fruta(53, 42, 3, 13), leleco: leleco(65, { y: 34, h: 29, z: 1, anima: 'pula' }) } },
      { fala: 'Eu também queria muito. Segurei a tigela de um lado, o Leleco segurou do outro. Puxa daqui, puxa dali...', foco: 52,
        atores: { ivy: ivy('brava', 43), mesa, tigela: { ...tigela(53).tigela, anima: 'puxa' }, m2: fruta(53, 42, 3, 13, 'puxa'), leleco: leleco(63, { y: 33, h: 27, z: 1 }) } },
      { fala: 'Opa! O morango pulou, rolou pela mesa e parou bem no meio. A gente ficou olhando para ele. E começou a rir.', foco: 52,
        atores: { ivy: ivy('surpresa', 40), mesa, ...tigela(60), m2: { ...fruta(56, 50, 4, 13), giro: 160 }, leleco: leleco(69, { y: 32, h: 27, z: 1 }) },
        depois: [{ quando: 'rolou', atores: { ivy: ivy('surpresa', 40), mesa, ...tigela(60), m2: { ...fruta(50, 33, 4, 13), giro: -360 }, leleco: leleco(69, { y: 32, h: 27, z: 1 }) } },
          { quando: 'comecou', atores: { ivy: ivy('feliz', 40), mesa, ...tigela(60), m2: { ...fruta(50, 33, 4, 13), giro: -360 }, leleco: leleco(69, { y: 32, h: 27, z: 1, anima: 'pula' }) } }] },
      { fala: 'Pedi ajuda para a mamãe, e ela cortou o morango no meio. Metade para mim, metade para o Leleco.', foco: 53,
        atores: { ivy: ivy('calma', 40), mesa, m2: fruta(53, 33, 4, 15), leleco: leleco(67, { y: 32, h: 27, z: 1 }) },
        depois: [{ quando: 'cortou', atores: { ivy: ivy('feliz', 40), mesa, ...metades(51, 55), leleco: leleco(67, { y: 32, h: 27, z: 1 }) } },
          { quando: 'metade', atores: { ivy: ivy('feliz', 40), mesa, ...metades(46, 61), leleco: leleco(67, { y: 32, h: 27, z: 1 }) } }] },
      { fala: 'E sabe de uma coisa? Aquela metade foi o morango mais gostoso de todos.', foco: 53,
        atores: { ivy: ivy('calma', 40), mesa, ...metades(46, 61), leleco: leleco(67, { y: 32, h: 27, z: 1 }) },
        depois: [{ quando: 'foi', atores: { ivy: ivyDe('bracos_cima', 40, 62), mesa, leleco: leleco(67, { y: 36, h: 27, z: 1, anima: 'voa' }), beijo: obj('beijo', 53, 12, { y: 44, anima: 'bate' }) } }] },
    ],
    pergunta: { fala: 'O que você gosta de dividir? E o que é difícil dividir?', foco: 53,
      atores: { ivy: ivy('calma', 40), mesa, ...metades(47, 60), leleco: leleco(67, { y: 32, h: 27, z: 1 }) } },
  },
  {
    id: 'torre-que-cai', nome: 'A torre que caía', fundo: `${H}quarto-dia`,
    paginas: [
      { fala: 'Eu queria fazer uma torre bem alta, quase do tamanho da janela. Peguei meus blocos e comecei. Um, dois, três...', foco: 52,
        atores: { ivy: ivy('feliz', 41), ...caidos },
        depois: [{ quando: 'um', atores: { ivy: ivy('feliz', 41), ...caidos, b1: b('p', 54, 4) } }, { quando: 'dois', atores: { ivy: ivy('feliz', 41), ...caidos, b1: b('p', 54, 4), b2: b('m', 54.6, 14) } },
          { quando: 'tres', atores: { ivy: ivy('surpresa', 41), b1: b('p', 54, 4), b2: b('m', 54.6, 14), b3: b('m', 53.6, 25.5, 4), b4: caidos.b4 } }] },
      { fala: 'Ploft! A torre caiu. Tudo bem. Comecei de novo. Um, dois, três, quatro... ploft! Caiu outra vez.', foco: 52,
        atores: { ivy: ivy('surpresa', 41), ...caidos },
        depois: [{ quando: 'um', atores: { ivy: ivy('feliz', 41), ...caidos, b1: b('p', 54, 4), b2: b('m', 54.6, 14) } },
          { quando: 'tres', atores: { ivy: ivy('feliz', 41), b1: b('p', 54, 4), b2: b('m', 54.6, 14), b3: b('m', 53.6, 25.5), b4: b('p', 54.4, 37, 5) } }, { quando: 'ploft', vez: 2, atores: { ivy: ivy('surpresa', 41), ...caidos } }] },
      { fala: 'Eu fiquei brava. Fiquei tão brava que cruzei os braços e falei: não quero mais brincar disso!', foco: 52,
        atores: { ivy: ivy('brava', 45, { anima: 'treme' }), ...caidos } },
      { fala: 'A Amora trouxe um bloco na boca. Era o maior bloco de todos. Ela colocou no chão, bem na minha frente.', foco: 54,
        atores: { ivy: ivy('brava', 38), b5: b('g', 62, 11), amora: { img: `${MEXER}amora_pulando.webp`, x: 70, h: 32, y: 4, vira: true, anima: 'pula' } },
        depois: [{ quando: 'ela', atores: { ivy: ivy('surpresa', 38), b5: b('g', 53, 3), amora: amora(67) } }] },
      { fala: 'Fiquei pensando. E se o bloco grande ficar embaixo? Coloquei o grande no chão. Depois o médio. Depois o pequeno.', foco: 53,
        atores: { ivy: ivy('calma', 38), b5: b('g', 53, 3), amora: amora(70) },
        depois: [{ quando: 'medio', atores: { ivy: ivy('feliz', 38), b5: b('g', 53, 3), b2: b('m', 53, 15), amora: amora(70) } },
          { quando: 'pequeno', atores: { ivy: ivy('feliz', 38), b5: b('g', 53, 3), b2: b('m', 53, 15), b1: b('p', 53, 26.5), amora: amora(70) } }] },
      { fala: 'Está ficando em pé! Está ficando em pé!', quem: 'leleco', foco: 54,
        atores: { ivy: ivy('feliz', 37), b5: b('g', 53, 3), b2: b('m', 53, 15), b1: b('p', 53, 26.5), amora: amora(70), leleco: leleco(65, { y: 40, anima: 'voa' }) } },
      { fala: 'A torre ficou alta, alta! Aí a Amora balançou o rabo e... ploft! A gente riu tanto. E fez outra.', foco: 53,
        atores: { ivy: ivyDe('bracos_cima', 37, 62), ...torre, amora: amora(70) },
        depois: [{ quando: 'balancou', atores: { ivy: ivyDe('bracos_cima', 37, 62), ...torre, amora: amora(66, { anima: 'balanca' }) } },
          { quando: 'ploft', atores: { ivy: ivy('surpresa', 37), ...caidos, b5: b('g', 49, 3), amora: amora(70) } }, { quando: 'riu', atores: { ivy: ivy('feliz', 37), ...caidos, b5: b('g', 49, 3), amora: amora(70, { anima: 'pula' }) } },
          { quando: 'fez', atores: { ivy: ivy('feliz', 37), ...torre, amora: amora(70) } }] },
    ],
    pergunta: { fala: 'O que era difícil para você e agora você já consegue fazer?', foco: 53, atores: { ivy: ivy('calma', 37), ...torre, amora: amora(70) } },
  },
  {
    id: 'saudade', nome: 'O potinho de beijos', fundo: `${H}sala`,
    paginas: [
      { fala: 'Hoje a mamãe foi trabalhar. Ela me deu um abraço e falou: eu volto depois do seu lanche. E fechou a porta.', foco: 66,
        atores: { ivy: { img: 'assets/chars/idiomas/ivy_aceno.webp', x: 60, h: 58 }, amora: amora(46) } },
      { fala: 'Eu senti uma coisa apertadinha aqui no peito. Não era fome. Não era sono. Era saudade.', foco: 52,
        atores: { ivy: ivy('triste', 48), amora: amora(64) },
        depois: [{ quando: 'era', vez: 3, atores: { ivy: ivy('triste', 48), amora: amora(62), beijo: obj('beijo', 47, 9, { y: 28, z: 3, anima: 'bate' }) } }] },
      { fala: 'Quando eu tenho saudade, eu canto baixinho. Assim ela fica menor.', quem: 'leleco', foco: 54,
        atores: { ivy: ivy('triste', 42), leleco: leleco(60, { y: 34, anima: 'voa' }), nota: { img: 'assets/art/nota-musical.svg', x: 69, h: 13, y: 50, anima: 'balanca' }, amora: amora(66) } },
      { fala: 'Eu tive outra ideia. Peguei um potinho vazio, dei um beijo lá dentro e fechei bem rápido. Um beijo guardado!', foco: 52,
        atores: { ivy: ivy('surpresa', 43) },
        depois: [{ quando: 'peguei', atores: { ivy: ivy('feliz', 43), pote: obj('pote', 61, 32) } }, { quando: 'dei', atores: { ivy: ivy('calma', 43), pote: obj('pote', 61, 32), beijo: obj('beijo', 50, 11, { y: 42, z: 3 }) } },
          { quando: 'la', atores: { ivy: ivy('calma', 43), pote: obj('pote', 61, 32), beijo: obj('beijo', 61, 7, { y: 11, z: 3 }) } }, { quando: 'fechei', atores: { ivy: ivy('feliz', 43), pote: obj('pote-1', 61, 32, { anima: 'pula' }) } }] },
      { fala: 'Guardei mais um. E mais um. A Amora também quis guardar o dela. Foi um beijo bem lambido.', foco: 54,
        atores: { ivy: ivy('feliz', 40), pote: obj('pote-1', 55, 32) },
        depois: [{ quando: 'amora', atores: { ivy: ivy('feliz', 40), pote: obj('pote-3', 55, 32), amora: amora(69) } }, { quando: 'foi', atores: { ivy: ivy('feliz', 40), pote: obj('pote-3', 55, 32, { anima: 'balanca' }), amora: amora(66, { anima: 'pula' }) } }] },
      { fala: 'Brinquei, desenhei e comi meu lanche. E aí eu escutei um barulhinho na porta. Era a mamãe! Ela voltou, como ela falou.', foco: 58,
        atores: { ivy: { img: 'assets/chars/cozinha/ivy_prato.webp', x: 48, h: 58 }, pote: obj('pote-3', 62, 26) },
        depois: [{ quando: 'escutei', foco: 62, atores: { ivy: ivy('surpresa', 48), pote: obj('pote-3', 60, 26) } }, { quando: 'mamae', foco: 66, atores: { ivy: ivyDe('bracos_cima', 56, 62), luz: { ...portaClara }, amora: amora(44, { anima: 'pula' }) } }] },
      { fala: 'Abri o potinho e todos os beijos saíram de uma vez. Foi beijo na bochecha, no nariz e na testa.', foco: 54,
        atores: { ivy: ivy('feliz', 41), pote: obj('pote-3', 59, 32) },
        depois: [{ quando: 'sairam', atores: { ivy: ivy('feliz', 41), pote: obj('pote', 59, 32), ...beijos } }] },
    ],
    pergunta: { fala: 'De quem você sente saudade? Que tal mandar um beijo agora?', foco: 54, atores: { ivy: ivy('calma', 41), pote: obj('pote-3', 59, 32), amora: amora(71) } },
  },
  {
    id: 'desculpa', nome: 'O desenho do Leleco', fundo: `${H}atelie`,
    paginas: [
      { fala: 'O Leleco fez um desenho lindo. Tinha um sol, uma casa e uma árvore. Ele deixou o desenho em cima da mesa para secar.', foco: 53,
        atores: { mesa, papel: papel('desenho'), leleco: leleco(43, { y: 34, h: 30, z: 1, anima: 'voa' }) } },
      { fala: 'Eu passei correndo com meu copo de água. Corri, corri, e... splash! A água caiu bem em cima do desenho.', foco: 50,
        atores: { ivy: ivyDe('marchar', 34, 58, { anima: 'pula' }), copo: { img: 'assets/art/copo.svg', x: 42, h: 14, y: 40, z: 3 }, mesa, papel: papel('desenho') },
        depois: [{ quando: 'splash', foco: 53, atores: { ivy: ivy('surpresa', 40), mesa, papel: papel('desenho-molhado'), agua: obj('splash', 57, 24, { y: 42, z: 4, anima: 'cresce' }) } },
          { quando: 'caiu', atores: { ivy: ivy('surpresa', 40), mesa, papel: papel('desenho-molhado') } }] },
      { fala: 'O sol ficou borrado. Meu rosto ficou quente. Eu pensei: e se eu não contar para ninguém?', foco: 52,
        atores: { ivy: ivy('vergonha', 40), mesa, papel: papel('desenho-molhado') } },
      { fala: 'Ué... o que aconteceu com o meu desenho?', quem: 'leleco', foco: 54,
        atores: { ivy: ivy('vergonha', 37), mesa, papel: papel('desenho-molhado', 54), leleco: leleco(69, { y: 36, z: 1, anima: 'respira' }) } },
      { fala: 'Minha barriga ficou esquisita. Aí eu respirei fundo e falei: fui eu, Leleco. Foi sem querer. Desculpa.', foco: 54,
        atores: { ivy: ivy('vergonha', 37), mesa, papel: papel('desenho-molhado', 54), leleco: leleco(69, { y: 36, z: 1 }) },
        depois: [{ quando: 'respirei', atores: { ivy: ivyDe('respirar', 37), mesa, papel: papel('desenho-molhado', 54), leleco: leleco(69, { y: 36, z: 1 }) } },
          { quando: 'fui', atores: { ivy: ivy('triste', 39), mesa, papel: papel('desenho-molhado', 54), leleco: leleco(69, { y: 36, z: 1 }) } }] },
      { fala: 'O Leleco ficou um pouco triste. Eu fiquei ali, pertinho dele. Depois perguntei: posso ajudar você a fazer outro?', foco: 54,
        atores: { ivy: ivy('triste', 39), mesa, papel: papel('desenho-molhado', 68), leleco: { img: `${H}leleco-dormindo.webp`, x: 53, h: 28, y: 32, z: 1 } },
        depois: [{ quando: 'depois', atores: { ivy: ivy('calma', 39), mesa, papel: papel('desenho-molhado', 68), leleco: leleco(53, { y: 32, h: 28, z: 1 }) } }] },
      { fala: 'A gente desenhou junto. Tinha um sol, uma casa, uma árvore... e uma poça de água bem grande, para a Amora pular!', foco: 53,
        atores: { ivy: ivy('feliz', 38), mesa, papel: papel('desenho', 54), leleco: leleco(69, { y: 36, z: 1 }) },
        depois: [{ quando: 'poca', atores: { ivy: ivy('feliz', 38), mesa, papel: papel('desenho-novo', 54), leleco: leleco(69, { y: 36, z: 1, anima: 'voa' }) } },
          { quando: 'amora', atores: { ivy: ivy('feliz', 38), mesa, papel: papel('desenho-novo', 54), leleco: leleco(69, { y: 36, z: 1, anima: 'voa' }), amora: { img: `${MEXER}amora_pulando.webp`, x: 56, h: 28, y: 2, z: 5, anima: 'pula' } } }] },
    ],
    pergunta: { fala: 'Você já pediu desculpa para alguém? Como você se sentiu depois?', foco: 53,
      atores: { ivy: ivy('calma', 38), mesa, papel: papel('desenho-novo', 54), leleco: leleco(69, { y: 36, z: 1 }) } },
  },
];

export const FALAS_HISTORINHAS = { qual: 'Hora da historinha! Qual você quer ouvir?', convite: 'Hora da historinha!', fim: 'Agora o livrinho vai dormir. Boa noite!' };
