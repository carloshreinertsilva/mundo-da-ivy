// "Ivy bilíngue" (opção da Área dos pais, desligada por padrão): a Ivy às vezes completa um elogio ou um
// cumprimento com a mesma expressão no idioma escolhido ("Muito bem! Very good!"). Lido por src/core/voz.js.
// Só as frases desta tabela (ou que COMEÇAM com elas, como "Muito bem! Maçã!") ganham a tradução.
// Módulo puro (sem DOM, sem imports): também é lido por gerar-falas.mjs.

export const BILINGUE = [
  { pt: 'Muito bem!', en: 'Very good!', es: '¡Muy bien!' },
  { pt: 'Isso!', en: "That's it!", es: '¡Eso es!' },
  { pt: 'Acertou!', en: 'You got it!', es: '¡Correcto!' },
  { pt: 'Que demais!', en: 'Awesome!', es: '¡Genial!' },
  { pt: 'Mandou bem!', en: 'Great job!', es: '¡Buen trabajo!' },
  { pt: 'Perfeito!', en: 'Perfect!', es: '¡Perfecto!' },
  { pt: 'Parabéns!', en: 'Congratulations!', es: '¡Felicidades!' },
  { pt: 'Você conseguiu!', en: 'You did it!', es: '¡Lo lograste!' },
  { pt: 'Oi! Vamos brincar?', en: "Hello! Let's play!", es: '¡Hola! ¡A jugar!' },
  { pt: 'Oi de novo!', en: 'Hello again!', es: '¡Hola otra vez!' },
  { pt: 'Oi!', en: 'Hello!', es: '¡Hola!' },
  { pt: 'Hora de descansar! Até amanhã!', en: 'Good night!', es: '¡Buenas noches!' },
];

/** a expressão no idioma (en/es) se o texto em pt-BR for (ou começar com) um elogio/cumprimento da tabela */
export function traducaoBilingue(texto, lang) {
  const t = String(texto || '').trim();
  if (!t || (lang !== 'en' && lang !== 'es')) return null;
  for (const b of BILINGUE) {
    if (t === b.pt || (t.startsWith(b.pt + ' ') && b.pt.length >= 5)) return b[lang];
  }
  return null;
}
