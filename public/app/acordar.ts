/* ---------- O dia ajustado ao horário de acordar ---------- */
/* docs['acordar-AAAA-MM-DD'] = { type:'acordar', date, h:'HH:MM' }: só quando a pessoa responde */
const PERGUNTA_ANTES = 180; // minutos antes de dormir em que o app pergunta sobre amanhã
const ENTRE_REFEICOES = 150;

const usualDeAcordar = (p: Perfil) => p.hacorda || p.hcafe || '07:00';
const acordaEm = (dt: string) => docs['acordar-' + dt]?.h as string | undefined;
const noRelogio = (m: number) => {
  const t = ((m % 1440) + 1440) % 1440;
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
};
/* quanto o dia atrasa (ou adianta, se negativo), no caminho mais curto do relógio */
const desvioDe = (p: Perfil, h: string | undefined) => {
  if (!h) return 0;
  const d = emMin(h) - emMin(usualDeAcordar(p));
  return ((((d + 720) % 1440) + 1440) % 1440) - 720;
};

/* noite curta amanhã: o jantar fica pelo menos 2h30 antes de deitar */
function jantarCedo(jantar: string, deitar: string) {
  const folga = (emMin(deitar) - emMin(jantar) + 1440) % 1440;
  // menos de 2h30 antes, ou até 6h depois de deitar; longe disso (quem dorme de dia), não mexe
  return folga >= 150 && folga <= 1080 ? jantar : noRelogio(emMin(deitar) - 150);
}

/* Horários de um dia. acorda: resposta para o dia; amanha: resposta para o dia seguinte */
function ajustarHorarios(p: Perfil, acorda?: string, amanha?: string, curta?: boolean): Perfil {
  const r = { ...p },
    d = desvioDe(p, acorda),
    noite = desvioDe(p, amanha);
  /* a hora de dormir de hoje acompanha a hora de acordar de amanhã */
  if (noite) r.hdorme = noRelogio(emMin(p.hdorme || '23:00') + noite);
  const semMexer = p.nums === 'nao' || !curta || care(p).hipo;
  if (!semMexer && p.hjan) r.hjan = jantarCedo(p.hjan, r.hdorme!);
  if (!acorda) return r;
  r.hacorda = acorda;
  if (!d) return r;
  const teto = 23 * 60 + 59,
    cafe = Math.min(teto, Math.max(0, emMin(p.hcafe || '07:00') + d));
  r.hcafe = noRelogio(cafe);
  /* as outras refeições só atrasam se ficarem coladas na anterior */
  const jantar = r.hjan;
  let antes = cafe;
  for (const k of ['halm', 'hlan', 'hjan'] as const) {
    if (!p[k]) continue;
    antes = Math.min(teto, Math.max(emMin(p[k]), antes + ENTRE_REFEICOES));
    r[k] = noRelogio(antes);
  }
  if (curta) r.hjan = jantar;
  /* treino de manhã anda junto; o de mais tarde só não pode cair antes de a pessoa levantar */
  if (p.hora) {
    const t = emMin(p.hora),
      cedo = emMin(acorda) + 60;
    r.hora = noRelogio(Math.min(teto, t < 720 ? Math.max(0, t + d) : Math.max(t, cedo)));
  }
  return r;
}
const pfDia = (dt: string): Perfil => {
  const amanha = soma(dt, 1);
  const curta = !!docs['acordar-' + amanha]?.curta;
  const p = ajustarHorarios(pf(), acordaEm(dt), acordaEm(amanha), curta);
  return window.Replano ? window.Replano.aplicar(dt, p) : p;
};

/* ---------- Cartão na aba Exercício ---------- */
let htmlAcordar = '';
const campoAcordar = (dia: string, valor: string) =>
  `<div class="row" style="margin-top:10px;align-items:center">` +
  `<input type="time" aria-label="Hora de acordar" value="${valor}" style="width:130px">` +
  `<button type="button" class="btn" data-salvar="${dia}">Salvar</button>` +
  `<button type="button" class="link" data-usual="${dia}">O de sempre</button></div>`;

function cartaoAcordar(agora: number, hoje: string, p: Perfil) {
  const amanha = soma(hoje, 1),
    usual = usualDeAcordar(p),
    deitar = emMin(p.hdorme || '23:00'),
    noite = (((agora - deitar + PERGUNTA_ANTES) % 1440) + 1440) % 1440 < PERGUNTA_ANTES + 60,
    /* depois da meia-noite, quem ainda não dormiu já está no dia seguinte */
    alvo = agora < 720 ? hoje : amanha;
  if (noite && !acordaEm(alvo))
    return (
      `<div class="note" style="margin-top:20px"><h3>Que horas você acorda ` +
      `${alvo == hoje ? 'hoje' : 'amanhã'}?</h3>` +
      `<p class="small dim">O app ajusta os horários do dia.</p>${campoAcordar(alvo, usual)}</div>`
    );
  const dia = noite ? alvo : hoje,
    h = acordaEm(dia);
  if (!h && (noite || agora >= 720)) return '';
  const q = pfDia(dia);
  return (
    `<details class="note" style="margin-top:20px"><summary>` +
    (h
      ? `${dia == hoje ? 'Hoje' : 'Amanhã'} você acorda às <b>${h}</b>`
      : 'Acordou em outro horário?') +
    `</summary>` +
    (h
      ? `<p class="small dim" style="margin-top:8px">Café ${q.hcafe}, almoço ${q.halm}, ` +
        `treino ${q.hora}, dormir ${q.hdorme}.</p>`
      : '') +
    campoAcordar(dia, h || usual) +
    `</details>`
  );
}
function pintarAcordar() {
  const el = document.getElementById('acordarAviso');
  if (!el) return;
  const d = new Date(),
    html = prof ? cartaoAcordar(d.getHours() * 60 + d.getMinutes(), today(), pf()) : '';
  el.hidden = !html;
  if (html === htmlAcordar) return;
  htmlAcordar = html;
  el.innerHTML = html;
  el.onclick = e => {
    const b = e.target!.closest('[data-salvar],[data-usual]');
    if (!b || !ready()) return;
    const dia = (b.dataset.salvar || b.dataset.usual)!,
      h = b.dataset.usual ? usualDeAcordar(pf()) : el.querySelector('input')!.value;
    if (!h) return toast('Escolha um horário.');
    save('acordar-' + dia, { type: 'acordar', date: dia, h, at: Date.now() });
  };
}
