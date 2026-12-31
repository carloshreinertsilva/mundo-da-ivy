// Karaokê: letra (em sílabas) + melodia. Cada sílaba casa com uma nota; o teste e2e/jogos/karaoke-letras.mjs confere.
//   Notação da letra: "-" separa sílabas da mesma palavra; "~" junta duas palavras cantadas numa nota só ("guar-da~a");
//   espaço separa palavras. Um verso por frase da melodia.
// Só entram cantigas tradicionais (domínio público) e canções próprias do Mundo da Ivy.
import { CANCOES, lerMelodia } from '../musica/cancoes.js';

const PROPRIAS = {
  bomdia: {
    titulo: 'Bom dia, sol', bpm: 104,
    melodia: `C4 E4:0.5 G4:0.5 G4:2 C4 E4:0.5 G4:0.5 G4:2 | A4:0.5 A4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 F4:0.5 E4:0.5 D4 D4:2 |
              C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4 E4 A4 G4:2 | G4:0.5 F4:0.5 E4:0.5 D4:0.5 E4:0.5 D4:0.5 B3 C4:2`,
    versos: [['Bom di-a sol, bom di-a flor!', 'sol-nascendo'], ['Bom di-a, A-mo-ra, va-mos brin-car!', 'cachorro'],
      ['A-bre~a ja-ne-la, dei-xa~en-trar', 'janela'], ['a luz do di-a pra can-tar!', 'nota-musical']],
  },
  escova: {
    titulo: 'Escova, escova', bpm: 112,
    melodia: `G4:0.5 G4 E4:0.5 G4:0.5 G4 E4:0.5 F4:0.5 F4:0.5 D4:0.5 F4:0.5 E4:2 | C4:0.5 E4 E4:0.5 D4:0.5 F4 F4:0.5 E4:0.5 D4:0.5 G4:2 |
              G4:0.5 A4 A4:0.5 G4:0.5 E4:0.5 F4:0.5 G4 F4:0.5 E4:2 | D4:0.5 D4:0.5 E4:0.5 F4:0.5 E4 D4 B3 C4:2`,
    versos: [['Es-co-va, es-co-va, pra lá e pra cá,', 'escova-de-dentes'], ['em ci-ma, em-bai-xo, sem pa-rar!', 'dente'],
      ['Meu den-te fi-ca bem bran-qui-nho', 'dente'], ['e~o meu sor-ri-so vai bri-lhar!', 'brilhos']],
  },
  guarda: {
    titulo: 'Cada coisa no lugar', bpm: 108,
    melodia: `C4:0.5 E4:0.5 C4:0.5 E4:0.5 G4:0.5 G4:0.5 A4 G4 | F4:0.5 F4:0.5 F4 E4:0.5 E4:0.5 D4 D4 |
              C4:0.5 E4:0.5 G4 A4 G4:0.5 E4:0.5 G4:2 | F4:0.5 E4:0.5 D4:0.5 E4:0.5 F4:0.5 D4 C4:2`,
    versos: [['Guar-da, guar-da, guar-da~a bo-la,', 'bola'], ['guar-da~o trem e~o car-ri-nho!', 'carro'],
      ['Ca-da coi-sa no lu-gar,', 'cesta'], ['e~o quar-to~ar-ru-ma-di-nho!', 'casa']],
  },
};
const TRADICIONAIS = {
  ciranda: [['Ci-ran-da, ci-ran-di-nha,', 'flor'], ['va-mos to-dos ci-ran-dar!', 'aceno'], ['Va-mos dar a mei-a vol-ta,', 'pegadas'], ['vol-ta~e mei-a va-mos dar!', 'flor']],
  balao: [['Cai, cai, ba-lão!', 'balao'], ['Cai, cai, ba-lão!', 'balao'], ['Na ru-a do sa-bão!', 'sabonete'], ['Não cai, não!', 'balao'], ['Não cai, não!', 'balao'], ['Não cai, não!', 'balao'], ['Cai a-qui na mi-nha mão!', 'mao']],
  marcha: [['Mar-cha, sol-da-do,', 'tambor'], ['ca-be-ça de pa-pel!', 'chapeu'], ['Se não mar-char di-rei-to,', 'pe'], ['vai pre-so pro quar-tel!', 'castelo'],
    ['O quar-tel pe-gou fo-go,', 'caminhao-bombeiro'], ['a po-lí-cia deu si-nal!', 'sino'], ['A-co-de,~a-co-de,~a-co-de', 'ambulancia'], ['a ban-dei-ra na-cio-nal!', 'estrela']],
  pirulito: [['Pi-ru-li-to que ba-te, ba-te,', 'pirulito'], ['pi-ru-li-to que já ba-teu!', 'pirulito'], ['Quem gos-ta de mim é e-la,', 'coracao'], ['quem gos-ta de-la sou eu!', 'coracao']],
  doremifa: [['Dó, ré, mi, fá, fá, fá!', 'nota-musical'], ['Dó, ré, dó, ré, ré, ré!', 'sino'], ['Dó, sol, fá, mi, mi, mi!', 'violino'], ['Dó, ré, mi, fá, fá, fá!', 'nota-musical']],
};

/** "guar-da~a bo-la," -> [{ t: 'Guar', fim: false }, { t: 'da a', fim: true }, ...] */
export function silabas(verso) {
  return verso.split(' ').flatMap((p) => { const s = p.split('-'); return s.map((t, i) => ({ t: t.replace(/~/g, ' '), fim: i === s.length - 1 })); });
}
/** o verso como se escreve (para a voz): "Guarda, guarda, guarda a bola," -> sem vírgula solta no fim */
export const escrito = (verso) => { const s = verso.replace(/-/g, '').replace(/~/g, ' ').replace(/,$/, '.'); return s.charAt(0).toUpperCase() + s.slice(1); };

export function carregarCancao(id) {
  const base = PROPRIAS[id] || CANCOES[id];
  const versos = (PROPRIAS[id]?.versos || TRADICIONAIS[id]).map(([texto, arte]) => ({ texto, arte, silabas: silabas(texto), notas: [] }));
  for (const n of lerMelodia(base.melodia).notas) versos[n.frase]?.notas.push(n);
  return { id, titulo: base.titulo, bpm: base.bpm, versos, frases: lerMelodia(base.melodia).frases };
}
export const TODAS = [...Object.keys(PROPRIAS), ...Object.keys(TRADICIONAIS)];
