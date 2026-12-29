// Aba Sono: contas sobre as noites anotadas. Funções puras, sem tocar na tela.
(() => {
  const FATORES: Record<string, string> = {
    cafe: 'Café à tarde ou à noite',
    alcool: 'Bebida alcoólica',
    tela: 'Tela na cama',
    estresse: 'Estresse',
    jantar: 'Jantar tarde',
  };
  // Vistos pelo app nas refeições e treinos anotados; não têm botão para marcar.
  const AUTOMATICOS: Record<string, string> = { treino: 'Treino perto de deitar' };
  const valida = (v?: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v!);
  const minutos = (v: string) => +v.slice(0, 2) * 60 + +v.slice(3, 5);
  const hhmm = (min: number) => {
    const m = ((Math.round(min) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };
  // menor distância no relógio, de -720 a 719 minutos
  const desvio = (de: number, para: number) => ((((para - de + 720) % 1440) + 1440) % 1440) - 720;
  const somaDia = (dia: string, n: number) =>
    new Date(Date.parse(dia + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);

  // Horas inteiras, como na lista da tela (4 = menos de 5, 9 = 9 ou mais).
  // Abaixo de 6 horas arredonda para baixo, para 5h30 contar como noite curta.
  function horas(deitou?: string, levantou?: string) {
    if (!valida(deitou) || !valida(levantou)) return undefined;
    const d = (minutos(levantou!) - minutos(deitou!) + 1440) % 1440;
    if (!d || d > 960) return undefined;
    return Math.min(9, Math.max(4, d < 360 ? Math.floor(d / 60) : Math.round(d / 60)));
  }

  const noites = (docs: Record<string, Registro>, hoje: string, n: number) =>
    Array.from({ length: n }, (_, i) => docs['sono-' + somaDia(hoje, -i)]).filter(Boolean);

  // Média e variação dos horários das últimas 2 semanas (precisa de 3 noites com o horário).
  function regularidade(docs: Record<string, Registro>, hoje: string) {
    const lista = noites(docs, hoje, 14);
    const de = (campo: string) => {
      const v = lista.filter(r => valida(r[campo])).map(r => minutos(r[campo]));
      if (v.length < 3) return null;
      const dif = v.map(x => desvio(v[0], x));
      const media = dif.reduce((s, x) => s + x, 0) / dif.length;
      const varia = dif.reduce((s, x) => s + Math.abs(x - media), 0) / dif.length;
      return { n: v.length, media: hhmm(v[0] + media), varia: Math.round(varia) };
    };
    return { deitar: de('deitou'), levantar: de('levantou') };
  }

  // Anotado no próprio dia, até 2 horas antes de deitar (ou até 3 horas depois).
  // A noite de um dia começa na véspera; quem deita antes do meio-dia, no próprio dia.
  function perto(docs: Record<string, Registro>, dia: string, deitar: string) {
    const d = minutos(deitar);
    const [a, m, n] = somaDia(dia, d < 720 ? 0 : -1)
      .split('-')
      .map(Number);
    const cama = new Date(a, m - 1, n, 0, d).getTime();
    const achou: Record<string, boolean> = {};
    for (const x of Object.values(docs)) {
      const chave = x.type === 'treino' ? 'treino' : x.type === 'meal' ? 'jantar' : '';
      if (!chave || x.bebida || !x.at) continue;
      // anotado depois (outro dia) não diz a que horas foi
      const q = new Date(x.at);
      const noDia = [q.getFullYear(), q.getMonth() + 1, q.getDate()]
        .map(v => String(v).padStart(2, '0'))
        .join('-');
      if (x.date === noDia && x.at >= cama - 72e5 && x.at <= cama + 108e5) achou[chave] = true;
    }
    return achou;
  }

  const marcou = (r: Registro, k: string) => Array.isArray(r.fatores) && r.fatores.includes(k);

  // Para cada coisa marcada, quantas noites ruins houve com ela e sem ela (30 dias).
  function fatores(
    docs: Record<string, Registro>,
    hoje: string,
    ruim: (r?: NoiteAnotada) => boolean,
    deitar?: string,
  ) {
    const lista = noites(docs, hoje, 30).filter(r => r.como || r.h);
    const conta = (l: Registro[]) => ({ ruins: l.filter(ruim).length, total: l.length });
    const vistos = new Map(
      lista.map(r => {
        const cama = valida(r.deitou) ? r.deitou : deitar;
        return [r, valida(cama) ? perto(docs, r.date!, cama) : {}];
      }),
    );
    const teve = (r: Registro, k: string) => marcou(r, k) || !!vistos.get(r)![k];
    const nomes = { ...FATORES, ...AUTOMATICOS };
    return Object.keys(nomes)
      .map(k => ({
        k,
        nome: nomes[k],
        com: conta(lista.filter(r => teve(r, k))),
        sem: conta(lista.filter(r => !teve(r, k))),
      }))
      .filter(x => x.com.total >= 3)
      .sort((a, b) => b.com.ruins / b.com.total - a.com.ruins / a.com.total);
  }

  // Horas que faltaram nos últimos 7 dias para chegar ao mínimo da idade.
  function falta(docs: Record<string, Registro>, hoje: string, minimo: number) {
    const h = noites(docs, hoje, 7)
      .map(r => r.h)
      .filter((v): v is number => v >= 4 && v <= 9);
    const horas = h.reduce((s, v) => s + Math.max(0, minimo - v), 0);
    // meia hora mais cedo por noite; uma hora se faltou muito. No máximo uma semana.
    const cedo = horas > 7 ? 60 : 30;
    return { noites: h.length, horas, cedo, dias: Math.min(7, Math.ceil((horas * 60) / cedo)) };
  }

  // Os últimos 30 dias, do mais antigo para hoje, com ou sem anotação.
  const mes = (docs: Record<string, Registro>, hoje: string) =>
    Array.from({ length: 30 }, (_, i) => {
      const dia = somaDia(hoje, i - 29);
      return { dia, r: docs['sono-' + dia] as NoiteAnotada | undefined };
    });

  // Como a pessoa avaliou os treinos depois de noites boas e ruins.
  function treinos(docs: Record<string, Registro>, ruim: (r?: NoiteAnotada) => boolean) {
    const novo = () => ({ total: 0, bem: 0, pesado: 0, dor: 0 });
    const g = { boa: novo(), ruim: novo() };
    for (const t of Object.values(docs)) {
      if (t.type !== 'treino' || !['facil', 'bom', 'dificil', 'dor'].includes(t.fb)) continue;
      const r = docs['sono-' + t.date];
      if (!r || !(r.como || r.h)) continue;
      const x = g[ruim(r) ? 'ruim' : 'boa'];
      x.total++;
      if (t.fb === 'dor') x.dor++;
      else if (t.fb === 'dificil') x.pesado++;
      else x.bem++;
    }
    return g;
  }

  // Plano de 2 semanas: a cada 2 dias, 15 minutos mais perto do horário desejado.
  function planoDia(plano: PlanoDeSono | null, hoje: string) {
    if (!plano || !/^\d{4}-\d{2}-\d{2}$/.test(plano.ini)) return null;
    if (!valida(plano.de?.[0]) || !valida(plano.de?.[1])) return null;
    if (!valida(plano.para?.[0]) || !valida(plano.para?.[1])) return null;
    const dias = Math.max(0, Math.round((Date.parse(hoje) - Date.parse(plano.ini)) / 864e5));
    const passo = Math.min(7, Math.floor(dias / 2) + 1);
    const [deitar, acordar] = [0, 1].map(i => {
      const de = minutos(plano.de[i]),
        d = desvio(de, minutos(plano.para[i]));
      return hhmm(de + Math.sign(d) * Math.min(Math.abs(d), passo * 15));
    });
    const chegou = deitar === plano.para[0] && acordar === plano.para[1];
    return { dia: Math.min(dias + 1, 14), deitar, acordar, chegou, fim: dias >= 14 };
  }

  globalThis.SonoAnalise = {
    FATORES,
    valida,
    minutos,
    hhmm,
    horas,
    regularidade,
    fatores,
    perto,
    treinos,
    planoDia,
    falta,
    mes,
    somaDia,
  };
})();
