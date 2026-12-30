// Dias especiais: feriado, ponto facultativo, aniversário e volta de viagem. Valem só no dia, com Desfazer.
(() => {
  const memoria = () => (docs.memoria || {}) as MemoriaApp;
  const FIXOS: Record<string, string> = {
    '01-01': 'Ano-Novo',
    '04-21': 'Tiradentes',
    '05-01': 'Dia do Trabalho',
    '09-07': 'Independência',
    '10-12': 'Nossa Senhora Aparecida',
    '11-02': 'Finados',
    '11-15': 'Proclamação da República',
    '11-20': 'Consciência Negra',
    '12-25': 'Natal',
  };

  /* domingo de Páscoa (conta de Meeus) */
  function pascoa(a: number) {
    const g = a % 19,
      c = Math.floor(a / 100),
      r = a % 100,
      h = (19 * g + c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 15) % 30,
      l = (32 + 2 * (c % 4) + 2 * Math.floor(r / 4) - h - (r % 4)) % 7,
      m = Math.floor((g + 11 * h + 22 * l) / 451),
      n = h + l - 7 * m + 114;
    return Date.UTC(a, Math.floor(n / 31) - 1, (n % 31) + 1, 12);
  }

  function feriado(dia: string) {
    const fixo = FIXOS[dia.slice(5)];
    if (fixo) return fixo;
    const n = Math.round((Date.parse(dia + 'T12:00Z') - pascoa(+dia.slice(0, 4))) / 864e5);
    return n == -2 ? 'Sexta-feira Santa' : '';
  }

  /* não é feriado nacional: só há folga se a pessoa disser */
  function facultativo(dia: string) {
    const n = Math.round((Date.parse(dia + 'T12:00Z') - pascoa(+dia.slice(0, 4))) / 864e5);
    return n == -48 || n == -47 ? 'Carnaval' : n == 60 ? 'Corpus Christi' : '';
  }

  const TRABALHO = /trabalh|emprego|servi[cç]o|escola|faculdade|est[aá]gio|plant[aã]o/i;
  /* no feriado, trabalho e estudo não ocupam horário */
  function compromissos<T extends { n?: string; aula?: unknown }>(l: T[], dia: string): T[] {
    if (!dia) return l;
    const livre = memoria().folga?.[dia] || (feriado(dia) && !memoria().sem?.[dia]);
    if (!livre) return l;
    return l.filter(c => c.aula || !TRABALHO.test(c.n || ''));
  }

  /* 29/02 é comemorado em 28/02 nos anos sem ele */
  function aniversario(dia: string, aniv = memoria().aniv) {
    if (!aniv) return false;
    if (dia.slice(5) == aniv) return true;
    const a = +dia.slice(0, 4),
      bissexto = a % 4 == 0 && (a % 100 != 0 || a % 400 == 0);
    return aniv == '02-29' && !bissexto && dia.slice(5) == '02-28';
  }

  const voltou = (d: Record<string, Registro>, dia: string) =>
    Object.values(d).some(
      v => v.type == 'evento' && v.tipo == 'viagem' && Datas.soma(String(v.ate), 1) == dia,
    );
  /* quem desfez 2 vezes passa a ser perguntado antes */
  const leveNaVolta = (dia: string) =>
    voltou(docs, dia) && !memoria().sem?.[dia] && (memoria().naos?.viagem || []).length < 2;

  function desfazer(dia: string, tipo?: TipoNao) {
    const antes = memoria().sem;
    if (tipo) Nao.anotar(tipo);
    Memoria.gravar({ sem: { ...antes, [dia]: 1 } });
    toast('Desfeito.', 'Refazer', () => Memoria.gravar({ sem: antes }));
  }

  /* 1: folga; 0: trabalha, e não pergunto de novo */
  function folgar(dia: string, folga = 1) {
    const antes = memoria().folga;
    Memoria.gravar({ folga: { ...antes, [dia]: folga } });
    toast(folga ? 'Anotado: folga hoje.' : 'Anotado: você trabalha hoje.', 'Desfazer', () =>
      Memoria.gravar({ folga: antes }),
    );
  }

  function recado(hoje: string): Recado | null {
    const id = 'especial';
    const ok: BotaoMemoria = { r: 'Entendi', a: 'fechar' };
    const base = (t: string, porque: string, b: BotaoMemoria[]) => ({ id, t, q: [porque], b });
    if (aniversario(hoje))
      return base('Parabéns! Hoje o treino é só se você quiser.', 'Você me contou a data.', [ok]);
    if (leveNaVolta(hoje))
      return base(
        'Bem de volta. Deixei o primeiro treino mais leve. Vale rever a compra.',
        'Ontem terminou a viagem que você anotou.',
        [ok, { r: 'Desfazer', a: 'faz', faz: () => desfazer(hoje, 'viagem') }],
      );
    const f = feriado(hoje);
    const trabalho = pf().compromissos.some(
      c => !c.aula && TRABALHO.test(c.n || '') && c.dias.map(Number).includes(Datas.semana(hoje)),
    );
    const pf2 = facultativo(hoje);
    if (pf2 && trabalho && memoria().folga?.[hoje] === undefined)
      return base(`Hoje é ${pf2}, ponto facultativo. Você trabalha?`, 'Nem todos têm folga.', [
        { r: 'Trabalho', a: 'faz', faz: () => folgar(hoje, 0) },
        { r: 'Estou de folga', a: 'faz', faz: () => folgar(hoje) },
      ]);
    if (f && trabalho && !memoria().sem?.[hoje])
      return base(
        `Hoje é ${f}: não contei o seu trabalho no horário do treino.`,
        'É feriado nacional.',
        [ok, { r: 'Trabalho hoje', a: 'faz', faz: () => desfazer(hoje) }],
      );
    return null;
  }

  window.Especiais = {
    ...{ pascoa, feriado, facultativo, compromissos },
    ...{ aniversario, voltou, leveNaVolta, recado },
  };
})();
