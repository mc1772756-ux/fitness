/* ---------- Agenda e histórico ---------- */
let mes: string | null = null,
  dSel: string | null = null;
const D8 = (i: string) => {
    const [a, m, d] = i.split('-').map(Number);
    return new Date(a, m - 1, d);
  },
  soma = (i: string, n: number) => {
    const d = D8(i);
    d.setDate(d.getDate() + n);
    return iso(d);
  },
  seg0 = (i: string) => soma(i, -((D8(i).getDay() + 6) % 7));
const KN: Record<string, string> = { forca: 'Força', caminhada: 'Caminhada', descanso: 'Descanso' },
  FBN: Record<string, string> = {
    facil: 'fácil',
    bom: 'na medida',
    dificil: 'difícil',
    dor: 'com dor',
  },
  NM = [
    'janeiro',
    'fevereiro',
    'março',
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
function renderAg() {
  const p = pf(),
    W = weekPlan(),
    hj = today(),
    E = evo();
  mes ??= hj.slice(0, 7);
  dSel ??= hj;
  const tr = Object.values(docs).filter(v => v.type == 'treino');
  let sg = 0,
    w = seg0(hj);
  const na = (x: string) => tr.filter(t => t.date! >= x && t.date! <= soma(x, 6)).length;
  if (na(w)) sg++;
  while (na((w = soma(w, -7)))) sg++;
  $('agSub').textContent = tr.length
    ? `${tr.length} ${tr.length == 1 ? 'treino anotado' : 'treinos anotados'}. ` +
      (`` +
        (sg > 1
          ? `Você treinou em ${sg} semanas seguidas.`
          : 'Continue marcando para montar seu histórico.'))
    : 'Seu plano já está no calendário. Cada treino feito ganha um ✓.';
  const [a, m] = mes.split('-').map(Number),
    n = new Date(a, m, 0).getDate(),
    ini = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  $('mesT').textContent = NM[m - 1][0].toUpperCase() + NM[m - 1].slice(1) + ' de ' + a;
  const foco = document.activeElement?.dataset?.d;
  $('cal').innerHTML =
    ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<b>${x}</b>`).join('') +
    '<div class="off"></div>'.repeat(ini) +
    Array.from({ length: n }, (_, i) => {
      const d = mes + '-' + String(i + 1).padStart(2, '0'),
        k = planOf(d, W).k,
        ok = docs['treino-' + d],
        ic = ok ? 'ok' : d < hj || k == 'descanso' ? '' : k;
      return (
        `<button data-d="${d}" class="${d < hj ? 'past' : ''} ` +
        `${d == hj ? 'hj' : ''}" aria-pressed="${d == dSel}" aria-label="` +
        `${i + 1} de ${NM[m - 1]}${d == hj ? ', hoje' : ''}: ` +
        `${ok ? KN[ok.kind] + ' feita' : d < hj ? 'sem registro de treino' : KN[k]}">` +
        `${i + 1}${
          ic ? `<svg class="` + (ok ? 'ok' : '') + `" viewBox="0 0 24 24">` + IC[ic] + `</svg>` : ''
        }</button` +
        `>`
      );
    }).join('') +
    '<div class="off"></div>'.repeat((7 - ((ini + n) % 7)) % 7);
  if (foco) $('cal').querySelector(`[data-d="${foco}"]`)?.focus();
  const wd = D8(dSel).getDay(),
    pl = planOf(dSel, W),
    ok = docs['treino-' + dSel],
    ms = mealsOf(dSel),
    L = [],
    hide = p.nums == 'nao',
    selo = '<span class="selo">Feito</span>';
  $('diaT').textContent = (dSel == hj ? 'Hoje, ' : '') + DN[wd] + ' ' + br(dSel);
  if (ok)
    L.push([
      p.hora,
      `<b>${KN[ok.kind] || 'Treino'}</b>${selo}<br>${ok.min} minutos` +
        `${ok.fb ? ', ' + FBN[ok.fb] : ''}` +
        `${
          ok.kind == 'forca' && ok.ids
            ? '<br><span class="dim">' +
              ok.ids
                .map((i: string) => EX[i]?.n)
                .filter(Boolean)
                .join(', ') +
              '</span>'
            : ''
        }`,
    ]);
  else if (dSel >= hj && pl.k != 'descanso') {
    const dur = duracaoDo(pl, wd, dSel),
      t = horaTreino(wd, dur, dSel),
      quando = quandoTreino(wd, dur, dSel);
    if (p.care.hipo && t) L.push([maisMin(t.h, -30), 'Medir a glicemia antes do treino']);
    L.push([
      t?.h || p.hora,
      `<b>${KN[pl.k]}</b><br>${
        pl.k == 'forca'
          ? `Cerca de ${mins(pl.v!, wd, dSel)} minutos` +
            `${Duracao.temMedida(docs) ? ' no seu ritmo' : ''}, treino ${esc(window.Recebidos?.nome(pl.v) ?? pl.v)}`
          : (poupar(dSel) ? Math.max(10, pl.min! - 10) : pl.min) + ' minutos em ritmo firme'
      }${quando ? `<br><span class="dim">${quando}</span>` : ''}`,
    ]);
  }
  for (const [, x] of ms) {
    const h = new Date(x.at!);
    L.push([
      String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0'),
      `<b>${esc(x.name)}</b>${selo}<br><span class="dim">` +
        `${esc(x.items.map((y: ItemRefeicao) => y.n).join(', '))}</span>` +
        `${hide ? '' : `<br>${R(sum(x.items).kcal)} kcal`}`,
    ]);
  }
  if (dSel >= hj) {
    const q = pfDia(dSel);
    for (const c of p.compromissos)
      if (c.dias.map(Number).includes(wd)) L.push([c.de, `${esc(c.n)}, até ${c.ate}`]);
    [q.hcafe, q.halm, q.hlan, q.hjan].forEach((h, i) => {
      if (h && !naoDa(p, i, wd) && !ms.some(([, x]) => x.name == MENU[i][0]))
        L.push([
          h,
          `` +
            MENU[i][0] +
            (fixaDe(p, i, wd)
              ? `<br><span class="dim">${esc(fixaDe(p, i, wd)!.o || 'Refeição fixa')}</span>`
              : '') +
            (dSel == hj && !fixaDe(p, i, wd) && !p.care.d.renal && pickOf(i)[0]
              ? '<br><span class="dim">Sugestão: ' + pickOf(i)[0]![0] + '</span>'
              : ''),
        ]);
    });
    if (q.hdorme) L.push([q.hdorme, 'Hora de dormir']);
  }
  for (const [, v] of meds())
    if (v.date == dSel) {
      const h = new Date(v.at!);
      L.push([
        String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0'),
        `${MK[v.k][0]}: ${esc(mv(v))}`,
      ]);
    }
  const ag = Agua.doDia(docs, dSel);
  $('dia').innerHTML =
    L.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0))
      .map(([h, t]) => `<li><time>${h}</time><div>${t}</div></li>`)
      .join('') +
      (ag
        ? `<li><time>Água</time><div>${Agua.mostrar(ag)} ${ag == 1 ? 'copo' : 'copos'}</div></li>`
        : '') || '<li><time>–</time><div>Nada anotado neste dia.</div></li>';
  $('sem').innerHTML = Array.from({ length: 6 }, (_, i) => {
    const x = soma(seg0(hj), -7 * i),
      f = na(x),
      t = Math.max(W.n, f);
    return (
      `<span>${i ? br(x) + ' a ' + br(soma(x, 6)) : 'Esta semana'}</span>` +
      (`<span aria-hidden="true">` +
        Array.from({ length: t }, (_, j) => `<i class="${j < f ? 'f' : ''}"></i>`).join('') +
        `</span>`) +
      `<b>${f} de ${W.n}</b>`
    );
  }).join('');
  const b0 = dose(),
    ev = Object.entries(E).filter(([id]) => EX[id] && id != 'caminhada' && id != 'alongar'),
    pe = meds()
      .filter(([, v]) => v.k == 'peso')
      .map(x => x[1]),
    li = ev.map(
      ([id, e]) =>
        `<div class="item"><span>${EX[id].n}` +
        `${e.dor ? '<br><span class="tip">Doeu na última vez</span>' : ''}</span>` +
        `<b>${dtx(id, b0)}${e.st ? ' → ' + dtx(id, doseDe(id, E)) : ''}</b>` +
        `</div>`,
    );
  if (E.caminhada) li.push(`<div class="item"><span>Caminhada</span><b>${W.min} minutos</b></div>`);
  if (pe.length > 1) {
    const df = pe[0].a - pe[pe.length - 1].a;
    li.push(
      `<div class="item"><span>Peso desde ${br(pe[pe.length - 1].date!)}</span>` +
        `<b>${df > 0 ? '+' : df < 0 ? '−' : ''}` +
        `${Math.abs(df).toFixed(1).replace('.', ',')} kg</b></div>`,
    );
  }
  renderPlano();
  renderCargas();
  renderVolume();
  renderTeste();
  $('evo').innerHTML =
    li.join('') ||
    window.Vazio?.html('barras', 'Depois do primeiro treino, você vê aqui o que melhorou.', {
      nome: 'Ir para o treino',
      ir: 'exercicio',
    }) ||
    '';
}
function renderPlano() {
  const p = pf(),
    x = plano(),
    b = $('plano');
  if (!x && p.pend) {
    b.innerHTML =
      '<p style="margin:8px 0 14px">Responda as perguntas de saúde na aba ' +
      'Perfil para começar o plano de 12 semanas.</p>';
    return;
  }
  if (!x) {
    b.innerHTML =
      '<p style="margin:8px 0 14px">Três fases, com semanas de ' +
      'recuperação. Toda semana o app olha suas faltas, o cansaço e o peso ' +
      'e ajusta o treino.</p><button class="ghost" id="plOn">Começar plano ' +
      'de 12 semanas</button>';
    $('plOn').onclick = () => {
      if (ready() && !pf().pend) save('perfil', { ...(prof || {}), plano: { ini: today() } });
    };
    return;
  }
  const pe = meds()
      .filter(([, v]) => v.k == 'peso' && v.date! >= somaD(today(), -28))
      .map(v => v[1]),
    dias = pe.length > 1 ? (pe[0].at! - pe.at(-1)!.at!) / 864e5 : 0,
    perda = dias >= 7 ? (pe.at(-1)!.a - pe[0].a) / pe.at(-1)!.a / (dias / 7) : 0;
  b.innerHTML =
    `<p style="margin:8px 0"><b>${
      x.fim
        ? 'Plano concluído'
        : `Semana ` + x.semana + ` de 12: ` + x.fase + (x.leve ? ' (leve)' : '')
    }</b></p>` +
    `<div class="sem" style="display:block" aria-hidden="true">` +
    `${Array.from(
      { length: 12 },
      (_, j) => `<i class="` + (j < x.semana - (x.fim ? 0 : 1) ? 'f' : '') + `"></i>`,
    ).join('')}</div>` +
    (`<p style="margin-top:10px">` +
      (x.fim ? 'Parabéns. Você pode recomeçar um novo ciclo.' : x.motivo) +
      `</p><p `) +
    `class="small dim" style="margin-top:6px">Descanso: mantenha um dia ` +
    `livre por semana e durma de 7 a 9 horas.` +
    `${
      perda > 0.01
        ? ' Seu peso está caindo mais de 1% por semana: converse com seu ' +
          'médico ou nutricionista.'
        : ''
    }</p>` +
    `<div class="row" style="margin-top:12px">` +
    `${x.fim ? '<button class="ghost" id="plOn">Recomeçar</button>' : ''}<button ` +
    `class="link" id="plOff">Encerrar plano</button></div>`;
  $('plOn') &&
    ($('plOn').onclick = () =>
      ready() && save('perfil', { ...(prof || {}), plano: { ini: today() } }));
  $('plOff').onclick = () => {
    if (!ready()) return;
    const antes = prof?.plano;
    save('perfil', { ...(prof || {}), plano: null });
    toast('Plano encerrado.', 'Desfazer', () => save('perfil', { ...(prof || {}), plano: antes }));
  };
}
const maisMin = (h: string, n: number) => {
  const [a, b] = h.split(':').map(Number),
    t = (a * 60 + b + n + 1440) % 1440;
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
};
$('cal').onclick = e => {
  const d = e.target!.closest('[data-d]')?.dataset.d;
  if (d) {
    dSel = d;
    renderAg();
  }
};
const mudaMes = (n: number) => {
  const [a, m] = mes!.split('-').map(Number);
  mes = iso(new Date(a, m - 1 + n, 1)).slice(0, 7);
  renderAg();
};
$('mesA').onclick = () => mudaMes(-1);
$('mesP').onclick = () => mudaMes(1);
/* Mesma duração que a Agenda mostra para o dia (com sono ruim e ritmo medido) */
const duracaoDo = (x: DiaPlano, wd: number, d: string) =>
  x.k == 'forca' ? mins(x.v!, wd, d) : poupar(d) ? Math.max(10, x.min! - 10) : x.min;
/* Arquivo de calendário com o plano da semana, repetido toda semana */
function calendario() {
  const p = pf(),
    W = weekPlan(),
    hj = today(),
    z = (i: string) => i.replaceAll('-', ''),
    BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'],
    ag = new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
    ev = [];
  for (let i = 0; i < 7; i++) {
    const d = soma(hj, i),
      wd = D8(d).getDay(),
      x = W.o[wd];
    if (x.k == 'descanso') continue;
    const dur = duracaoDo(x, wd, d),
      t = horaTreino(wd, dur);
    if (!t) continue; // dia sem horário livre não vai para o calendário
    ev.push(
      'BEGIN:VEVENT',
      /* UID fixo por dia da semana: baixar de novo atualiza em vez de duplicar */
      `UID:treino-${wd}@passo-e-prato`,
      `SEQUENCE:${Math.floor(Date.now() / 60000)}`,
      'DTSTAMP:' + ag,
      `DTSTART:${z(d)}T${t.h.replace(':', '')}00`,
      `DURATION:PT${t.curto ? 15 : dur}M`,
      'RRULE:FREQ=WEEKLY;BYDAY=' + BY[wd],
      'SUMMARY:' + (x.k == 'forca' ? 'Treino de força' : 'Caminhada'),
      /* com a notificação ligada, o calendário não avisa de novo */
      ...(window.Notificacoes?.ligado('treino')
        ? []
        : [
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            'DESCRIPTION:Hora de se preparar. Sem tempo? Abra e escolha a versão curta',
            'TRIGGER:-PT15M',
            'END:VALARM',
          ]),
      'END:VEVENT',
    );
  }
  if (window.Lembretes) ev.push(...Lembretes.eventos(p, z(hj), ag));
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Passo e Prato//PT',
    'CALSCALE:GREGORIAN',
    ...ev,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
$('icsS').hidden = !!window.claude;
$('ics').onclick = () => {
  const u = URL.createObjectURL(new Blob([calendario()], { type: 'text/calendar' })),
    a = document.createElement('a');
  a.href = u;
  a.download = 'treinos.ics';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
  toast('Abra o arquivo baixado para adicionar os lembretes ao calendário.');
};
(document.querySelector(`#cor [value=${corFixa}]`) ||
  document.querySelector('#cor input'))!.checked = true;
$('cor').onchange = (e: Event) => {
  corFixa = e.target!.value;
  Guardado.gravar('passo-prato-cor', corFixa);
  pintar();
};
$('somOn').checked = somLig;
$('somOn').onchange = (e: Event) => {
  somLig = e.target!.checked;
  Guardado.gravar('passo-prato-som', somLig ? '1' : '0');
  if (somLig) som('marca');
};
$('modoJogoS').hidden = !window.Jogo;

/* ---------- Restaurar backup: junta com o que já existe e desfaz se alguma tela quebrar ---------- */
function importar(p: Perfil | null, d: Docs) {
  if (!ready()) return 'Seus dados ainda estão carregando. Tente em alguns segundos.';
  const antes: [Perfil | null, Docs] = [prof, docs];
  const desfazer = () => {
    [prof, docs] = antes;
  };
  /* junta: o que o arquivo não traz continua como está */
  prof = p ? { ...prof, ...p } : prof;
  docs = { ...docs, ...d };
  try {
    fillF(base());
    renderEx();
    renderDiet();
    renderAg();
    renderMed();
  } catch {
    desfazer();
    render();
    return 'O arquivo tem dados que o app não entende. Nada foi alterado.';
  }
  /* a lista de compras de antes pode ter o que a alergia agora proíbe */
  if (window.Alergia?.tem(base()) && window.Compra?.ler()) {
    Compra.refazer();
    redesenharSemana();
  }
  if (col) {
    if (p) {
      queue.perfil = { val: prof };
      flush('perfil');
    }
    for (const [id, v] of Object.entries(d)) {
      queue[id] = { val: v };
      flush(id);
    }
  } else if (!local()) {
    desfazer();
    render();
    return 'Falta espaço para os dados. Nada mudou. Libere espaço no celular e tente de novo.';
  }
  dirty = false;
  render();
  return '';
}
window.Fotos?.iniciar();
window.Backup?.iniciar({
  dados: () => ({ prof, docs }),
  importar,
  pronto: ready,
  toast,
  conta: () => !!col,
  ctx: { def: DEF, ex: Object.keys(EX), mk: Object.keys(MK) },
});
