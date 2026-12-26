// Aprende o ritmo de quem treina e corrige a duração prevista.
(() => {
  const FIXO = 360; // aquecimento, alongamento e trocas, em segundos
  const SERIE = 40; // tempo real medido de uma série por repetição
  const SERIE_POR_LADO = 75; // e os 5 s da troca de lado
  const ULTIMOS = 5; // treinos medidos que entram na conta
  const CONFIANCA = 3; // treinos para a correção valer por inteiro

  const previsto = (series: SeriePrevista[]) =>
    series.reduce(
      (soma: number, s: SeriePrevista) => soma + (s.lado ? SERIE_POR_LADO : SERIE) + s.descanso,
      FIXO,
    );

  // Devolve tempo real / previsto, ou null se o treino não serve de medida.
  function medir(segundos: number, feitas: SeriePrevista[], planejadas: number) {
    if (feitas.length < planejadas / 2) return null;
    const ritmo = segundos / previsto(feitas);
    // fora desta faixa: toques seguidos para pular, ou app esquecido aberto
    if (ritmo < 0.5 || ritmo > 2) return null;
    return Math.round(ritmo * 100) / 100;
  }

  const medidos = (docs: Record<string, Registro>) =>
    Object.values(docs)
      .filter(d => d && d.type === 'treino' && d.ritmo)
      .sort((a, b) => b.at! - a.at!)
      .slice(0, ULTIMOS)
      .map(d => d.ritmo);

  // Mediana: um treino fora do comum quase não mexe na previsão.
  function fator(docs: Record<string, Registro>) {
    const r = medidos(docs).sort((a, b) => a - b);
    if (!r.length) return 1;
    const meio = Math.floor(r.length / 2);
    const mediana = r.length % 2 ? r[meio] : (r[meio - 1] + r[meio]) / 2;
    const peso = Math.min(r.length, CONFIANCA) / CONFIANCA;
    return 1 + (mediana - 1) * peso;
  }

  const temMedida = (docs: Record<string, Registro>) => medidos(docs).length > 0;

  globalThis.Duracao = { previsto, medir, fator, temMedida };
})();
