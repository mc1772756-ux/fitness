/* Contas do futuro simulado, sem tela.
   Peso: modelo linearizado de Hall e Chow (2011, https://doi.org/10.3945/ajcn.111.014399): a
   mudança diária de energia dividida por 22 kcal/kg/dia é o efeito final, que chega aos poucos
   (constante de tempo de 9100 / 22 dias).
   Força: reta das cargas da própria pessoa, que perde ritmo com o tempo. */
(() => {
  const E = 22,
    RO = 9100;
  const dia = (d: string) => Date.parse(d + 'T12:00Z') / 864e5;

  /* quilos depois de `dias` mudando `kcal` por dia */
  const efeito = (kcal: number, dias: number) => (kcal / E) * (1 - Math.exp((-dias * E) / RO));

  /* Faixa da diferença de peso até o dia `dias`. `menos`: kcal por dia a menos com a mudança.
     `ritmo`: % do peso por semana das pesagens (null: sem base, só o efeito da mudança).
     Vai de metade da mudança cumprida até toda ela, mais 0,5 kg de água para cada lado. */
  function peso(menos: number, dias: number, atual: number, ritmo: number | null) {
    const segue = ritmo === null ? 0 : efeito((((ritmo / 100) * atual) / 7) * RO, dias),
      agua = 0.5 * Math.min(1, dias / 14),
      metade = segue - efeito(menos / 2, dias),
      toda = segue - efeito(menos, dias);
    return {
      de: Math.min(metade, toda) - agua,
      ate: Math.max(metade, toda) + agua,
      meio: (metade + toda) / 2,
    };
  }

  /* Com 6 ou mais registros em 4 semanas ou mais: a faixa de carga daqui a `dias`. `mais`: quantas
     vezes o número de treinos de força cresce (1,33 = de 3 para 4). Nunca passa de 10% a cada
     4 semanas, o teto de progressão do app. */
  function forca(
    cargas: { date: string; kg: number }[],
    hoje: string,
    dias: number,
    mais = 1,
  ): { hoje: number; de: number; ate: number } | null {
    const l = cargas.filter(c => dia(hoje) - dia(c.date) <= 84 && c.date <= hoje);
    if (l.length < 6) return null;
    const x = l.map(c => dia(c.date) - dia(l[0].date));
    if (x.at(-1)! < 28) return null;
    const media = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length,
      y = l.map(c => c.kg),
      mx = media(x),
      my = media(y);
    const cima = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0),
      baixo = x.reduce((s, v) => s + (v - mx) ** 2, 0),
      inclinacao = Math.max(0, cima / baixo);
    /* mais dias só ajudam porque somam séries: efeito pequeno */
    const ganho = inclinacao * (1 + 0.25 * (mais - 1)) * 60 * (1 - Math.exp(-dias / 60)),
      atual = y.at(-1)!,
      teto = atual * 1.1 ** (dias / 28);
    return {
      hoje: atual,
      de: Math.min(teto, atual + ganho * 0.5),
      ate: Math.min(teto, atual + ganho * 1.5),
    };
  }

  /* suco só conta como adoçado com açúcar, néctar ou caldo de cana */
  const SUCO_DOCE = /^(Suco|Outro suco)[^,]* com açúcar|^(Néctar|Caldo de cana)/;

  window.FuturoConta = { efeito, peso, forca, SUCO_DOCE };
})();
