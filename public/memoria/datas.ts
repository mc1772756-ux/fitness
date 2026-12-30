// Datas escritas do jeito da pessoa ("sábado", "dia 12", "semana que vem"). Puro, sem tela.
(() => {
  const SEMANA = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  const NOME = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MESES = [
    'janeiro',
    'fevereiro',
    'marco',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];
  const data = (d: string) => new Date(d + 'T12:00Z');
  const soma = (d: string, n: number) =>
    new Date(data(d).getTime() + n * 864e5).toISOString().slice(0, 10);
  const semana = (d: string) => data(d).getUTCDay();
  /* a próxima vez desse dia da semana, contando hoje */
  const proximo = (hoje: string, wd: number) => soma(hoje, (wd - semana(hoje) + 7) % 7);

  function doMes(hoje: string, dia: number, mes?: number) {
    let a = +hoje.slice(0, 4),
      m = mes ?? +hoje.slice(5, 7) - 1;
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.UTC(a, m, dia, 12));
      const t = d.toISOString().slice(0, 10);
      if (d.getUTCDate() == dia && t >= hoje) return t;
      if (mes === undefined) m++;
      else a++;
    }
    return '';
  }

  /* um dia citado no texto já sem acento; '' quando não há */
  function um(t: string, hoje: string) {
    if (/\bdepois de amanha\b/.test(t)) return soma(hoje, 2);
    if (/\bamanha\b/.test(t)) return soma(hoje, 1);
    if (/\bhoje\b/.test(t)) return hoje;
    const m = new RegExp(`\\bdia (\\d{1,2})(?: de (${MESES.join('|')}))?\\b`).exec(t);
    if (m) return doMes(hoje, +m[1], m[2] ? MESES.indexOf(m[2]) : undefined);
    const wd = SEMANA.findIndex(n => new RegExp(`\\b${n}\\b`).test(t));
    return wd < 0 ? '' : proximo(hoje, wd);
  }

  /* o período citado, ou nada */
  function achar(t: string, hoje: string): { de: string; ate: string } | null {
    const ate = /\bate (.+)/.exec(t);
    if (ate) {
      const fim = um(ate[1], hoje);
      const ini = um(t.slice(0, ate.index), hoje) || hoje;
      if (fim && fim >= ini) return { de: ini, ate: fim };
    }
    let de = um(t, hoje);
    if (!de && /\b(fim de semana|fds)\b/.test(t)) {
      const sab = proximo(hoje, 6);
      de = semana(hoje) == 0 ? hoje : sab;
      return { de, ate: semana(de) == 0 ? de : soma(de, 1) };
    }
    if (!de && /\bsemana que vem\b/.test(t)) {
      const seg = soma(hoje, (1 - semana(hoje) + 7) % 7 || 7);
      return { de: seg, ate: soma(seg, 6) };
    }
    const n = /\b(\d{1,2}) dias\b/.exec(t);
    if (n && +n[1] > 0) {
      const ini = de || hoje;
      return { de: ini, ate: soma(ini, Math.min(+n[1], 30) - 1) };
    }
    return de ? { de, ate: de } : null;
  }

  /* "sábado, 3 de janeiro" */
  function extenso(d: string) {
    const m = data(d);
    const mes = MESES[m.getUTCMonth()].replace('marco', 'março');
    return `${NOME[m.getUTCDay()]}, ${m.getUTCDate()} de ${mes}`;
  }

  window.Datas = { achar, extenso, soma, semana, NOME };
})();
