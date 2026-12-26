// Sentir: os sentimentos da Ivy, o que acontece com ela e o que ajuda.
// Cuidado de conteúdo: nenhum sentimento é "errado"; quem fica triste, bravo ou com medo é acolhido e pode contar para um adulto.
export const ROSTO = (s) => new URL(`../../../assets/chars/sentir/rosto_${s}.webp`, import.meta.url).href;
export const CORPO = (s) => new URL(s === 'normal' ? '../../../assets/chars/ivy.webp' : `../../../assets/chars/sentir/ivy_${s}.webp`, import.meta.url).href;

export const SENTIMENTOS = {
  feliz: { cara: 'feliz', fiquei: 'Eu fiquei feliz!', cor: '#FFE08A' },
  triste: { cara: 'triste', fiquei: 'Eu fiquei triste.', cor: '#A9CDF2' },
  brava: { cara: 'brava', fiquei: 'Eu fiquei brava!', cor: '#F7A99B' },
  medo: { cara: 'medo', fiquei: 'Eu fiquei com medo.', cor: '#C7B4EA' },
  surpresa: { cara: 'surpresa', fiquei: 'Eu fiquei surpresa!', cor: '#FFC49B' },
  sono: { cara: 'sono', fiquei: 'Eu fiquei com sono.', cor: '#B7BFE8' },
  vergonha: { cara: 'vergonha', fiquei: 'Eu fiquei com vergonha.', cor: '#F8C3D6' },
  calma: { cara: 'calma', fiquei: 'Eu fiquei calma.', cor: '#BCE5C2' },
};
// podem se confundir pelo desenho ou pela história: não aparecem juntos quando um deles é a resposta
export const CONFUNDE = {
  feliz: ['surpresa', 'calma'], triste: ['vergonha', 'medo', 'brava'], brava: ['triste'], medo: ['surpresa', 'triste', 'vergonha'],
  surpresa: ['feliz', 'medo'], sono: ['calma', 'triste'], vergonha: ['triste', 'medo'], calma: ['sono', 'feliz'],
};

export const HISTORIAS = [
  { s: 'feliz', arte: 'presente', fala: 'Eu ganhei um presente!' },
  { s: 'feliz', arte: 'cachorro', fala: 'A Amora me encheu de beijinhos!' },
  { s: 'feliz', arte: 'bola', fala: 'Meu amigo veio brincar comigo!' },
  { s: 'triste', arte: 'balao', fala: 'O meu balão voou embora.' },
  { s: 'triste', arte: 'sorvete', fala: 'O meu sorvete caiu no chão.' },
  { s: 'triste', arte: 'ursinho', fala: 'Eu perdi o meu ursinho.' },
  { s: 'brava', arte: 'carro', fala: 'Pegaram o meu brinquedo sem pedir!' },
  { s: 'brava', arte: 'castelo', fala: 'Derrubaram o meu castelo!' },
  { s: 'medo', arte: 'nuvem', fala: 'Fez um trovão bem alto!' },
  { s: 'medo', arte: 'lampada', fala: 'A luz apagou e ficou tudo escuro.' },
  { s: 'surpresa', arte: 'chapeu', fala: 'Saiu um coelho de dentro do chapéu!' },
  { s: 'surpresa', arte: 'sapo', fala: 'Tinha um sapo dentro do meu tênis!' },
  { s: 'sono', arte: 'lua', fala: 'Já é tarde, e eu brinquei o dia todo.' },
  { s: 'vergonha', arte: 'olhos', fala: 'Todo mundo ficou olhando para mim.' },
  { s: 'vergonha', arte: 'trompete', fala: 'Eu errei a música na frente de todos.' },
  { s: 'calma', arte: 'flor', fala: 'Eu sentei no jardim e respirei bem devagar.' },
];

// o que ajuda: uma boa ideia e as malucas (que ninguém confunde, e fazem rir)
export const AJUDAS = {
  triste: { fala: 'Eu estou triste. O que pode me ajudar?', certa: ['ursinho', 'Abraçar o meu ursinho!'], final: 'Um abraço ajuda muito!' },
  brava: { fala: 'Eu estou brava! O que pode me ajudar?', certa: ['rosto:calma', 'Respirar bem fundo!'], final: 'Respirar fundo me acalma!' },
  medo: { fala: 'Eu estou com medo. O que pode me ajudar?', certa: ['boca', 'Contar para um adulto!'], final: 'Contar para um adulto ajuda o medo a ir embora!' },
  sono: { fala: 'Eu estou com sono. O que pode me ajudar?', certa: ['lua', 'Dormir um soninho gostoso!'], final: 'Boa ideia! Dormir faz muito bem!' },
  vergonha: { fala: 'Eu estou com vergonha. O que pode me ajudar?', certa: ['coracao', 'Ficar perto de quem eu gosto!'], final: 'Perto de quem a gente gosta, a vergonha passa!' },
};
export const MALUCAS = [['tenis', 'Morder o tênis!'], ['jacare', 'Virar um jacaré!'], ['melancia', 'Pular numa melancia!'], ['prato', 'Colocar um prato na cabeça!'], ['pipoca', 'Tomar banho de pipoca!']];

// "e você?": toda resposta é certa
export const HOJE = {
  feliz: 'Que bom! Eu também fico feliz com você aqui!',
  triste: 'Tudo bem ficar triste. Conta para um adulto que cuida de você. Um abraço bem apertado!',
  brava: 'Tudo bem ficar com raiva. Vamos respirar bem fundo?',
  medo: 'Todo mundo tem medo às vezes. Conta para um adulto que cuida de você.',
  surpresa: 'Uau! Que surpresa será que foi?',
  sono: 'Que soninho! Depois da brincadeira, vamos descansar?',
  vergonha: 'Tudo bem ter vergonha. Aqui você pode ser do seu jeito!',
  calma: 'Que delícia ficar calminho!',
};

export const FALAS_SENTIR = {
  qual: 'Cadê a minha cara de', // + "feliz?"
  como: 'Como eu fiquei?',
  careta: 'Agora faz a cara de', // + "brava, igual a mim!"
  caretaFim: ['Que cara linda!', 'Adorei a sua cara!'],
  hoje: 'E você? Como você está hoje?',
  respirar: 'Vamos respirar juntos? Toca no balão!',
  puxa: 'Puxa o ar pelo nariz.', solta: 'Solta o ar bem devagar.',
  respirarFim: 'Ah, que gostoso! Fiquei bem calma.',
  fim: 'Todo sentimento é importante. Obrigada por me ajudar!',
};
