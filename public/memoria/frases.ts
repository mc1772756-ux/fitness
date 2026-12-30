// Recado do dia: as frases ficam em frases/recado.ts e saem em rodízio.
(() => {
  const FRASES = Object.fromEntries(
    Object.entries(Frases.lista)
      .filter(([k]) => k.startsWith('recado.'))
      .map(([k, l]) => [k.slice(7), l]),
  );
  const dizer = (chave: string, hoje: string, dados: DadosFrase = {}) =>
    Frases.dizer('recado.' + chave, dados, { hoje });
  window.FrasesRecado = { FRASES, dizer };
})();
