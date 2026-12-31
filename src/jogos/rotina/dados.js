// Meu dia: cuidados do dia a dia. Cada brincadeira termina com um convite para fazer de verdade.
export const FALAS_ROTINA = {
  dentes: 'Hora de escovar os dentes! Passa a escova em cada sujeirinha.',
  dentesFim: 'Que sorriso brilhante!',
  maos: 'Hora de lavar as mãos! Esfrega bem com o sabonete.',
  maosFim: 'Mãos limpinhas e cheirosas!',
  guardar: 'Quanta bagunça! Toca nos brinquedos para guardar.',
  onde: 'Vamos guardar tudo! Onde fica isso?', ondeIsso: 'Onde fica isso?',
  guardarFim: 'Tudo no lugar! Ficou lindo!',
  dormir: 'É hora de dormir. Apaga as luzes, uma por uma.',
  dormirFim: 'Boa noite! Durma bem!',
  ordemFim: 'Isso! Bem nessa ordem!',
  primeiro: 'O que vem primeiro?', depois: 'E depois?',
};
// Passos em ordem. Só entram sequências em que a ordem é clara (não a de cada família).
export const ORDENS = [
  { nome: 'manha', passos: [['sol-nascendo', 'Acordar!'], ['pao', 'Tomar café!'], ['escova-de-dentes', 'Escovar os dentes!']] },
  { nome: 'maos', passos: [['torneira', 'Molhar as mãos!'], ['sabonete', 'Passar sabonete!'], ['mao', 'Mãos limpinhas!']] },
  { nome: 'passeio', passos: [['meias', 'Colocar a meia!'], ['tenis', 'Colocar o tênis!'], ['bicicleta', 'Sair para passear!']] },
  { nome: 'lanche', passos: [['cesta', 'Pegar a fruta!'], ['torneira', 'Lavar a fruta!'], ['boca', 'Comer a fruta!']] },
  { nome: 'planta', passos: [['vaso', 'Colocar a sementinha na terra!'], ['muda', 'Nasceu uma plantinha!'], ['flor', 'Olha a flor!']] },
  { nome: 'noite', passos: [['ursinho', 'Guardar os brinquedos!'], ['escova-de-dentes', 'Escovar os dentes!'], ['lua', 'Dormir!']] },
];
export const VESTIR = [
  { cena: 'frio', arte: 'boneco-de-neve', fala: 'Está muito frio! O que eu visto?', certas: ['casaco', 'cachecol', 'luvas'], final: 'Agora fiquei quentinha!' },
  { cena: 'chuva', arte: 'nuvem', fala: 'Está chovendo! O que eu levo?', certas: ['guarda-chuva'], final: 'Assim eu não me molho!' },
  { cena: 'sol', arte: 'sol', fala: 'Que sol forte! O que eu coloco?', certas: ['chapeu', 'bone', 'oculos'], final: 'Assim eu me protejo do sol!' },
  { cena: 'pes', arte: 'pe', fala: 'Eu vou passear! O que eu coloco no pé?', certas: ['tenis', 'meias'], final: 'Meu pé está pronto para passear!' },
];
export const NAO_VESTE = ['panqueca', 'peixe', 'melancia', 'trem', 'bolo', 'pizza', 'cacto'];
export const CAIXAS = {
  brinquedos: { arte: 'ursinho', cor: '#8FD8E8', coisas: ['bola', 'carro', 'dado', 'pipa', 'ioio', 'quebra-cabeca', 'trem'] },
  roupas: { arte: 'camiseta', cor: '#F8C3D6', coisas: ['meias', 'calca', 'vestido', 'casaco', 'luvas', 'cachecol'] },
  comidas: { arte: 'maca', cor: '#BCE5A0', coisas: ['banana', 'pao', 'queijo', 'leite', 'cenoura', 'biscoito', 'uva'] },
};
export const CONVITES = {
  dentes: 'Agora é a sua vez! Hoje, escova os dentes bem escovadinho.', maos: 'Agora é a sua vez! Antes de comer, lava as mãos.',
  guardar: 'Agora é a sua vez! Guarda um brinquedo de verdade.', dormir: 'Agora é a sua vez! Hoje, dorme bem gostoso.',
  ordem: 'Agora é a sua vez! Conta para um adulto o que você faz primeiro.', vestir: 'Agora é a sua vez! Escolhe a sua roupa de hoje.',
};
