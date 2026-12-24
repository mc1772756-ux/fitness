// Aba Sono: uma pergunta por dia sobre a noite e orientações gerais, sem diagnóstico.
// Os registros ficam em docs['sono-AAAA-MM-DD'] = { type:'sono', date, como:'bem'|'medio'|'mal',
// h?:horas, normal?:1, at },
// junto com os outros dados do app (localStorage 'passo-prato-v1').
(() => {
  const COMO = { bem: 'Bem', medio: 'Mais ou menos', mal: 'Mal' };
  const HORAS = {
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
  ];

  // Noite ruim: a pessoa disse que dormiu mal ou menos de 6 horas.
  const ruim = r => !!r && (r.como === 'mal' || r.h < 6);
  // O treino do dia fica mais leve, a não ser que a pessoa peça o normal.
  const leve = (docs, dia) => {
    const r = docs['sono-' + dia];
    return ruim(r) && !r.normal;
  };

  const faixa = idade =>
    idade && idade < 13 ? [9, 12] : idade && idade < 18 ? [8, 10] : idade >= 65 ? [7, 8] : [7, 9];
  const hhmm = min => {
    const m = ((min % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  };
  const minutos = h => {
    const [a, b] = String(h).split(':').map(Number);
    return a * 60 + (b || 0);
  };
  const hora = (v, padrao) => (/^\d{2}:\d{2}$/.test(v) ? v : padrao);
  const antes = (dia, n) =>
    new Date(Date.parse(dia + 'T12:00Z') - n * 864e5).toISOString().slice(0, 10);
  const curta = dia => dia.slice(8) + '/' + dia.slice(5, 7);

  let ctx,
    acordar = '';
  const antigo = new WeakMap();

  function gravar(campos) {
    if (!ctx.ready()) return;
    const id = 'sono-' + ctx.hoje;
    ctx.save(id, { ...ctx.docs[id], type: 'sono', date: ctx.hoje, ...campos, at: Date.now() });
  }

  const botoes = r =>
    `<div class="row" role="group" aria-label="Como você dormiu">${Object.entries(COMO)
      .map(
        ([k, l]) =>
          `<button type="button" class="${r?.como === k ? 'btn' : 'ghost'}" ` +
          `data-como="${k}" aria-pressed="${r?.como === k}">${l}</button>`,
      )
      .join('')}</div>`;

  const aviso = r =>
    !ruim(r)
      ? ''
      : r.normal
        ? '<p>Você pediu o treino normal. Se sentir tontura ou muito cansaço, ' +
          'pare.</p><button type="button" class="link" data-normal="0">Deixar ' +
          'o treino mais leve</button>'
        : '<p><b>Hoje o treino está mais leve:</b> uma série a menos e ' +
          'caminhada mais curta.</p><button type="button" class="link" ' +
          'data-normal="1">Prefiro o treino normal</button>';

  // Só troca o conteúdo quando muda, para não tirar o foco de quem está usando.
  function trocar(el, html) {
    if (antigo.get(el) === html) return;
    const a = el.contains(document.activeElement) ? document.activeElement : null;
    const volta =
      a &&
      (a.id
        ? '#' + a.id
        : a.dataset.como
          ? `[data-como="${a.dataset.como}"]`
          : a.dataset.normal
            ? '[data-normal]'
            : '');
    el.innerHTML = html;
    antigo.set(el, html);
    if (volta) el.querySelector(volta)?.focus();
  }

  function ligar(el) {
    el.onclick = e => {
      const como = e.target.closest('[data-como]')?.dataset.como,
        normal = e.target.closest('[data-normal]')?.dataset.normal;
      if (como) gravar({ como, normal: undefined });
      else if (normal) gravar({ normal: normal === '1' ? 1 : 0 });
    };
  }

  function pintar(c) {
    ctx = c;
    const { docs, hoje, prof } = c,
      r = docs['sono-' + hoje];
    const card = document.getElementById('sonoAviso'),
      aba = document.getElementById('dormir');
    if (card) {
      // No Exercício, só aparece enquanto falta responder ou quando a noite foi ruim.
      card.hidden = !!r?.como && !ruim(r);
      ligar(card);
      trocar(
        card,
        card.hidden
          ? ''
          : `<div class="note" style="margin-top:20px">` +
              `${r?.como ? '' : '<h3>Como você dormiu?</h3>' + botoes(r)}` +
              `${aviso(r)}</div>`,
      );
    }
    if (!aba) return;
    if (!aba.firstChild) montar(aba);
    ligar(aba.querySelector('#snHoje'));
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
    h.onchange = () => gravar({ h: h.value ? +h.value : undefined });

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
                  `<div class="item"><span>${curta(x.date)}</span><b>` +
                  (`` +
                    (COMO[x.como] ?? '') +
                    (HORAS[x.h] ? (x.como ? ', ' : '') + HORAS[x.h].toLowerCase() + ' h' : '') +
                    `</b>`) +
                  `</div>`,
              )
              .join('')}`
          : '<p class="dim" style="margin-top:6px">Nada anotado ainda.</p>'
      }`,
    );

    const [min, max] = faixa(+prof.idade),
      dorme = minutos(hora(prof.hdorme, '23:00'));
    const acorda = hora(acordar || prof.hcafe, '07:00');
    trocar(
      aba.querySelector('#snHora'),
      `<h2>Seu horário</h2><p style="margin:6px 0 12px">Para a sua idade, ` +
        `o indicado é dormir de ${min} a ${max} horas.</p>
<label ` +
        `style="max-width:260px">Que horas você precisa acordar?<input ` +
        `type="time" id="snAc" value="${acorda}"></label>
<p ` +
        `style="margin-top:12px"><b>Deite até ` +
        `${hhmm(minutos(acorda) - min * 60 - 15)}.</b> A conta já deixa 15 ` +
        `minutos para pegar no sono.</p>
<p style="margin-top:8px">Como você ` +
        `costuma dormir às ${hhmm(dorme)}, tome o último café até perto das ` +
        `${hhmm(dorme - 528)}. Pré-treino com cafeína, só até perto das ` +
        `${hhmm(dorme - 792)}.</p>`,
    );
    const ac = aba.querySelector('#snAc');
    ac.onchange = () => {
      if (ac.value) {
        acordar = ac.value;
        pintar(ctx);
      }
    };
  }

  function montar(aba) {
    aba.innerHTML =
      `<div class="field"><div class="wrap"><h1>Sono</h1><p ` +
      `style="margin-top:12px;font-size:17px">Descansar também faz parte ` +
      `do treino.</p></div></div>
<div class="wrap" style="max-width:720px;` +
      `padding-bottom:30px"><section class="b" id="snHoje"></section>` +
      `<section class="b" id="snSemana"></section><section class="b" ` +
      `id="snHora"></section>` +
      `<section class="b"><h2>Música para dormir</h2>` +
      `<p style="margin:6px 0 12px">Música calma, sem bateria, que vai baixando até parar.</p>` +
      `<div id="snSom" style="display:grid;gap:12px;max-width:360px"></div></section>
<section class="b"><h2>Para dormir ` +
      `melhor</h2><ul style="margin-top:10px"><li>Acorde no mesmo horário ` +
      `todos os dias, inclusive no fim de semana.</li><li>Quarto escuro, ` +
      `silencioso e fresco.</li><li>Deixe o celular de lado perto da hora ` +
      `de dormir.</li><li>Evite refeição pesada e bebida alcoólica à ` +
      `noite.</li><li>Se não pegar no sono, levante, faça algo calmo com ` +
      `pouca luz e volte quando der sono.</li></ul></section>
<section ` +
      `class="b"><div class="note"><h3>Procure um médico se</h3><ul><li>` +
      `Você dorme mal 3 noites por semana ou mais, há 3 meses ou mais.</li>` +
      `<li>Ronca alto e alguém já notou pausas na sua respiração, ou você ` +
      `acorda engasgado.</li><li>Sente muito sono durante o dia, ou já ` +
      `cochilou dirigindo.</li></ul><p>Isso vale ainda mais para quem tem ` +
      `pressão alta, diabetes ou excesso de peso. Não tome remédio para ` +
      `dormir por conta própria. A insônia que dura meses tem tratamento, ` +
      `e só mudar hábitos costuma não bastar.</p></div></section>
<section ` +
      `class="small dim"><p>Orientação geral, sem diagnóstico. Fontes:</p>` +
      `<ul>${FONTES.map(
        ([n, d]) =>
          `<li><a href="https://doi.org/${d}" target="_blank" rel="noopener">` + `${n}</a></li>`,
      ).join('')}</ul>` +
      `</section></div>`;
    window.Extra?.dormir(aba.querySelector('#snSom'));
  }

  globalThis.Sono = { pintar, leve, ruim };
})();
