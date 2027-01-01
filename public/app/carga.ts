/* O último treino com resposta deste exercício foi "Difícil"? */
const cansou = (id: string) =>
  Object.values(docs)
    .filter(t => t.type == 'treino' && t.fb && t.ids?.includes(id))
    .sort((a, b) => a.date!.localeCompare(b.date!) || a.at! - b.at!)
    .filter(t => !t.dif || t.dif.includes(id))
    .at(-1)?.fb == 'dificil';
const comecoDe = (id: string) => {
  const kg = window.CargaInicial?.inicial(id);
  return kg ? `Comece com ${window.CargaInicial!.texto(id, kg)}. ` : '';
};
/* Guia de carga */
function cargaHTML(id: string, E: Record<string, Grau>) {
  const h = cargas(id),
    u = h.at(-1),
    g = sugestaoDe(id, E);
  return (
    `<div class="carga" style="display:grid;gap:8px"><b>Sua carga</b>` +
    `<div class="two"><label>Peso (kg)<input data-kg inputmode="decimal" ` +
    `autocomplete="off" value="${u ? virgula(u.kg) : ''}"></label><label>` +
    `Repetições feitas<input data-rp inputmode="numeric" ` +
    `autocomplete="off"></label></div><div class="row"><button ` +
    `class="ghost" data-carga="${id}">Anotar carga</button></div><p ` +
    `class="small" role="status">${
      u
        ? `Última vez: ` + virgula(u.kg) + ` kg × ` + u.reps + `. ` + g!.txt
        : comecoDe(id) + 'Anote o peso e as repetições da última série.'
    }</p>` +
    `</div>`
  );
}
function anotar(id: string, box: Element) {
  if (!ready()) return;
  const kg = +box.querySelector('[data-kg]')!.value.replace(',', '.'),
    reps = +box.querySelector('[data-rp]')!.value;
  if (!(kg > 0 && kg <= 500 && Number.isInteger(reps) && reps > 0 && reps <= 100)) {
    toast('Digite o peso e as repetições, por exemplo 10 e 12.');
    return;
  }
  const u = cargas(id).at(-1),
    at = Date.now(),
    antes = recorde(cargas(id).filter(c => c.date != today())),
    novo = antes && kg > antes.kg && !pf().care.d.gest;
  if (u && kg > u.kg) save('perfil', { ...(prof || {}), zera: { ...base().zera, [id]: at } });
  const chave = 'carga-' + id + '-' + today(),
    hoje = docs[chave],
    doc: Registro = { ...hoje, type: 'carga', id, date: today(), at, kg, reps };
  /* mantém as séries do treino; o dia continua valendo pela mais pesada */
  if (hoje?.series) {
    const fim = hoje.series.at(-1);
    const igual = fim?.kg == kg && fim?.reps == reps;
    doc.series = igual ? hoje.series : [...hoje.series, { kg, reps }];
    const topo = [...doc.series].sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
    doc.kg = topo.kg;
    doc.reps = topo.reps;
  }
  save(chave, doc);
  if (novo) som('recorde');
  toast(novo ? 'Carga anotada. Novo recorde!' : 'Carga anotada.');
}
/* Próximo passo de quem chegou ao topo do exercício, ou aviso de dor */
function aviso(id: string, E: Record<string, Grau>, ids: string[]) {
  const e = E[id];
  if (!e || id == 'caminhada' || id == 'alongar') return '';
  if (e.dor)
    return (
      `<p class="tip">Você sentiu dor neste exercício na última vez. ` +
      (`` +
        (viz(id, -1, ids) ? 'Troque pela versão mais fácil abaixo ou pule hoje.' : 'Pule hoje.') +
        ` Se a `) +
      `dor continuar, procure um profissional.</p>`
    );
  if (e.st < 4 || cansou(id) || window.Perfis?.fixoAte()) return '';
  const x = !lento(pf()) && viz(id, 1, ids);
  return x
    ? `<p class="tip">Você está pronto para ${EX[x].n.toLowerCase()}. Use o ` +
        `botão de trocar abaixo.</p>`
    : EX[id].w || EX[id].cable || EX[id].prop == 'press'
      ? `<div><p class="tip">Hora de aumentar o peso, de 2% a 10%.</p>` +
        `<button class="ghost" data-peso="${id}">Aumentei o peso</button>` +
        `</div>`
      : '';
}
$('exList').onclick = e => {
  const c = e.target!.closest('[data-carga]');
  if (c) {
    anotar(c.dataset.carga, c.closest('.carga'));
    return;
  }
  const w = e.target!.closest('[data-peso]');
  if (w && ready()) {
    save('perfil', { ...(prof || {}), zera: { ...base().zera, [w.dataset.peso]: Date.now() } });
    toast('Anotado. As repetições voltam ao começo com o peso novo.');
    return;
  }
  const b = e.target!.closest('[data-para]');
  if (b) trocar(b.dataset.de, b.dataset.para);
};
$('lug').onchange = (e: Event) => {
  lugar = e.target!.value;
  renderEx();
};
$('week').onclick = e => {
  const b = e.target!.closest('button');
  if (b) {
    sel = +b.dataset.wd;
    lugar = null;
    renderEx();
  }
};
function careBox(id: string, list: string[], title: string, dobra = false) {
  const b = $(id);
  b.hidden = !list.length;
  const corpo =
    `<ul>${list.map(x => `<li>${x}</li>`).join('')}</ul>` +
    `<p class="small dim">Não mude dose nem horário de remédio por causa do app.</p>`;
  const aberta = !!b.querySelector('details')?.open;
  b.innerHTML = dobra
    ? `<details${aberta ? ' open' : ''}><summary><h3>${title}</h3></summary>${corpo}</details>`
    : `<h3>${title}</h3>${corpo}`;
}
/* Checagem antes do treino para quem tem pressão alta, doença do coração ou risco de hipoglicemia */
function precheck(
  ids: string[],
  dt: string,
  curto?:
    | boolean
    | { sets: number; rest: number; aquecer: number; alongar: number; semPeso: boolean }
    | undefined,
  depois?: () => void,
) {
  const c = pf().care,
    bp = c.d.has || c.d.cardio;
  $('play').innerHTML =
    `<div class="row" style="justify-content:flex-end"><button ` +
    `class="link" id="quit">Sair</button></div><form class="in" id="pc" ` +
    `novalidate style="align-content:center;justify-items:stretch"><h2>` +
    `Antes de começar</h2>${
      bp
        ? '<div class="two"><label>Pressão máxima<input id="pcS" ' +
          'inputmode="numeric" placeholder="Ex.: 130" autocomplete="off">' +
          '</label><label>Pressão mínima<input id="pcD" inputmode="numeric" ' +
          'placeholder="Ex.: 80" autocomplete="off"></label></div>'
        : ''
    }` +
    `${
      c.hipo
        ? '<label>Glicemia agora (mg/dL)<input id="pcG" inputmode="numeric" ' +
          'placeholder="Ex.: 120" autocomplete="off"></label>'
        : ''
    }<label ` +
    `style="display:flex;gap:12px;align-items:center"><input ` +
    `type="checkbox" id="pcX" style="width:24px;height:24px;flex:none">` +
    `Estou com dor no peito, tontura, vômitos ou mal-estar</label><p ` +
    `id="pcM" role="alert" style="font-weight:600"></p><div class="row">` +
    `<button class="btn">Conferir e treinar</button>` +
    (`` +
      (bp && !c.hipo ? '<button type="button" class="link" id="pcN">Não medi hoje</button>' : '') +
      `</div>`) +
    `</form>`;
  $('quit').onclick = () => $('dlg').close();
  const say = (m: string) => ($('pcM').textContent = m),
    run = () => {
      $('dlg').close();
      depois ? depois() : play(ids, dt, curto);
    };
  const sick = () => {
    if ($('pcX').checked) {
      /* com risco de hipoglicemia, o mal-estar pode ser açúcar baixo: a orientação vem junto */
      const G = +($('pcG')?.value || 0);
      say(
        c.hipo && G >= 20 && G < 70
          ? judge(0, 0, G) + ' Com dor no peito, ligue 192.'
          : 'Não treine agora. Descanse e procure atendimento se não melhorar. ' +
              'Com dor no peito, ligue 192.' +
              (c.hipo ? ' Meça a glicemia: o mal-estar pode ser açúcar baixo.' : ''),
      );
      return true;
    }
  };
  if ($('pcN'))
    $('pcN').onclick = () => {
      if (!sick()) run();
    };
  let semP = false,
    visto = '',
    logado = '';
  $('pc').onsubmit = e => {
    e.preventDefault();
    if (sick()) return;
    const S = +($('pcS')?.value || 0),
      D = +($('pcD')?.value || 0),
      G = +($('pcG')?.value || 0);
    if (bp && (S || D) && !(S >= 60 && S <= 280 && D >= 30 && D <= 180 && S > D))
      return say('Digite os dois valores da pressão, por exemplo 130 e 80.');
    if (c.hipo && !(G >= 20 && G <= 700))
      return say(
        'Meça a glicemia para treinar com segurança. Se não puder medir agora, adie o treino.',
      );
    if (bp && !S && !semP) {
      semP = true;
      return say(
        'Faltam os dois valores da pressão. Meça se puder. Se não tiver ' +
          'aparelho, toque de novo para treinar sem medir.',
      );
    }
    const k = [S, D, G].join('/');
    if (k != logado) {
      logado = k;
      if (S) logMed('pa', S, D);
      if (G) logMed('gli', G);
    }
    const m = judge(S, D, G);
    if (m) return say(m);
    const w = aten(S, D, G);
    if (w && visto != w) {
      visto = w;
      return say(w + ' Se estiver se sentindo bem, toque de novo para treinar.');
    }
    run();
  };
  $('dlg').showModal();
}
function aten(S: number, D: number, G: number) {
  if (S && (S < 90 || D < 60))
    return 'Pressão baixa. Com tontura, fraqueza ou desmaio, não treine e procure atendimento.';
  if (G > 250)
    return (
      'Glicemia acima de 250. Verifique cetonas, se puder. Com cetonas ' +
      'moderadas ou altas, não treine.'
    );
  if (G && G < 70)
    return (
      'Glicemia baixa (' +
      G +
      (' mg/dL). Tome 15 g de açúcar rápido, como meio copo de suco, e meça ' +
        'de novo em 15 minutos. Se não subir, ou houver confusão, sonolência ' +
        'ou desmaio, ligue 192. Se a pessoa não conseguir engolir ou estiver ' +
        'desmaiada, não dê comida nem bebida e ligue 192.')
    );
  if (G && G < 100)
    return (
      'Glicemia em ' +
      G +
      (' mg/dL, perto do limite. Coma um lanche pequeno, com 15 a 30 g de ' +
        'carboidrato, antes de começar.')
    );
  return '';
}
function judge(S: number, D: number, G: number) {
  /* açúcar baixo é o mais urgente: não pode ficar escondido atrás do aviso de pressão */
  if (G && G < 70)
    return (
      'Glicemia baixa (' +
      G +
      (' mg/dL). Tome 15 g de açúcar rápido, como meio copo de suco ou uma ' +
        'colher de sopa de açúcar, e meça de novo em 15 minutos. Se não ' +
        'subir, ou houver confusão, sonolência ou desmaio, ligue 192. Se a ' +
        'pessoa não conseguir engolir ou estiver desmaiada, não dê comida ' +
        'nem bebida e ligue 192. Não treine agora.')
    );
  /* 180 por 110: elevação importante, Diretriz Brasileira de Hipertensão 2025 */
  if (S >= 180 || D >= 110)
    return (
      'Pressão muito alta. Descanse 5 minutos e meça de novo. Se continuar ' +
      'assim, procure atendimento hoje. Com dor no peito, falta de ar, ' +
      'fraqueza ou visão turva, ligue 192.'
    );
  if (S > 160 || D > 100)
    return (
      'Não treine com a pressão acima de 160 por 100. Descanse, meça de ' +
      'novo mais tarde e avise seu médico se repetir.'
    );
  if (G && G < 90)
    return (
      'Glicemia baixa para treinar. Coma de 15 a 30 g de carboidrato, como ' +
      'uma fruta, e meça de novo antes de começar.'
    );
  if (G > 270)
    return (
      'Glicemia acima de 270. Não treine agora. Verifique cetonas, se ' +
      'puder, e siga a orientação do seu médico.'
    );
  return '';
}
/* antes: valor do Perfil que esta medida substituiu, para poder desfazer */
const logMed = (k: string, a: number, b?: number, antes?: string | number) => {
  if (ready())
    save('med-' + Date.now() + '-' + k, {
      type: 'med',
      date: today(),
      at: Date.now(),
      k,
      a,
      ...(b ? { b } : {}),
      ...(antes === undefined ? {} : { antes }),
    });
};
function finish(
  dt: string,
  k: string,
  m: number,
  ids: string[],
  ritmo?: number | null,
  curto?: boolean,
) {
  if (!ready()) return;
  const doc: Registro = { type: 'treino', date: dt, kind: k, min: m, ids, at: Date.now() };
  if (window.Sono?.leve(docs, dt)) doc.leve = 1;
  if (ritmo) doc.ritmo = ritmo;
  if (curto) doc.curto = 1;
  if (k == 'forca' && humorDe(dt) == 'cansado') doc.cansado = 1;
  if (k == 'forca' && Object.keys(sessao!.series).length) {
    doc.series = sessao!.series;
    doc.rir = sessao!.rir;
    iniciarSeries();
  }
  save('treino-' + dt, doc);
  /* o que tinha ficado para depois e foi feito sai da fila */
  const fila = base().depois || [];
  if (fila.some(x => ids.includes(x))) {
    save('perfil', { ...(prof || {}), depois: fila.filter(x => !ids.includes(x)) });
  }
  som('fim');
  /* o tema espera o "Treino concluído" da voz gravada */
  const falando = somLig && AC && !window.Voz?.ligada;
  if (somLig && AC) setTimeout(() => window.Extra?.tema(AC!, true), falando ? 4000 : 900);
  pergunta(dt, doc);
}
/* Resposta depois do treino: é o que faz o plano evoluir */
function pergunta(dt: string, doc: Registro) {
  treinando = true;
  pintar();
  const ids = doc.ids,
    fecha = () => $('dlg').open && $('dlg').close();
  $('play').innerHTML =
    `<div class="row" style="justify-content:flex-end"><button ` +
    `class="link" id="quit">Pular</button></div><div class="in" ` +
    `style="align-content:center"><span class="selo" style="margin:0;` +
    `font-size:30px">Feito</span><h1 style="margin-top:10px">Como ` +
    `foi?</h1><div class="fb"><button data-fb="facil"><b>Fácil</b>Eu ` +
    `faria mais</button><button data-fb="bom"><b>Na medida</b>Cansou, ` +
    `mas deu certo</button><button data-fb="dificil"><b>Difícil</b>Quase ` +
    `não terminei</button><button data-fb="dor"><b>Senti dor</b>Dor no ` +
    `corpo ou na articulação durante o movimento</button></div></div>`;
  $('quit').onclick = fecha;
  $('play')
    .querySelectorAll('[data-fb]')
    .forEach(b => (b.onclick = () => responder(b.dataset.fb)));
  const responder = (fb: string) => {
    if (fb == 'dor') return onde('Em qual exercício doeu?', fb);
    if (fb == 'dificil' && ids.length > 1) return onde('Qual parte foi difícil?', fb);
    grava({ fb });
  };
  const onde = (titulo: string, fb: string) => {
    $('play').querySelector('.in')!.innerHTML =
      `<h2>${titulo}</h2><div class="chips" style="display:grid">` +
      ids
        .map(
          (id: string) =>
            `<label><input type="checkbox" value="${id}"><span>${EX[id].n}</span></label>`,
        )
        .join('') +
      '</div><button class="btn" id="dorOk" disabled>Salvar</button>' +
      (fb == 'dificil' ? '<button class="ghost" id="tudo">Tudo</button>' : '');
    $('play').querySelector('.chips')!.onchange = () => {
      $('dorOk').disabled = !$('play').querySelector('input:checked');
    };
    $('dorOk').onclick = () =>
      grava({ fb, ids: [...$('play').querySelectorAll('input:checked')].map(x => x.value) });
    if ($('tudo')) $('tudo').onclick = porque;
  };
  const porque = () => {
    $('play').querySelector('.in')!.innerHTML =
      '<h2>Faltou fôlego ou força?</h2>' +
      '<button class="btn" data-falta="folego">Fôlego</button>' +
      '<button class="btn" data-falta="forca">Força, ou estou começando</button>' +
      '<button class="ghost" id="mal">Dor no peito, tontura ou falta de ar estranha</button>';
    $('play')
      .querySelectorAll('[data-falta]')
      .forEach(b => (b.onclick = () => grava({ fb: 'dificil', falta: b.dataset.falta })));
    /* sinal de alerta não vira "falta de condicionamento" */
    $('mal').onclick = () => {
      $('play').querySelector('.in')!.innerHTML =
        '<h2 role="alert">Pare e procure atendimento</h2><p>Com dor no peito, desmaio ou ' +
        'falta de ar que não passa, ligue 192. Só volte a treinar depois de falar com um ' +
        'médico.</p><button class="btn" id="malOk">Entendi</button>';
      $('malOk').onclick = fecha;
    };
  };
  const grava = (x: RespostaTreino) => {
    const linha = Resposta.aplicar(dt, x);
    if (!linha) return;
    fecha();
    toast(linha, 'Desfazer', () => Resposta.desfazer(dt));
  };
  if (!$('dlg').open) $('dlg').showModal();
  window.Conversa?.iniciar(dt);
}
