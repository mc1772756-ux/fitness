/* ---------- Aba Exercício: o que a tela mostra do dia escolhido ---------- */
/* reunido uma vez por renderEx e passado para cada parte da tela */
interface DiaEx {
  p: Perfil;
  W: ReturnType<typeof weekPlan>;
  dt: string;
  d: DiaPlano;
  done?: Registro;
  isT: boolean;
  fut: boolean;
  D: ReturnType<typeof dose>;
  E: ReturnType<typeof evo>;
  ids: string[];
  M: number;
}
const TIPO_DIA: Record<string, string> = {
  forca: 'força',
  caminhada: 'caminhada',
  descanso: 'descanso',
};
function diaDoTreino(): DiaEx {
  const W = weekPlan(),
    dt = dateOf(sel),
    p = pfDia(dt),
    d = planOf(dt, W);
  const forca = d.k == 'forca';
  const caminhada = () => (poupar(dt) ? Math.max(10, d.min! - 10) : d.min);
  const D = dose();
  const E = evo();
  let M = 10;
  const ids = forca ? session(d.v!) : [d.k == 'caminhada' ? 'caminhada' : 'alongar'];
  if (forca) M = mins(d.v!, sel, dt);
  else if (d.k == 'caminhada') M = caminhada()! + Resposta.minutosExtras(dt);
  return {
    p,
    W,
    dt,
    d,
    done: docs['treino-' + dt],
    isT: dt == today(),
    fut: dt > today(),
    D,
    E,
    ids,
    M,
  };
}
function figuraDoDia({ p, ids }: DiaEx) {
  corpo = F.querySelector('[name=sexo]:checked')?.value || p.sexo;
  if ($('heroFig').dataset.fig != ids[0] || $('heroFig').dataset.c != corpo) {
    $('heroFig').dataset.c = corpo;
    setFig($('heroFig'), ids[0]);
  }
}
/* passada uma hora do horário marcado, não repete o horário; perto de dormir, pede leveza */
function avisoHora(p: Perfil) {
  const d = new Date(),
    t = d.getHours() * 60 + d.getMinutes();
  if (t <= emMin(p.hora) + 60) return '';
  let dorme = emMin(p.hdorme || '23:00');
  if (dorme < 720) dorme += 1440;
  return t >= dorme - 90
    ? ` O horário das ${p.hora} passou e está perto de dormir: faça leve ou deixe para amanhã.`
    : ` O horário das ${p.hora} passou, mas ainda dá tempo.`;
}
function tituloDoDia({ p, dt, d, done, isT, ids, M }: DiaEx) {
  const dy = DN[sel];
  const pre = isT ? 'Hoje é dia de ' : dy[0].toUpperCase() + dy.slice(1) + ' é dia de ';
  $('exTitle').textContent = done
    ? (isT ? 'Feito por hoje' : 'Feito na ' + dy)
        .replace('na domingo', 'no domingo')
        .replace('na sábado', 'no sábado')
    : pre +
      (d.k == 'forca' ? 'força, treino ' + (window.Recebidos?.nome(d.v) ?? d.v) : TIPO_DIA[d.k]);
  const wd = D8(dt).getDay();
  const hora = (d.k != 'descanso' && horaTreino(wd, M, dt)?.h) || p.hora;
  const atraso = isT && !done ? avisoHora({ ...p, hora }) : '';
  const quando = atraso ? '' : ` às ${p.hora}`;
  $('exSub').textContent = done
    ? 'Já está anotado.' + (isT ? ' Bom descanso.' : '')
    : d.k == 'forca'
      ? `Cerca de ${M} minutos${quando}, com ${ids.length} exercícios` +
        (`` +
          (p.lim.length
            ? ' escolhidos para poupar ' +
              p.lim
                .map(
                  x =>
                    (
                      ({ joelho: 'os joelhos', coluna: 'a coluna', ombro: 'os ombros' }) as Record<
                        string,
                        string
                      >
                    )[x],
                )
                .join(' e ')
            : '') +
          `.`)
      : d.k == 'caminhada'
        ? `${M} minutos em ritmo firme,${quando ? quando + ' ou' : ''} quando couber no dia.`
        : 'O músculo se recupera no descanso. Se quiser, alongue por 10 minutos.';
  if (d.k != 'descanso' && !done) {
    const livre = quandoTreino(wd, M, dt);
    if (livre) {
      $('exSub').textContent = $('exSub')
        .textContent.replace(` às ${p.hora} ou quando couber no dia`, '')
        .replace(` às ${p.hora}`, '');
      $('exSub').textContent += ' ' + livre;
    }
  }
  if (d.k != 'descanso') $('exSub').textContent += atraso;
  const gasto = gastoTreino(p, d.k, d.k == 'descanso' ? 0 : M);
  if (gasto) $('exSub').textContent += ` Gasto estimado: perto de ${gasto} kcal.`;
  /* domingo de descanso ou já feito: a semana em uma frase, no lugar da frase do dia */
  if (isT && semanaEmFrase(d.k, done)) $('exSub').textContent = fraseDaSemana();
}
