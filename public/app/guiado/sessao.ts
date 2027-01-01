/* ---------- Treino guiado: o estado e a passagem de um passo para o outro ---------- */
interface Passo {
  id?: string;
  /* número da série; sec = 0 é série por repetição */
  s?: number;
  sec: number;
  warm?: number;
  /** perfil Saúde: o minuto de respiração do fim */
  respira?: number;
  cool?: number;
  leve?: number;
  rest?: number;
  /* em dupla: troca de pessoa e série do parceiro */
  troca?: number;
  par?: number;
  /* ao voltar de "Trocar ou pular": segundos que faltavam e o lado */
  falta?: number;
  lado?: number;
  /** peso estimado, ainda sem resposta */
  pendente?: { kg: number; reps: number };
  feita?: boolean;
  pos?: number;
}
interface Guiado {
  ids: string[];
  dt: string;
  /* opções do treino curto (viagem, pouco tempo) */
  curto?: Curto;
  /* nome de quem treina junto, no treino em dupla */
  par: string;
  steps: Passo[];
  i: number;
  /* o tempo do treino conta a partir do primeiro passo, depois do anúncio */
  t0: number;
  /* quando a série passou a valer: depois do preparo */
  inicioSerie: number;
  relogio: ReturnType<ModSerieTempo['relogio']> | null;
  feitos: Set<string>;
  feitas: Set<Passo>;
  planejadas: number;
  voltas: Record<string, number>;
  dose: (id: string) => Dose;
}
function novoGuiado(ids: string[], dt: string, curto?: Curto): Guiado {
  const E = evo();
  const dose = (id: string) => {
    const q = doseDe(id, E, dt);
    if (!curto) return q;
    return {
      ...q,
      sets: Math.min((curto as OpcoesCurto).sets || 2, q.sets),
      rest: (curto as OpcoesCurto).rest ?? q.rest,
    };
  };
  const par = window.Dupla?.pegar() || '';
  const steps = montarPassos(ids, dose, curto, par);
  return {
    ids,
    dt,
    curto,
    par,
    steps,
    i: 0,
    t0: Date.now(),
    inicioSerie: Infinity,
    relogio: null,
    feitos: new Set(),
    feitas: new Set(),
    planejadas: steps.filter(s => s.s).length,
    voltas: {},
    dose,
  };
}
function montarPassos(ids: string[], dose: Guiado['dose'], curto: Curto, par: string) {
  const steps: Passo[] = [
    { id: 'marcha', warm: 1, sec: curto ? (curto as OpcoesCurto).aquecer || 120 : 180 },
  ];
  ids.forEach((id, n) => {
    const q = dose(id);
    /* série leve antes do primeiro exercício: não conta como série feita */
    if (!n) {
      steps.push({ id, leve: 1, sec: EX[id].time ? Math.round(q.sec / 2) : 0 });
      steps.push({ rest: 1, sec: 30 });
    }
    for (let s = 1; s <= q.sets; s++) {
      const sec = EX[id].time ? q.sec : 0;
      if (par) steps.push(...Dupla.serie(id, s, sec, q.rest));
      else steps.push({ id, s, sec }, { rest: 1, sec: q.rest });
    }
  });
  steps.pop();
  steps.push(...passosAlongar(curto ? (curto as OpcoesCurto).alongar || 60 : 180));
  /* perfil Saúde: o treino completo termina com um minuto de respiração */
  if (!curto && window.Perfis?.id() == 'saude')
    steps.push({ id: 'alongar', cool: 1, respira: 1, sec: 60 });
  return steps;
}
/* mede o ritmo só no treino completo: o curto tem outro aquecimento.
   Em dupla o relógio inclui as séries da outra pessoa: também não serve */
function ritmoDoTreino(g: Guiado) {
  if (g.curto || g.par) return null;
  return window.Duracao?.medir(
    (Date.now() - g.t0) / 1000,
    [...g.feitas].map(f => ({ lado: !!EX[f.id!].side, descanso: g.dose(f.id!).rest })),
    g.planejadas,
  );
}
/* só séries por repetição entram na medida do ritmo */
function medirSerie(g: Guiado, f: Passo) {
  /* no modo flow o tempo é imposto: não mede o ritmo da pessoa */
  if (!f.s || f.sec || g.inicioSerie == Infinity || flowLigado()) return;
  const reps = +$('sRp')?.value || g.dose(f.id!).reps;
  SerieTempo.anotar(f.id!, (Date.now() - g.inicioSerie) / 1000, reps, EX[f.id!].side ? 2 : 1);
}
function proximoPasso(g: Guiado) {
  const f = g.steps[g.i];
  /* a série do parceiro, no treino em dupla, não é medida nem anotada */
  if (!f.par) {
    medirSerie(g, f);
    anotarSerie(f);
  }
  if (f.s && !f.par) {
    g.feitos.add(f.id!);
    g.feitas.add(f);
    som('serie');
  }
  g.i++;
  if (g.i < g.steps.length) mostrarPasso(g);
  else concluirGuiado(g);
}
function concluirGuiado(g: Guiado) {
  fecharGuiado();
  if (!g.feitos.size) return toast('Nenhuma série feita, então o treino não foi anotado.');
  const feitos = [...g.feitos];
  frasePeloFim(g.dt, g.curto, feitos);
  const minutos = Math.max(1, Math.round((Date.now() - g.t0) / 60000));
  finish(g.dt, 'forca', minutos, feitos, ritmoDoTreino(g), !!g.curto);
}
function sairDoGuiado() {
  iniciarSeries(); // o que foi abandonado não entra no "Já fiz"
  fecharGuiado();
}
function fecharGuiado() {
  esquecerAndamento();
  clearInterval(iv);
  parar();
  window.Voz?.parar();
  $('dlg').close();
}
