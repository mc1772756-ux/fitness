// O plano de cada dia, com cargas, ritmo e minutos.
/* @fim */
const treinosFeitos = () => Object.values(docs).filter(v => v.type == 'treino');
const planOf = (dt: string, W = weekPlan()): DiaPlano => {
  const t = docs['dia-' + dt];
  if (t) return { k: t.k, v: t.v, min: t.min };
  const m = docs['remarca-' + dt];
  if (m) return { k: 'forca', v: m.v };
  if (Object.values(docs).some(v => v.type == 'remarca' && v.from == dt))
    return { k: 'descanso', movido: 1 };
  const recebido = window.Recebidos?.doDia(dt);
  if (recebido) return { k: 'forca', v: recebido.id };
  return W.o[new Date(dt + 'T12:00Z').getUTCDay()];
};
const plano = () => {
  const p = pf();
  return p.plano?.ini
    ? plano12({
        ini: p.plano.ini,
        hoje: today(),
        treinos: treinosFeitos(),
        porSemana: p.dias.length,
      })
    : null;
};
const cargas = (id: string) =>
  Object.values(docs)
    .filter(v => v.type == 'carga' && v.id == id)
    .sort((a, b) => a.at! - b.at!);
const comPeso = (id: string) => !!(EX[id].w || EX[id].cable || EX[id].prop == 'press');
const virgula = (x: string | number) => String(x).replace('.', ',');
function pintar() {
  pintarAcordar();
  const p = pfDia(today()),
    d = new Date(),
    x = planOf(today()),
    o: HorasDoDia = {
      treino: x.k != 'descanso' && !docs['treino-' + today()] ? emMin(p.hora) : null,
      cafe: emMin(p.hcafe || '07:00'),
      almoco: emMin(p.halm || '12:30'),
      jantar: emMin(p.hjan || '19:30'),
      dorme: emMin(p.hdorme || '23:00'),
    },
    t = d.getHours() * 60 + d.getMinutes(),
    m = treinando || corFixa == 'viva' ? 'treino' : corFixa == 'fria' ? 'sono' : momento(t, o),
    c = treinando || corFixa != 'hora' ? PAL[m] : corDe(t, o),
    e = document.documentElement,
    P = '#0d0f14',
    /* na hora do sono o branco puro vira um tom quente e suave (design/sono-suave.css) */
    claro = m == 'sono' ? '#dcd4c2' : '#ffffff',
    f = contraste(c, P) >= contraste(c, claro) ? P : claro,
    set = (k: string, v: string) => e.style.setProperty(k, v);
  set('--field', c);
  set('--fon', f);
  set('--acL', legivel(c, '#ffffff'));
  set('--acD', legivel(c, '#0c1118'));
  set('--corpo', f == P ? '#fff' : 'color-mix(in srgb,' + c + ',#000 35%)');
  e.dataset.momento = m;
  /* só quem não escolheu tema escurece sozinho à noite */
  const noite = m == 'sono' || m == 'noite';
  e.style.colorScheme =
    noite && (Guardado.ler('passo-prato-tema') || 'auto') == 'auto' ? 'dark' : '';
  document.querySelector('meta[name=theme-color]')!.content = c;
}
const lento = (p: Perfil) =>
  !!(
    p.doe.length ||
    p.rem.length ||
    p.lim.length ||
    p.lesao ||
    +p.idade >= 60 ||
    p.hist == 'nunca'
  );
const evo = () => {
  const p = pf();
  return evoluir(
    Object.values(docs).filter(v => v.type == 'treino' && v.ids),
    { lento: lento(p), hoje: today(), zera: p.zera },
  );
};
const poupar = (dt?: string) =>
    !!dt && (docs['treino-' + dt] ? !!docs['treino-' + dt].leve : !!window.Sono?.leve(docs, dt)),
  doseDe = (id: string, E: Record<string, Grau> = evo(), dt?: string) => {
    const d = doseManual(id, window.Recebidos?.item(id, dt || dateOf(sel))),
      st = pf().pend ? 0 : E[id]?.st || 0,
      c = pf().care,
      max = c.d.has || c.d.cardio || c.d.gest ? 3 : 5,
      pl = plano(),
      noPlano = pl && !pl.fim,
      /* depois das 4 semanas de adaptação o teto sobe 1 série por semana, sem saltar de 2 para 4 */
      teto = !noPlano ? 9 : pl.semana <= 4 ? 2 : pl.semana <= 6 ? pl.semana - 2 : 9,
      up = st >= 3 && d.sets < Math.min(max, teto),
      k = st >= 3 ? (up ? st - 3 : 2) : st;
    const cheio = Math.min(teto, max, d.sets + (up ? 1 : 0) + atrasado(id) + extraRitmo());
    /* semana leve ou volta depois de parar: vale o maior corte, sem somar os dois */
    const dia = dataDe(dt);
    /* faltou fôlego: o descanso cresce, então quem faz mais de 3 séries faz uma a menos */
    const longo = cheio > 3 && window.Resposta?.folego(dia!);
    const dificil = E[id]?.al || window.Resposta?.forca(dia!) || longo ? 1 : 0;
    const humor = dt ? humorDe(dt) : 'normal';
    const corte = Math.max(
      humor == 'cansado' ? 1 : 0,
      noPlano && pl.leve ? 1 : 0,
      window.Pausa?.corte(cheio, dt!) || 0,
      window.Especiais?.leveNaVolta(dataDe(dt)!) ? 1 : 0,
      dificil,
      window.Recuperacao ? corteRecuperacao(id, dt) : 0,
    );
    /* ajuste próprio do exercício, pelo que foi anotado (ajuste.js) */
    const aj = window.Ajuste?.de(id) || { rest: 0, reps: 0, sec: 0 };
    const pausa = window.Resposta?.folego(dia!) ? 30 : 0;
    /* disposto: 1 série a mais, dentro dos mesmos tetos e só sem nenhum outro corte */
    const mais = humor == 'disposto' && !corte && !poupar(dt) && podeSubir() ? 1 : 0;
    /* iniciante da entrada: as séries cabem no tempo que a pessoa disse ter */
    const cabe =
      pf().perfilEntrada == 'iniciante'
        ? ({ '10': 1, '15': 2, '20': 3 } as Record<string, number>)[pf().tempo] || 9
        : 9;
    const sets = Math.max(
      1,
      Math.min(cabe, Math.min(teto, max, cheio + mais) - corte - (poupar(dt) ? 1 : 0)),
    );
    /* o que de fato tirou série, para o recado e as perguntas (memoria/motivos.ts) */
    const cortes: string[] = [];
    if (sets < cheio && corte > 1) cortes.push('pausa', ...(poupar(dt) ? ['sono'] : []));
    else if (sets < cheio) {
      if (humor == 'cansado') cortes.push('cansado');
      if (noPlano && pl.leve) cortes.push('plano');
      if (window.Especiais?.leveNaVolta(dia!)) cortes.push('viagem');
      if (window.Pausa?.corte(cheio, dt!)) cortes.push('pausa');
      if (E[id]?.al) cortes.push('dificil');
      if (window.Resposta?.forca(dia!)) cortes.push('forca');
      if (longo) cortes.push('folego');
      if (poupar(dt)) cortes.push('sono');
      if (corteRecuperacao(id, dt)) cortes.push('recuperando');
    }
    return {
      ...d,
      sets,
      cortes,
      /* pressão e coração: a diretriz de hipertensão para em 15 repetições */
      reps: Math.min(tetoReps(id), c.d.has || c.d.cardio ? 15 : 99, d.reps + 2 * k + aj.reps),
      sec: d.sec + 5 * k + aj.sec,
      rest: descansoDe(id) + Math.max(pausa, aj.rest),
      st,
    };
  };
/* força com peso: menos repetições, só para quem já treina e não marcou problema de saúde
   (Currier e outros, 2023; fonte no Perfil) */
const tetoReps = (id: string) => {
  const p = pf();
  const vale = p.obj2 == 'forca' && !!EX[id].w && !EX[id].time && p.nivel != 'ini';
  return vale && window.Foco?.podePuxar(p) ? 8 : 99;
};
const extraRitmo = () => window.Foco?.series(pf()) || 0;
/* Músculo atrasado nas medidas (prof.prioridade, letras de HL) ganha 1 série */
const atrasado = (id: string) =>
  [...(HL[id] || '')].some(g => pf().prioridade?.includes(g)) && !pf().care.d.gest ? 1 : 0;
const dtx = (id: string, d: Dose) => `${d.sets} × ${EX[id].time ? d.sec + ' s' : d.reps}`;
const mins = (v: string, d = sel, dt?: string) => {
  const E = evo(),
    series = session(v, d).flatMap(id => {
      const q = doseDe(id, E, dt);
      return Array(q.sets).fill({ lado: !!EX[id].side, descanso: q.rest });
    });
  return Math.round((Duracao.previsto(series) * Duracao.fator(docs)) / 300) * 5;
};
const dateOf = (wd: number) => {
  const n = new Date(),
    d = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  d.setDate(d.getDate() + ((wd || 7) - (n.getDay() || 7)));
  return iso(d);
};
const IC: Record<string, string> = {
  forca: '<path d="M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11"/>',
  caminhada:
    '<circle cx="13" cy="4" r="2"/><path d="M12 8.500l-1 6 3.500 3 .5 ' +
    '4M11 14.500l-3 7M12 9l-4 2.500-1 3M12.500 9.500l2 2.500 3 1"/>',
  descanso: '<path d="M19 14.500A8 8 0 1 1 10 4.500a6.500 6.500 0 0 0 9 10z"/>',
  ok: '<path d="M5 5.500C9 9 15 15 19.500 19M18.500 4.500C14 9 9 14 5 19.500"/>',
};
