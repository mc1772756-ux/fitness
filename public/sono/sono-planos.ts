// Aba Sono: contas da hora de deitar, do sono ideal, do teste de 1 semana e do fim de semana.
// Funções puras. Os horários são os da pessoa, então valem também para quem dorme de dia.
(() => {
  const A = () => globalThis.SonoAnalise;
  const diaDaSemana = (dia: string) => new Date(dia + 'T12:00Z').getUTCDay();
  // distância no relógio, de -720 a 719 minutos
  const desvio = (de: number, para: number) => ((((para - de + 720) % 1440) + 1440) % 1440) - 720;

  // O próximo acordar: hoje, se ainda não chegou a hora; senão, amanhã.
  const alvo = (agora: number, hoje: string, acordar: string) =>
    agora < A().minutos(acordar) ? hoje : A().somaDia(hoje, 1);

  // 97: a hora de deitar a partir da hora de acordar, da idade, da falta e do treino.
  function deitar(d: {
    acordar: string;
    min: number;
    max: number;
    cedo: number;
    horasFalta: number;
    treino: boolean;
    ideal?: number;
  }) {
    const motivos = [`Você acorda às ${d.acordar}.`];
    let meta = d.min * 60;
    if (d.ideal) {
      meta = Math.max(d.min, d.ideal) * 60;
      motivos.push(`Meta: ${texto(meta)} de sono, o seu melhor até agora.`);
    } else if (d.treino) {
      meta += 30;
      motivos.push(`Tem treino no dia: meta de ${texto(meta)} de sono.`);
    } else motivos.push(`Meta para a sua idade: ${texto(meta)} de sono.`);
    const extra = d.horasFalta > 0 ? d.cedo : 0;
    const total = Math.min(d.max * 60, meta + extra);
    if (total > meta)
      motivos.push(
        `Mais ${texto(total - meta)}: faltou${d.horasFalta > 1 ? 'ram' : ''} ` +
          `${d.horasFalta} h na semana.`,
      );
    motivos.push('A conta já deixa 15 minutos para pegar no sono.');
    return { hora: A().hhmm(A().minutos(d.acordar) - total - 15), sono: total, motivos };
  }

  const texto = (min: number) =>
    min < 60
      ? `${min} min`
      : `${Math.floor(min / 60)} h` + (min % 60 ? ' ' + String(min % 60).padStart(2, '0') : '');

  const NOTA: Record<string, number> = { bem: 1, medio: 0.5, mal: 0 };
  const TREINO: Record<string, number> = { facil: 1, bom: 1, dificil: 0 };

  // 98: com quantas horas a pessoa mais acordou bem e treinou bem (últimos 180 dias).
  // Pede 14 noites e pelo menos dois grupos de horas com 4 noites cada.
  function meuSono(docs: Record<string, Registro>, hoje: string) {
    const corte = A().somaDia(hoje, -180);
    const grupos = new Map<
      number,
      { n: number; bem: number; como: number; bons: number; t: number }
    >();
    let noites = 0;
    for (const r of Object.values(docs)) {
      if (r.type !== 'sono' || !(r.h >= 4 && r.h <= 9) || !(r.date! >= corte)) continue;
      const fb = docs['treino-' + r.date]?.fb as string;
      if (!(r.como in NOTA) && !(fb in TREINO)) continue;
      const g = grupos.get(r.h) || { n: 0, bem: 0, como: 0, bons: 0, t: 0 };
      grupos.set(r.h, g);
      noites++;
      g.n++;
      if (r.como in NOTA) {
        g.como++;
        g.bem += NOTA[r.como];
      }
      if (fb in TREINO) {
        g.t++;
        g.bons += TREINO[fb];
      }
    }
    const lista = [...grupos]
      .filter(([, g]) => g.n >= 4)
      .map(([h, g]) => {
        const partes = [];
        if (g.como) partes.push(g.bem / g.como);
        if (g.t) partes.push(g.bons / g.t);
        return { h, ...g, nota: partes.reduce((s, x) => s + x, 0) / partes.length };
      })
      .sort((a, b) => b.nota - a.nota || b.h - a.h);
    if (noites < 14 || lista.length < 2) return { noites, melhor: null };
    return { noites, melhor: lista[0] };
  }

  // 99: a semana antes (noites até o dia do começo) e a semana do teste (as 7 seguintes).
  function comparar(
    docs: Record<string, Registro>,
    ini: string,
    ruim: (r?: NoiteAnotada) => boolean,
  ) {
    const semana = (de: number) => {
      const l = [0, 1, 2, 3, 4, 5, 6]
        .map(i => docs['sono-' + A().somaDia(ini, de + i)])
        .filter(r => r && (r.como || r.h));
      const h = l.map(r => r.h as number).filter(v => v >= 4);
      return {
        noites: l.length,
        media: h.length ? h.reduce((s, v) => s + v, 0) / h.length : 0,
        ruins: l.filter(ruim).length,
      };
    };
    return { antes: semana(-6), depois: semana(1) };
  }

  // 100: quanto o último sábado e domingo saíram do horário de levantar de costume (minutos).
  function fimDeSemana(docs: Record<string, Registro>, hoje: string, padrao: string) {
    const uteis: number[] = [],
      folga: number[] = [];
    const base = A().minutos(padrao);
    for (let i = 0; i < 28; i++) {
      const dia = A().somaDia(hoje, -i);
      const v = docs['sono-' + dia]?.levantou as string | undefined;
      if (!A().valida(v)) continue;
      const fds = [0, 6].includes(diaDaSemana(dia));
      if (!fds) uteis.push(desvio(base, A().minutos(v!)));
      else if (i < 9 && folga.length < 2) folga.push(A().minutos(v!));
    }
    const media = uteis.length >= 3 ? uteis.reduce((s, x) => s + x, 0) / uteis.length : 0;
    const usual = base + Math.round(media);
    const atraso = Math.max(0, ...folga.map(v => desvio(usual, v)));
    return { usual: A().hhmm(usual), atraso: Math.round(atraso) };
  }

  globalThis.SonoPlanos = { alvo, deitar, meuSono, comparar, fimDeSemana, texto, diaDaSemana };
})();
