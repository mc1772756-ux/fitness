// Aba Sono: uma pergunta por dia sobre a noite e orientações gerais, sem diagnóstico.
// Os registros ficam em docs['sono-AAAA-MM-DD'] = { type:'sono', date, como:'bem'|'medio'|'mal',
// h?:horas, deitou?:'HH:MM', levantou?:'HH:MM', fatores?:[...], acordou?:vezes, normal?:1, at },
// junto com os outros dados do app (localStorage 'passo-prato-v1').
(() => {
  const COMO: Record<string, string> = { bem: 'Bem', medio: 'Mais ou menos', mal: 'Mal' };
  const HORAS: Record<string, string> = {
    4: 'Menos de 5',
    5: 'Cerca de 5',
    6: 'Cerca de 6',
    7: 'Cerca de 7',
    8: 'Cerca de 8',
    9: '9 ou mais',
  };
  const FONTES = [
    ['Adultos: pelo menos 7 horas (AASM e Sleep Research Society, 2015)', '10.5664/jcsm.4758'],
    ['Horas por idade (National Sleep Foundation, 2015)', '10.1016/j.sleh.2015.10.004'],
    ['Crianças e adolescentes (AASM, 2016)', '10.5664/jcsm.5866'],
    ['Insônia: terapia cognitivo-comportamental (AASM, 2021)', '10.5664/jcsm.8986'],
    ['Cafeína e sono: revisão de 24 estudos, 2023', '10.1016/j.smrv.2023.101764'],
    ['Pouco sono e desempenho no exercício: revisão, 2022', '10.1007/s40279-022-01706-y'],
    ['Acordar à noite: National Sleep Foundation, 2017', '10.1016/j.sleh.2016.11.006'],
    ['Cochilo curto à tarde: estudo de Brooks e Lack, 2006', '10.1093/sleep/29.6.831'],
    ['Dormir mais antes de dormir pouco: estudo de Rupp, 2009', '10.1093/sleep/32.3.311'],
    ['Horário muito diferente no fim de semana: Wittmann, 2006', '10.1080/07420520500545979'],
    ['Calor e sono: revisão de Okamoto-Mizuno, 2012', '10.1186/1880-6805-31-14'],
    ['Colchão e sono: revisão de Radwan, 2015', '10.1016/j.sleh.2015.08.001'],
    ['Barulho e sono: revisão de Basner, 2014', '10.1016/S0140-6736(13)61613-X'],
    ['Tela à noite: estudo de Chang, 2015', '10.1073/pnas.1418490112'],
    ['Álcool e sono: revisão de Ebrahim, 2013', '10.1111/acer.12006'],
    ['Comer perto de deitar: estudo de Crispim, 2011', '10.5664/jcsm.1476'],
  ];

  // Noite ruim: dormiu mal, menos de 6 horas ou acordou 4 vezes ou mais.
  const ruim = (r?: NoiteAnotada) => !!r && (r.como === 'mal' || r.h! < 6 || r.acordou! >= 4);
  // O treino do dia fica mais leve (noite ruim, ou noite curta avisada antes),
  // a não ser que a pessoa peça o normal.
  const curtaNoite = (docs: Record<string, Registro>, dia: string) =>
    !!docs['acordar-' + dia]?.curta;
  const leve = (docs: Record<string, Registro>, dia: string) => {
    const r = docs['sono-' + dia];
    return (ruim(r) || curtaNoite(docs, dia)) && !r?.normal;
  };

  const faixa = (idade: number) =>
    idade && idade < 13 ? [9, 12] : idade && idade < 18 ? [8, 10] : idade >= 65 ? [7, 8] : [7, 9];
  const A = () => window.SonoAnalise;
  const lista = (v: unknown): string[] => (Array.isArray(v) ? v : []);
  const hhmm = (min: number) => A().hhmm(min);
  const minutos = (h: string) => A().minutos(h);
  const esc = (t: string) => String(t).replace(/[<>&"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const hora = (v: string, padrao: string) => (/^\d{2}:\d{2}$/.test(v) ? v : padrao);
  const antes = (dia: string, n: number) =>
    new Date(Date.parse(dia + 'T12:00Z') - n * 864e5).toISOString().slice(0, 10);
  const curta = (dia: string) => dia.slice(8) + '/' + dia.slice(5, 7);

  let ctx: PedidoSono,
    // horários escolhidos por quem ainda não preencheu o perfil: só valem nesta visita
    semPerfil: Partial<Perfil> = {},
    avisarCochilo: (() => void) | undefined;
  const antigo = new WeakMap();

  /* A pergunta no Início aparece só no primeiro uso do dia. Sem resposta, vale sono normal. */
  let diaDaPergunta = '';
  function perguntar(hoje: string) {
    if (diaDaPergunta === hoje) return true;
    if (Guardado.ler('passo-prato-novastelas') === '0') {
      diaDaPergunta = hoje;
      return true;
    }
    if (Guardado.ler('passo-prato-sono-visto') === hoje) return false;
    Guardado.gravar('passo-prato-sono-visto', hoje);
    diaDaPergunta = hoje;
    return true;
  }

  function gravar(campos: Partial<NoiteAnotada>) {
    if (!ctx.ready()) return;
    const id = 'sono-' + ctx.hoje;
    ctx.save(id, { ...ctx.docs[id], type: 'sono', date: ctx.hoje, ...campos, at: Date.now() });
  }

  // qualquer noite; se não sobrar nenhum dado, apaga
  function gravarNoite(dia: string, campos: Partial<NoiteAnotada> | null) {
    if (!ctx.ready()) return;
    const id = 'sono-' + dia;
    const novo: Registro = { ...ctx.docs[id], type: 'sono', date: dia, ...campos, at: Date.now() };
    const DADOS = ['como', 'h', 'deitou', 'levantou', 'fatores', 'acordou', 'normal'];
    ctx.save(id, campos && DADOS.some(k => novo[k] !== undefined) ? novo : null);
  }

  const botoes = (r?: NoiteAnotada) =>
    `<div class="row" role="group" aria-label="Como você dormiu">${Object.entries(COMO)
      .map(
        ([k, l]) =>
          `<button type="button" class="${r?.como === k ? 'btn' : 'ghost'}" ` +
          `data-como="${k}" aria-pressed="${r?.como === k}">${l}</button>`,
      )
      .join('')}</div>`;

  const aviso = (r?: NoiteAnotada, curta?: boolean) =>
    !ruim(r) && !curta
      ? ''
      : r?.normal
        ? '<p>Você pediu o treino normal. Se sentir tontura ou muito cansaço, ' +
          'pare.</p><button type="button" class="link" data-normal="0">Deixar ' +
          'o treino mais leve</button>'
        : '<p><b>Hoje o treino está mais leve:</b> uma série a menos e ' +
          'caminhada mais curta.</p><button type="button" class="link" ' +
          'data-normal="1">Prefiro o treino normal</button>';

  // Só troca o conteúdo quando muda, para não tirar o foco de quem está usando.
  function trocar(el: Element | null, html: string) {
    if (antigo.get(el!) === html) return;
    const a = el!.contains(document.activeElement) ? document.activeElement : null;
    const volta =
      a &&
      (a.id
        ? '#' + a.id
        : a.dataset.como
          ? `[data-como="${a.dataset.como}"]`
          : a.dataset.toque
            ? `[data-toque="${a.dataset.toque}"]`
            : a.dataset.acordou
              ? `[data-acordou="${a.dataset.acordou}"]`
              : a.dataset.normal
                ? '[data-normal]'
                : a.dataset.fator
                  ? `[data-fator="${a.dataset.fator}"]`
                  : '');
    el!.innerHTML = html;
    antigo.set(el!, html);
    if (volta) el!.querySelector(volta)?.focus();
  }

  function ligar(el: HTMLElement) {
    el.onclick = e => {
      const como = e.target!.closest('[data-como]')?.dataset.como,
        normal = e.target!.closest('[data-normal]')?.dataset.normal;
      if (como) gravar({ como, normal: undefined });
      else if (normal) gravar({ normal: normal === '1' ? 1 : 0 });
    };
  }

  function pintar(c: PedidoSono) {
    ctx = c;
    const { docs, hoje, prof } = c,
      r = docs['sono-' + hoje];
    const card = document.getElementById('sonoAviso'),
      aba = document.getElementById('dormir');
    if (card) {
      // No Exercício, só o aviso de noite ruim; a pergunta fica no Início.
      if (!r?.como) perguntar(hoje);
      const curta = curtaNoite(docs, hoje);
      card.hidden = !ruim(r) && !curta;
      ligar(card);
      trocar(
        card,
        card.hidden ? '' : `<div class="note" style="margin-top:20px">${aviso(r, curta)}</div>`,
      );
    }
    if (!aba) return;
    if (!aba.firstChild) montar(aba);
    ligar(aba.querySelector('#snHoje')!);
    trocar(
      aba.querySelector('#snHoje'),
      `<h2>Como você dormiu?</h2><p class="dim" style="margin:6px 0 12px">` +
        `Uma resposta por dia. Pode mudar quando quiser.</p>${botoes(r)}
<label ` +
        `style="margin-top:14px;max-width:260px">Horas de sono ` +
        `(opcional)<select id="snH"><option value="">Não sei</option>` +
        `${Object.entries(HORAS)
          .map(
            ([v, l]) =>
              `<option value="${v}"${String(r?.h) === v ? ' selected' : ''}>${l}</option>`,
          )
          .join('')}</select>` +
        `</label>
${ruim(r) ? '<div class="note" style="margin-top:14px">' + aviso(r) + '</div>' : ''}`,
    );
    const h = aba.querySelector('#snH');
    // As horas sozinhas já contam (menos de 6 é noite ruim), sem responder pela pessoa.
    h!.onchange = () => gravar({ h: h!.value ? +h!.value : undefined });

    const semana = [0, 1, 2, 3, 4, 5, 6].map(n => docs['sono-' + antes(hoje, n)]).filter(Boolean);
    const comH = semana.filter(x => HORAS[x.h]);
    const media = comH.length
      ? (comH.reduce((s, x) => s + x.h, 0) / comH.length).toFixed(1).replace('.', ',')
      : '';
    trocar(
      aba.querySelector('#snSemana'),
      `<h2>Últimos 7 dias</h2>${
        semana.length
          ? `${
              media
                ? `<p style="margin-top:6px">Média de ${media} horas nas noites ` + `anotadas.</p>`
                : ''
            }` +
            `${semana
              .map(
                x =>
                  `<div class="item"><span>${curta(x.date!)}` +
                  (A().valida(x.deitou) && A().valida(x.levantou)
                    ? `<br><span class="small dim">${x.deitou} às ${x.levantou}</span>`
                    : '') +
                  `</span><b style="text-align:right">${COMO[x.como] ?? ''}` +
                  (HORAS[x.h] ? (x.como ? ', ' : '') + HORAS[x.h].toLowerCase() + ' h' : '') +
                  `</b></div>`,
              )
              .join('')}`
          : '<p class="dim" style="margin-top:6px">Nada anotado ainda.</p>'
      }`,
    );

    pintarNoite(aba, r);
    window.SonoToque?.pintar(aba, c, gravarNoite, trocar);
    const h0 = horarios();
    window.SonoGraficos?.pintar(
      aba,
      c,
      { minimo: faixa(+h0.p.idade)[0], deitar: h0.hojeDeitar },
      trocar,
    );
    const [min, max] = faixa(+h0.p.idade);
    window.SonoDeitar?.pintar(
      aba,
      c,
      { p: h0.p, deitar: h0.hojeDeitar, acordar: h0.hojeAcordar, min, max },
      trocar,
    );
    window.SonoMeu?.pintar(aba, c, min, trocar);
    pintarHorario(aba);
    pintarAnalise(aba);
    avisarCochilo?.();
  }

  // Campo de hora: não mexe no que a pessoa está digitando
  const preencher = (el: Element | null, v?: string) => {
    if (document.activeElement !== el && el!.value !== v) el!.value = v;
  };

  function pintarNoite(aba: HTMLElement, r?: NoiteAnotada) {
    preencher(aba.querySelector('#snDeitou'), A().valida(r?.deitou) ? r!.deitou : '');
    preencher(aba.querySelector('#snLevantou'), A().valida(r?.levantou) ? r!.levantou : '');
    const marcados = lista(r?.fatores);
    const caixa = aba.querySelector('#snFatores');
    trocar(
      caixa,
      `<p class="lab">O que teve ontem? (opcional)</p><div class="row">${Object.entries(A().FATORES)
        .map(
          ([k, l]) =>
            `<button type="button" class="${marcados.includes(k) ? 'btn' : 'ghost'}" ` +
            `data-fator="${k}" aria-pressed="${marcados.includes(k)}">${l}</button>`,
        )
        .join('')}</div>`,
    );
    caixa!.onclick = e => {
      const k = e.target!.closest('[data-fator]')?.dataset.fator;
      if (!k) return;
      const antes = lista(ctx.docs['sono-' + ctx.hoje]?.fatores);
      gravar({ fatores: antes.includes(k) ? antes.filter(x => x !== k) : [...antes, k] });
    };
  }

  // Horários de costume (do perfil) e, com o plano ligado, os de hoje
  function horarios() {
    const p = { ...ctx.prof, ...(ctx.temPerfil ? {} : semPerfil) };
    const deitar = hora(p.hdorme, '23:00');
    const acordar = hora(p.hacorda, hora(p.hcafe, '07:00'));
    const plano = A().planoDia(p.planoSono, ctx.hoje);
    const ativo = plano && !plano.fim;
    return {
      p,
      deitar,
      acordar,
      plano,
      hojeDeitar: ativo ? plano.deitar : deitar,
      hojeAcordar: ativo ? plano.acordar : acordar,
    };
  }

  function guardar(campos: Partial<Perfil>) {
    if (!ctx.ready()) return;
    if (ctx.temPerfil) return ctx.perfil(campos);
    Object.assign(semPerfil, campos);
    pintar(ctx);
  }

  function pintarHorario(aba: HTMLElement) {
    const h = horarios();
    const [min, max] = faixa(+h.p.idade);
    aba.querySelector('#snUsual')!.textContent =
      `Costumo deitar às ${h.deitar} e preciso acordar às ${h.acordar}.`;
    const dorme = minutos(h.hojeDeitar);
    trocar(
      aba.querySelector('#snConta'),
      `<p style="margin-top:12px">Para a sua idade, o indicado é dormir de ${min} a ${max} ` +
        `horas. Para acordar às ${h.hojeAcordar}, ` +
        `<b>deite até ${hhmm(minutos(h.hojeAcordar) - min * 60 - 15)}.</b> ` +
        `A conta já deixa 15 minutos para pegar no sono.</p>` +
        `<div class="note" style="margin-top:14px"><h3>Último café: ${hhmm(dorme - 528)}</h3>` +
        `<p>Para quem deita às ${h.hojeDeitar}. Pré-treino com cafeína, só até ` +
        `${hhmm(dorme - 792)}. São valores aproximados.</p></div>`,
    );
    pintarPlano(aba, h);
  }

  function pintarPlano(aba: HTMLElement, h: ReturnType<typeof horarios>) {
    const x = h.plano;
    const caixa = aba.querySelector('#snPlano');
    const titulo =
      `<h2>Plano de 2 semanas</h2><p class="dim" style="margin-top:6px">Muda o horário aos ` +
      `poucos: 15 minutos a cada 2 dias, até 1h45.</p>`;
    if (!x || x.fim) {
      trocar(
        caixa,
        titulo +
          (x
            ? `<p style="margin-top:10px"><b>Plano concluído.</b> Você chegou a ${x.deitar} e ` +
              `${x.acordar}.</p><button type="button" class="btn" data-plano="usar">` +
              `Usar como meu horário</button>`
            : '') +
          `<div class="two" style="margin-top:12px"><label>Quero deitar às<input type="time" ` +
          `id="snMetaD"></label><label>Quero acordar às<input type="time" id="snMetaA">` +
          `</label></div><div class="row" style="margin-top:12px">` +
          `<button type="button" class="ghost" data-plano="ligar">Começar o plano</button></div>` +
          `<p class="small" id="snPlanoErro" aria-live="polite"></p>`,
      );
    } else {
      trocar(
        caixa,
        titulo +
          `<div class="note" style="margin-top:12px"><h3>Dia ${x.dia} de 14</h3><p>Hoje: deite ` +
          `às <b>${x.deitar}</b> e levante às <b>${x.acordar}</b>.</p><p>Objetivo: ` +
          `${esc(h.p.planoSono!.para[0])} e ${esc(h.p.planoSono!.para[1])}.` +
          `${x.chegou ? ' Você já chegou: mantenha.' : ''}</p></div>` +
          `<button type="button" class="link" data-plano="parar">Parar o plano</button>`,
      );
    }
    caixa!.onclick = e => {
      const acao = e.target!.closest('[data-plano]')?.dataset.plano;
      if (acao === 'parar') guardar({ planoSono: null });
      if (acao === 'usar') guardar({ hdorme: x!.deitar, hacorda: x!.acordar, planoSono: null });
      if (acao !== 'ligar') return;
      const para = [
        caixa!.querySelector('#snMetaD')!.value,
        caixa!.querySelector('#snMetaA')!.value,
      ];
      if (!para.every(A().valida)) {
        caixa!.querySelector('#snPlanoErro')!.textContent = 'Preencha os dois horários.';
        return;
      }
      const agora = horarios();
      guardar({
        planoSono: {
          ini: ctx.hoje,
          de: [agora.deitar, agora.acordar],
          para: para as [string, string],
        },
      });
    };
  }

  const vazio = (t: string) => `<p class="dim" style="margin-top:6px">${t}</p>`;

  function pintarAnalise(aba: HTMLElement) {
    const { docs, hoje } = ctx;
    const reg = A().regularidade(docs, hoje);
    const variacao = (v: number) =>
      v <= 30 ? 'bem regular' : v <= 60 ? 'varia um pouco' : 'varia muito';
    const linha = (nome: string, x: { media: string; varia: number } | null) =>
      x
        ? `<div class="item"><span>${nome}: em média ${x.media}</span><b>${variacao(x.varia)}` +
          ` (${x.varia} min)</b></div>`
        : '';
    trocar(
      aba.querySelector('#snReg'),
      `<h2>Regularidade</h2>` +
        (linha('Deitar', reg.deitar) + linha('Levantar', reg.levantar) ||
          vazio('Anote os horários de 3 noites para ver se você deita e levanta na mesma hora.')),
    );

    const fat = A().fatores(docs, hoje, ruim, horarios().deitar);
    const parte = (x: { ruins: number; total: number }) =>
      x.total ? `${x.ruins} de ${x.total}` : 'nenhuma anotada';
    trocar(
      aba.querySelector('#snPadrao'),
      `<h2>O que apareceu junto</h2>` +
        (fat.length
          ? fat
              .map(
                x =>
                  `<div class="item"><span><b>${x.nome}</b><br>Noites ruins: ${parte(x.com)}. ` +
                  `Sem isso: ${parte(x.sem)}.</span></div>`,
              )
              .join('') +
            `<p class="small dim">Últimos 30 dias. O app também olha refeições e treinos anotados ` +
            `até 2 horas antes de deitar. É uma comparação simples, não prova a causa.</p>`
          : vazio('Marque o mesmo item em 3 noites para comparar com as outras.')),
    );

    const g = A().treinos(docs, ruim);
    const barra = (nome: string, x: ReturnType<ModSonoAnalise['treinos']>['boa']) => {
      if (!x.total) return `<p style="margin-top:10px">${nome}: nenhum treino avaliado.</p>`;
      const pc = Math.round((x.bem / x.total) * 100);
      return (
        `<p style="margin-top:10px">${nome}: <b>${x.bem} de ${x.total}</b> treinos foram bem` +
        `${x.pesado ? `, ${x.pesado} pesado(s)` : ''}${x.dor ? `, ${x.dor} com dor` : ''}.</p>` +
        `<div class="bar" role="img" aria-label="${pc}% foram bem"><i style="width:${pc}%"></i>` +
        `</div>`
      );
    };
    trocar(
      aba.querySelector('#snTreino'),
      `<h2>Sono e treino</h2>` +
        (g.boa.total + g.ruim.total >= 3
          ? barra('Depois de noite boa', g.boa) +
            barra('Depois de noite ruim', g.ruim) +
            `<p class="small dim" style="margin-top:8px">"Bem" é fácil ou na medida. Após ` +
            `noite ruim o treino costuma ser mais leve.</p>`
          : vazio('Avalie 3 treinos em dias com o sono anotado para ver o gráfico.')),
    );
  }

  function montar(aba: HTMLElement) {
    aba.innerHTML =
      `<div class="field"><div class="wrap sn-alto"><h1 class="sr">Sono</h1>` +
      `<p class="sn-rot">Hora de deitar</p><b class="sn-grande" id="snGrande"></b>` +
      `<div id="snToque"></div></div></div>
<div class="wrap" style="max-width:720px;` +
      `padding-bottom:30px"><section class="b" id="snSete"></section>` +
      `<section class="b"><section class="b" id="snIdeal" style="margin-bottom:14px"></section>` +
      `<div id="snHoje"></div>` +
      `<div class="two" style="margin-top:14px"><label>Deitei às<input type="time" id="snDeitou">` +
      `</label><label>Levantei às<input type="time" id="snLevantou"></label></div>` +
      `<p class="small dim" style="margin-top:6px">Opcional. Com os dois, as horas são ` +
      `calculadas.</p><div id="snAcordou" style="margin-top:14px;display:grid;gap:8px"></div>` +
      `<div id="snFatores" style="margin-top:14px;display:grid;gap:8px"></div>` +
      `</section>` +
      `<section class="b" id="snMeu"></section><section class="b" id="snSemana"></section>` +
      `<section class="b" id="snFalta"></section>` +
      `<section class="b" id="snMes"></section><section class="b" ` +
      `id="snHora"><h2>Seu horário</h2><p id="snUsual" style="margin-top:12px"></p>` +
      `<button type="button" class="link" id="snMudarHoras">Mudar no Perfil</button>` +
      `<div id="snConta"></div></section>` +
      `<section class="b" id="snPlano"></section><section class="b" id="snTeste"></section>` +
      `<section class="b" id="snReg"></section>` +
      `<section class="b" id="snPadrao"></section><section class="b" id="snTreino"></section>` +
      `<section class="b"><h2>Cochilo</h2><div id="snCoc" style="margin-top:10px;display:grid;` +
      `gap:10px"></div></section>` +
      `<section class="b"><h2>Sons de fundo</h2><div id="snRuido" style="margin-top:12px;` +
      `display:grid;gap:12px"></div></section>` +
      `<section class="b"><h2>Música para dormir</h2>` +
      `<p style="margin:6px 0 12px">Música calma, sem bateria, que vai baixando até parar.</p>` +
      `<div id="snSom" style="display:grid;gap:12px;max-width:360px"></div></section>
<section class="b" id="snQuarto"></section>` +
      `<section class="b"><details class="note" id="snDicas">` +
      `<summary><b>Para dormir melhor</b></summary><ul>` +
      `<li>Acorde no mesmo horário todos os dias, inclusive no fim de semana.</li>` +
      `<li>Quarto escuro, silencioso e fresco.</li>` +
      `<li>Deixe o celular de lado perto da hora de dormir.</li>` +
      `<li>Evite refeição pesada e bebida alcoólica à noite.</li>` +
      `<li>Se não pegar no sono, levante, faça algo calmo com pouca luz e volte quando der sono.` +
      `</li></ul></details>` +
      `<details class="note" id="snMedico" style="margin-top:12px">` +
      `<summary><b>Procure um médico se</b></summary><ul>` +
      `<li>Você dorme mal 3 noites por semana ou mais, há 3 meses ou mais.</li>` +
      `<li>Ronca alto e alguém já notou pausas na sua respiração, ou você acorda engasgado.</li>` +
      `<li>Sente muito sono durante o dia, ou já cochilou dirigindo.</li></ul>` +
      `<p>Isso vale ainda mais para quem tem pressão alta, diabetes ou excesso de peso. ` +
      `Não tome remédio para dormir por conta própria. A insônia que dura meses tem tratamento, ` +
      `e só mudar hábitos costuma não bastar.</p></details></section>
<section ` +
      `class="small dim"><p>Orientação geral, sem diagnóstico.</p></section></div>`;
    window.Extra?.dormir(aba.querySelector('#snSom')!);
    window.SonoSons?.sons(aba.querySelector('#snRuido')!);
    // a música para dormir também não toca por cima dos sons e do cochilo
    aba.querySelector('#snSom')!.addEventListener('play', () => window.SonoSons?.parar(), true);
    avisarCochilo = window.SonoSons?.cochilo(aba.querySelector('#snCoc')!, () =>
      minutos(horarios().hojeDeitar),
    );
    const noite = () => {
      const deitou = aba.querySelector('#snDeitou')!.value || undefined,
        levantou = aba.querySelector('#snLevantou')!.value || undefined;
      const h = A().horas(deitou, levantou),
        r = ctx.docs['sono-' + ctx.hoje];
      // horas que tinham vindo dos horários saem junto quando eles são apagados
      const calculada = A().horas(r?.deitou, r?.levantou);
      gravar({ deitou, levantou, ...(h || calculada ? { h } : {}) });
    };
    aba.querySelector('#snDeitou')!.onchange = noite;
    aba.querySelector('#snLevantou')!.onchange = noite;
    /* os horários têm um editor só: o passo "Seus horários" do Perfil */
    aba.querySelector('#snMudarHoras')!.onclick = () => {
      location.hash = '#perfil';
      setTimeout(() => {
        const campo = $('hdorme');
        for (let d = campo.closest('details'); d; d = d.parentElement!.closest('details'))
          d.open = true;
        window.PerfilPassos?.mostrar(campo);
        campo.scrollIntoView({ block: 'center' });
      }, 60);
    };
  }

  const perguntando = (hoje: string) => diaDaPergunta === hoje;
  globalThis.Sono = { pintar, leve, ruim, perguntando, faixa, FONTES };
})();
