// Cérebro único: junta o dia inteiro num estado, lendo quem já decide cada coisa.
(() => {
  const CHAVES = ['hcafe', 'halm', 'hlan', 'hjan'] as const;
  const PADRAO = ['07:30', '12:30', '16:00', '20:00'];
  const hhmm = (d: Date) =>
    String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

  /* o teste de 7 dias em andamento, de qualquer uma das quatro fontes: um por vez */
  function compromisso(hoje = today()): DecisaoDia['compromisso'] {
    const dentro = (ini: unknown) => {
      const n = typeof ini == 'string' ? diasEntre(ini, hoje) : -1;
      return n >= 0 && n < 7;
    };
    const r = docs.recomeco as MemoriaRecomeco | undefined;
    if (r?.meta && dentro(r.ini)) return 'recomeco';
    if (dentro((docs.padroes as MemoriaPadroes | undefined)?.teste?.ini)) return 'padroes';
    if (dentro(docs.passo?.ini)) return 'passo';
    if (dentro(docs.testesono?.date)) return 'sono';
    return null;
  }

  const desligado = () => !!(docs.memoria as MemoriaApp | undefined)?.off;

  function ler(hoje = today()): EstadoDia {
    const p = pfDia(hoje),
      d = planOf(hoje),
      wd = D8(hoje).getDay(),
      feito = !!docs['treino-' + hoje];
    const forca = d.k == 'forca';
    const duracao = d.k == 'descanso' ? 0 : forca ? mins(d.v!, wd, hoje) : d.min || 0;
    const t = d.k == 'descanso' ? null : horaTreino(wd, duracao, hoje);
    const m = window.Motivos?.hoje(hoje);
    /* os motivos já consultam a dose: há corte quando alguma linha fala de séries */
    const E = m?.ids.length ? evo() : null;
    const cortes = !!E && m!.ids.some(id => doseDe(id, E, hoje).cortes?.length);
    const comidas = mealsOf(hoje)
      .filter(([, x]) => !x.bebida)
      .map(([, x]) => x.name as string);
    const puladas = (docs['pula-' + hoje]?.i as number[] | undefined) || [];
    const replano = docs['replano-' + hoje];
    return {
      hoje,
      agora: hhmm(new Date()),
      acorda: p.hacorda || p.hcafe || '07:00',
      travado: !!p.care.block || !!p.pend,
      doente: window.Imprevistos?.no(docs, hoje)?.tipo == 'doente',
      tipo: d.k,
      hora: t?.h || null,
      curto: !!t?.curto,
      replanoCurto: !!replano?.curto,
      replanejado: !!replano,
      duracao,
      cortes,
      feito,
      semPergunta: !!p.care.d.ta,
      refeicoes: MENU.map(([nome], i) => ({
        i,
        h: (p[CHAVES[i]] as string) || PADRAO[i],
        feita: comidas.includes(nome),
        pulada: puladas.includes(i),
        faz: !!pickOf(i)[0],
      })).filter(r => r.faz || r.feita || r.pulada),
      deitar: window.SonoDeitar?.cama(hoje) || p.hdorme || '23:00',
      motivos: m?.linhas || [],
      compromisso: compromisso(hoje),
    };
  }

  const hoje = () => window.CerebroRegras.decidir(ler());

  window.Cerebro = {
    ler,
    decidir: e => window.CerebroRegras.decidir(e),
    aceita: (id, d, x) => window.CerebroRegras.aceita(id, d, x),
    hoje,
    compromisso,
    desligado,
  };
})();
