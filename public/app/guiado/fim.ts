/* ---------- Treino guiado: a frase do fim ---------- */
/* A frase de fim gravada; sem ela, o aviso ou o treinador de sempre. Roda antes de salvar
   o treino, para "anteriores" não contar o de hoje. */
function frasePeloFim(dt: string, curto: any, ids: any) {
  const reserva: any = () => {
    window.Voz?.fim();
    window.Aviso?.fim(somLig ? AC : null);
  };
  if (!window.Falas?.ligado() || !somLig) return reserva();
  const anteriores = Object.values(docs)
    .filter(v => v.type == 'treino' && v.date! < dt)
    .map(v => v.date);
  /* os dois dias de força anteriores do plano foram feitos */
  const plano: any = weekPlan().o;
  const passados = [];
  for (let n = 1; n <= 14 && passados.length < 2; n++) {
    const d = new Date(Date.parse(dt) - n * 864e5);
    if (plano[d.getUTCDay()]?.k == 'forca') passados.push(d.toISOString().slice(0, 10));
  }
  const id = FraseFim.escolher({
    data: dt,
    hora: new Date().getHours(),
    anteriores,
    recorde: ids.some((x: any) => {
      const h = cargas(x);
      const hoje = h.filter(c => c.date == dt).map(c => c.kg);
      const antes = h.filter(c => c.date! < dt).map(c => c.kg);
      return hoje.length && antes.length && Math.max(...hoje) > Math.max(...antes);
    }),
    dormiuMal: !!window.Sono?.leve(docs, dt),
    seguidos: passados.length == 2 && passados.every(d => anteriores.includes(d)),
    curto: !!curto,
  });
  window.Voz?.parar();
  /* a pausa deixa a fanfarra do fim acabar */
  Falas.tocar('fim', [id], { espera: 1.2 }).then((tocou: any) => tocou === false && reserva());
}
