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

/* ---------- Playlist do dia: só monta uma busca, sem conta nem histórico ---------- */
const MUS: Record<string, string> = {
    pop: 'pop',
    funk: 'funk',
    sertanejo: 'sertanejo',
    rock: 'rock',
    eletro: 'música eletrônica',
    rap: 'rap e trap',
    pagode: 'pagode',
    gospel: 'gospel',
    mpb: 'MPB',
    forro: 'forró',
  },
  MUSNOME: Record<string, string> = { ...MUS, eletro: 'Eletrônica', rap: 'Rap e trap', mpb: 'MPB' },
  CLIMA: Record<string, string[]> = {
    forca: ['treino pesado', 'academia', 'para malhar', 'motivação treino'],
    caminhada: ['para caminhada', 'animado para caminhar', 'para correr leve'],
    descanso: ['relaxante', 'calmo para alongar', 'acústico tranquilo'],
  };
let gostos: any = [];
try {
  gostos = JSON.parse(localStorage.getItem('passo-prato-musica') || '[]').filter((k: any) =>
    Object.hasOwn(MUS, k),
  );
} catch {}
/* O estilo e o clima saem do número do dia, então a sugestão fica igual o dia todo e muda no seguinte */
function musicaDe(data: string, tipo: string | number, marcados: any) {
  const n =
      Date.UTC(
        ...((data.split('-') as any[]).map((x, i) => (i == 1 ? x - 1 : +x)) as [
          number,
          number,
          number,
        ]),
      ) / 864e5,
    L = marcados.length ? marcados : Object.keys(MUS),
    c = CLIMA[tipo];
  return `${MUS[L[n % L.length]]} ${c[n % c.length]}`;
}
function renderMus(dt: string, tipo: any) {
  const q: any = musicaDe(dt, tipo, gostos),
    e = encodeURIComponent(q);
  $('musT').textContent = (dt == today() ? 'Para hoje: ' : 'Para este dia: ') + q + '.';
  $('musSp').href = `https://open.spotify.com/search/${e}/playlists`;
  $('musYt').href = `https://music.youtube.com/search?q=${encodeURIComponent(q + ' playlist')}`;
  if (!$('mus').children.length)
    $('mus').innerHTML = Object.keys(MUS)
      .map(
        k =>
          `<label><input type="checkbox" value="${k}"` +
          `${gostos.includes(k) ? ' checked' : ''}><span>` +
          `${MUSNOME[k][0].toUpperCase() + MUSNOME[k].slice(1)}</span></label>`,
      )
      .join('');
}
$('mus').onchange = () => {
  gostos = [...$('mus').querySelectorAll(':checked')].map(x => x.value);
  try {
    localStorage.setItem('passo-prato-musica', JSON.stringify(gostos));
  } catch {}
  renderEx();
};
/* Botões do dia: um principal; os treinos curtos ficam atrás de "Tenho pouco tempo" */
function botoesDoDia(p: Perfil, d: any, { done, fut, isT }: any) {
  if (done) return '<button class="ghost" id="unmark">Desmarcar</button>';
  if (fut || d.k == 'descanso') return '';
  if (d.k == 'forca') {
    const treinar =
      '<button class="btn" id="go">Começar treino</button>' +
      '<button class="ghost" id="pouco" aria-expanded="false">Tenho pouco tempo</button>' +
      '<div class="row" id="poucoOp" hidden><button class="ghost" id="rapido">Treino de ' +
      `15 min</button>${Viagem.botoes()}</div>` +
      Dupla.botoes();
    return (p.care.block ? '' : treinar) + '<button class="ghost" id="mark">Já fiz</button>';
  }
  const guiada = d.k == 'caminhada' && isT && !p.care.block;
  return (
    (guiada ? '<button class="btn" id="caminhar">Começar caminhada</button>' : '') +
    `<button class="${guiada ? 'ghost' : 'btn'}" id="mark">Anotar caminhada</button>`
  );
}
function renderEx() {
  const p = pf(),
    W = weekPlan(),
    dt = dateOf(sel),
    d = planOf(dt, W),
    done = docs['treino-' + dt],
    isT = dt == today(),
    fut = dt > today(),
    dy = DN[sel],
    D = dose();
  const E: any = evo(),
    ids = d.k == 'forca' ? session(d.v) : [d.k == 'caminhada' ? 'caminhada' : 'alongar'],
    M =
      d.k == 'forca'
        ? mins(d.v, sel, dt)
        : d.k == 'caminhada'
          ? (poupar(dt) ? Math.max(10, d.min - 10) : d.min) + Resposta.minutosExtras(dt)
          : 10;
  corpo = F.querySelector('[name=sexo]:checked')?.value || p.sexo;
  if ($('heroFig').dataset.fig != ids[0] || $('heroFig').dataset.c != corpo) {
    $('heroFig').dataset.c = corpo;
    setFig($('heroFig'), ids[0]);
  }
  const pre = isT ? 'Hoje é dia de ' : dy[0].toUpperCase() + dy.slice(1) + ' é dia de ';
  $('exTitle').textContent = done
    ? (isT ? 'Feito por hoje' : 'Feito na ' + dy)
        .replace('na domingo', 'no domingo')
        .replace('na sábado', 'no sábado')
    : pre +
      (
        { forca: 'força, treino ' + d.v, caminhada: 'caminhada', descanso: 'descanso' } as Record<
          string,
          string
        >
      )[d.k];
  const atraso = isT && !done ? avisoHora(p) : '';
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
  if (d.k != 'descanso' && !done && p.compromissos.length) {
    const wd = D8(dt).getDay(),
      livre = quandoTreino(wd, M);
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
  $('exBtns').innerHTML =
    botoesDoDia(p, d, { done, fut, isT }) +
    (prof?.idade || !loaded ? '' : '<a class="link" href="#perfil">Ajustar para mim</a>');
  $('pouco') &&
    ($('pouco').onclick = () => {
      const op = $('poucoOp');
      op.hidden = !op.hidden;
      $('pouco').setAttribute('aria-expanded', !op.hidden as any);
    });
  window.Comecar?.botao($('exBtns'));
  $('lug').hidden = p.local != 'ambos' || d.k != 'forca';
  $('lug')
    .querySelectorAll('input')
    .forEach(x => (x.checked = x.value == onde()));
  $('blk').hidden = !p.care.block;
  $('blk').textContent = p.care.block
    ? 'Pelo que você informou, peça a liberação do seu médico antes de ' +
      'começar a treinar. Depois, marque a liberação na aba Perfil.'
    : '';
  /* Modo viagem / sem tempo (viagem.js): conta como o treino do dia */
  $('exBtns')
    .querySelectorAll('[data-viagem]')
    .forEach(
      b =>
        (b.onclick = () => {
          const t = Viagem.montar(+b.dataset.viagem, {
            nivel: L[p.nivel],
            cuidado: !!(p.care.d.has || p.care.d.cardio || +p.idade >= 70),
            pode: (x: any) => podeEx(x) && !doeu(x) && (!p.pend || LEVE.includes(x)),
            dose: (x: any) => doseDe(x),
            EX,
          });
          if (!t.ids.length) {
            return toast(
              'O que caberia neste treino curto doeu antes. Faça só um alongamento leve ' +
                'e procure um profissional.',
            );
          }
          p.care.check ? precheck(t.ids, dt, t.opcoes) : play(t.ids, dt, t.opcoes);
        }),
    );
  $('go') && ($('go').onclick = () => (p.care.check ? precheck(ids, dt) : play(ids, dt)));
  Dupla.ligar((armar: any) => {
    const comecar = () => {
      armar();
      play(ids, dt);
    };
    p.care.check ? precheck(ids, dt, undefined, comecar) : comecar();
  });
  $('rapido') &&
    ($('rapido').onclick = () =>
      p.care.check ? precheck(ids.slice(0, 3), dt, true) : play(ids.slice(0, 3), dt, true));
  const rm = remarcar(
      today(),
      (x: any) => planOf(x, W),
      (x: any) => !!docs['treino-' + x],
    ),
    antes = rm && treinosFeitos().some(t => t.date! < rm.de),
    rb = $('remarca');
  rb.hidden = !antes || p.care.block;
  if (!rb.hidden) {
    const nome = (x: string) => DN[new Date(x + 'T12:00Z').getUTCDay()];
    rb.innerHTML = rm!.para
      ? `<p>O treino ${rm!.v} de ${nome(rm!.de)} ficou para trás.</p><button ` +
        `class="ghost" id="rmOk">Remarcar para ` +
        `${rm!.para == today() ? 'hoje' : nome(rm!.para)}</button>`
      : `<p>O treino ${rm!.v} de ${nome(rm!.de)} ficou para trás. Não há dia ` +
        `livre sem juntar três treinos de força, então siga o plano sem ` +
        `acumular.</p>`;
    $('rmOk') &&
      ($('rmOk').onclick = () => {
        if (ready()) {
          save('remarca-' + rm!.para, { type: 'remarca', date: rm!.para, from: rm!.de, v: rm!.v });
          toast('Treino remarcado.');
        }
      });
  }
  const fora: any = d.k == 'forca' ? tirados : [];
  const avisos = [...p.care.T];
  if (fora.length) {
    avisos.push(
      `Tiramos do treino o que doeu 2 vezes ou mais nos últimos 60 dias: ${nomes(fora)}. ` +
        'Se a dor continuar, procure um profissional.',
    );
  }
  if (d.k == 'forca' && poupados.length) {
    avisos.push(`Doeu há pouco, então poupamos por 2 semanas: ${nomes(poupados)}.`);
  }
  careBox('careT', avisos, 'Cuidados no seu treino');
  $('caminhar') && ($('caminhar').onclick = () => caminhadaGuiada(dt, M));
  $('mark') && ($('mark').onclick = () => finish(dt, d.k, M, ids));
  $('unmark') &&
    ($('unmark').onclick = (e: any) =>
      confirmar(
        e.target,
        'Toque de novo para apagar',
        () => ready() && save('treino-' + dt, null),
      ));
  renderMus(dt, d.k);
  renderResumo();
  Pausa.render();
  const f = document.activeElement?.dataset?.wd;
  $('week').innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map(w => {
      const x = planOf(dateOf(w), W),
        ok = docs['treino-' + dateOf(w)];
      return (
        `<button data-wd="${w}" aria-pressed="${w == sel}" aria-label="` +
        `${DN[w]}: ${
          (
            { forca: 'força', caminhada: 'caminhada', descanso: 'descanso' } as Record<
              string,
              string
            >
          )[x.k]
        }` +
        `${ok ? ', feito' : ''}"><span>${DS[w]}</span><svg class="` +
        `${ok ? 'ok' : ''}" viewBox="0 0 24 24">${IC[ok ? 'ok' : x.k]}</svg>` +
        `</button>`
      );
    })
    .join('');
  if (f) $('week').querySelector(`[data-wd="${f}"]`)?.focus();
  $('weekSum').textContent =
    `${[0, 1, 2, 3, 4, 5, 6].filter(w => docs['treino-' + dateOf(w)]).length} de ` +
    `${W.n} treinos feitos${seguidas() > 1 ? ` · ${seguidas()} semanas seguidas` : ''}`;
  $('listTitle').textContent =
    d.k == 'forca'
      ? 'Exercícios do treino ' + d.v
      : d.k == 'caminhada'
        ? 'Como caminhar'
        : 'Para relaxar';
  const pl = plano();
  $('listSub').textContent =
    d.k == 'forca'
      ? (pl && !pl.fim ? `Semana ${pl.semana} de 12${pl.leve ? ', leve' : ''}. ` : '') +
        (pernasDescansam(sel) ? 'Dia seguido: as pernas descansam. ' : '') +
        'Toque em um exercício para ver como fazer ou trocar a dificuldade.'
      : '';
  const sig =
    ids.join() +
    JSON.stringify(p.lim) +
    !!p.care.d.gest +
    JSON.stringify(D) +
    JSON.stringify(E) +
    (d.k == 'forca' ? ids.map((x: any) => Ajuste.html(x, ids)).join('') : '') +
    M +
    p.nivel +
    corpo +
    JSON.stringify(Object.values(docs).filter(v => v.type == 'carga'));
  if ($('exList').dataset.sig != sig) {
    $('exList').dataset.sig = sig;
    const abertos = [...$('exList').querySelectorAll('details[open]')].map(x => x.dataset.ex);
    $('exList').innerHTML = ids
      .map((id: string | number, i: any) => {
        const e = EX[id];
        return (
          `<details class="ex" data-ex="${id}" ${ids.length == 1 ? 'open' : ''}>` +
          `<summary><svg class="mini" data-id="${id}"></svg><span><h3>${e.n}</h3>` +
          `${
            d.k == 'forca'
              ? `<span class="nv" data-n="${NV[id]}">${NN[NV[id]]}</span>` +
                `${E[id]?.st ? ' <span class="small">Evoluiu</span>' : ''}`
              : ''
          }</span>` +
          `<span class="dose">${
            d.k == 'forca'
              ? dtx(id, doseDe(id, E, dt)) +
                /* no tempo o "s" já vem na dose */
                (e.time && !e.side ? '' : `<small>${e.side ? 'cada lado' : 'repetições'}</small>`)
              : M + '<small>minutos</small>'
          }</span>` +
          `</summary><div class="how"><svg class="fig" data-live data-id="${id}" ` +
          `role="img"></svg><div style="display:grid;gap:12px;` +
          `align-content:start">${aviso(id, E, ids)}` +
          `${d.k == 'forca' ? Ajuste.html(id, ids) : ''}<p class="dim">${e.m}. A cor ` +
          `na figura mostra onde trabalha. Arraste ou toque na figura para ` +
          `girar.</p><ol>${e.s.map((s: any) => `<li>${s}</li>`).join('')}</ol><p><b ` +
          `class="tip">Erro comum:</b> ${e.e}</p><p><b>Para facilitar:</b> ` +
          `${e.l}</p>${e.d ? `<p><b>Para dificultar:</b> ${e.d}</p>` : ''}${
            d.k == 'forca' && !p.care.block && window.Treinador?.suporta(id)
              ? `<div class="row"><button class="ghost" data-cam="${id}">Contar com ` +
                `a câmera</button></div>`
              : ''
          }` +
          `${d.k == 'forca' && comPeso(id) ? cargaHTML(id, E) : ''}` +
          `${
            d.k == 'forca'
              ? `<div class="row">${[
                  [-1, 'Trocar por mais fácil'],
                  [1, 'Trocar por mais difícil'],
                ]
                  .map(([k, t]) => {
                    const x = viz(id, k, ids);
                    return x
                      ? `<button class="ghost" data-de="${id}" data-para="${x}">${t}</button>`
                      : '';
                  })
                  .join('')}</div>${variacoesHTML(id, ids)}`
              : ''
          }</div>` +
          `</div></details>`
        );
      })
      .join('');
    abertos.forEach(x => {
      const el = $('exList').querySelector(`details[data-ex="${x}"]`);
      if (el) el.open = true;
    });
    $('exList')
      .querySelectorAll('svg[data-id]')
      .forEach(s => {
        setFig(s, s.dataset.id);
        if (!s.dataset.live && !s.hasAttribute('data-live')) s.setAttribute('aria-hidden', 'true');
      });
  }
  const days = [...p.dias]
      .map(Number)
      .sort((a, b) => (a || 7) - (b || 7))
      .map(x => DN[x]),
    eqW =
      p.local == 'casa' ? p.eqcasa : p.local == 'academia' ? p.eqacad : [...p.eqcasa, ...p.eqacad];
  window.Porque?.mostrar($('porque'), p);
  $('facts').innerHTML = [
    ['Força', `${days.length} vezes por semana (${days.join(', ')}), às ${p.hora}.`],
    [
      'Seu objetivo',
      `${ON[p.obj][0].toUpperCase() + ON[p.obj].slice(1)}` +
        (`` +
          (p.sug
            ? prof?.idade
              ? ', sugerido pelas suas respostas.'
              : '. Responda ao perfil para receber uma sugestão.'
            : '.')),
    ],
    [
      'Caminhada',
      W.walk
        ? `${W.walk} minutos por semana, em blocos de ${W.min}, ` +
          `${eqW.includes('esteira') ? 'na rua ou na esteira' : 'na rua'}` +
          `${eqW.includes('bike') ? ', ou pedale na bicicleta' : ''}. ` +
          (`` +
            (p.nivel == 'ini'
              ? 'É um começo: o app sobe aos poucos até 150, a cada semana com treino.'
              : 'A meta da OMS é de 150 a 300.'))
        : 'Encaixe caminhadas curtas ao longo do dia.',
    ],
    ['Séries', `Começam em ${D.sets} por exercício, com ${D.rest} segundos de descanso.`],
    ['Carga certa', 'As duas últimas repetições devem ser difíceis, mas com boa técnica.'],
    [
      'Evolução',
      `Depois de cada treino, diga como foi. Com ${lento(p) ? 4 : 2} ` +
        `treinos fáceis seguidos, o app aumenta as repetições, depois as ` +
        `séries. Se ficar difícil, doer ou você parar por 10 dias, ele ` +
        `diminui.`,
    ],
  ]
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
    .join('');
}
const seguidas = () => {
  const tr = treinosFeitos(),
    na = (x: string) => tr.some(t => t.date! >= x && t.date! <= somaD(x, 6));
  let n = 0,
    w = segD(today());
  if (na(w)) n++;
  while (na((w = somaD(w, -7)))) n++;
  return n;
};
