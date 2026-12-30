/* ---------- Treino guiado: a frase do fim ---------- */
/* A frase de fim gravada; sem ela, o aviso ou o treinador de sempre. Roda antes de salvar
   o treino, para "anteriores" não contar o de hoje. */
function frasePeloFim(dt: string, curto: Curto, ids: string[]) {
  const reserva = () => {
    window.Voz?.fim();
    window.Aviso?.fim(somLig ? AC : null);
  };
  if (!window.Falas?.ligado() || !somLig) return reserva();
  const anteriores = Object.values(docs)
    .filter(v => v.type == 'treino' && v.date! < dt)
    .map(v => v.date!);
  /* os dois dias de força anteriores do plano foram feitos */
  const plano = weekPlan().o;
  const passados = [];
  for (let n = 1; n <= 14 && passados.length < 2; n++) {
    const d = new Date(Date.parse(dt) - n * 864e5);
    if (plano[d.getUTCDay()]?.k == 'forca') passados.push(d.toISOString().slice(0, 10));
  }
  const id = FraseFim.escolher(
    {
      data: dt,
      hora: new Date().getHours(),
      anteriores,
      recorde: ids.some(x => {
        const h = cargas(x);
        const hoje = h.filter(c => c.date == dt).map(c => c.kg);
        const antes = h.filter(c => c.date! < dt).map(c => c.kg);
        return hoje.length && antes.length && Math.max(...hoje) > Math.max(...antes);
      }),
      dormiuMal: !!window.Sono?.leve(docs, dt),
      seguidos: passados.length == 2 && passados.every(d => anteriores.includes(d)),
      curto: !!curto,
    },
    Math.random,
    Rodizio.recentes('fala.fim', dt),
  );
  Rodizio.anotar('fala.fim', id, dt, String(Date.now()));
  window.Voz?.parar();
  /* a pausa deixa a fanfarra do fim acabar */
  const nomes = window.Nomes?.falas(base().nome) ?? [];
  const frase = (espera: number) =>
    Falas.tocar('fim', [id], { espera }).then(tocou => tocou === false && reserva());
  if (!nomes.length) return void frase(1.2);
  /* o nome antes da frase; se algo cortar o nome, a frase também não toca */
  Falas.tocar('nomes', nomes, { espera: 1.2 }).then(tocou => {
    if (tocou !== null) frase(tocou ? 0 : 1.2);
  });
}
