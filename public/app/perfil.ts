/* ---------- Perfil ---------- */
const chips = (name: string, type: string, opts: (string | number)[][]) =>
    `<div class="chips">${opts
      .map(
        ([v, t]) =>
          `<label><input type="${type}" name="${name}" id="${name}-${v}" ` +
          `value="${v}"><span>${t}</span></label>`,
      )
      .join('')}</div>`,
  fs = (l: string, h: string) => `<fieldset><legend>${l}</legend>${h}</fieldset>`;
const sec = (t: string, h: string, o?: number) =>
    `<details${o ? ' open' : ''}><summary>${t}</summary><div class="sec">${h}</div></details>`,
  tx = (id: string, l: string, ph = '') =>
    `<label>${l}<input id="${id}" name="${id}" placeholder="${ph}" autocomplete="off"></label>`,
  num = (id: string, l: string, m = 'numeric') =>
    `<label>${l}<input id="${id}" name="${id}" inputmode="${m}" autocomplete="off"></label>`,
  DIAS = [1, 2, 3, 4, 5, 6, 0].map(d => [d, DS[d]]);
$('f').innerHTML =
  sec(
    'Objetivo e corpo',
    (window.Nomes?.CAMPO || '') +
      fs(
        'Qual é seu objetivo?',
        chips('obj', 'radio', [
          ['emagrecer', 'Emagrecer'],
          ['saude', 'Ter mais saúde'],
          ['musculo', 'Ganhar músculo'],
          ['naosei', 'Não sei, sugira para mim'],
        ]),
      ) +
      (window.Foco?.html(chips, fs) || '') +
      (`<div class="two">` +
        (num('idade', 'Idade') +
          num('peso', 'Peso (kg)', 'decimal') +
          num('altura', 'Altura (cm)')) +
        `</div>`) +
      num('cintura', 'Cintura (cm), se quiser', 'decimal') +
      ('<details class="ajuda"><summary>Como medir a cintura</summary><p>Em pé, passe a fita na ' +
        'horizontal em volta da barriga, sem roupa, logo acima do osso do quadril. Anote ' +
        'ao soltar o ar normalmente, sem apertar a fita.</p></details>') +
      num('magra', 'Massa magra (%) da bioimpedância, se souber', 'decimal') +
      '<details class="ajuda"><summary>Medidas dos músculos (opcional)</summary><p>Em cm, no ' +
      'ponto mais grosso, sem apertar a fita. Só a panturrilha muda o treino: braço e coxa não ' +
      'têm referência confiável.</p></details>' +
      num('panturrilha', 'Panturrilha (cm)', 'decimal') +
      num('braco', 'Braço (cm)', 'decimal') +
      num('coxa', 'Coxa (cm)', 'decimal') +
      fs(
        'Sexo (define as calorias e o boneco dos exercícios)',
        chips('sexo', 'radio', [
          ['f', 'Feminino'],
          ['m', 'Masculino'],
        ]),
      ),
    1,
  ) +
  sec(
    'Treino e rotina',
    fs(
      'Quanto você se exercita hoje?',
      chips('nivel', 'radio', [
        ['ini', 'Pouco ou nada'],
        ['int', 'Às vezes'],
        ['adv', 'Quase todo dia'],
      ]),
    ) +
      fs(
        'Fora do treino, como é o seu dia? (opcional)',
        chips('trab', 'radio', [
          ['sentado', 'Mais sentado'],
          ['pe', 'Em pé ou andando'],
          ['pesado', 'Trabalho pesado'],
        ]),
      ) +
      fs(
        'E antes?',
        chips('hist', 'radio', [
          ['nunca', 'Sempre fui sedentário'],
          ['6m', 'Parei há mais de 6 meses'],
          ['pouco', 'Parei há pouco tempo'],
          ['ativo', 'Sempre treinei'],
        ]),
      ) +
      fs(
        'Onde você treina?',
        chips('local', 'radio', [
          ['casa', 'Em casa'],
          ['academia', 'Na academia'],
          ['ambos', 'Alterno os dois'],
        ]),
      ) +
      (`<div id="eqcBox">` +
        fs('O que você tem em casa? Sem nada também dá.', chips('eqcasa', 'checkbox', EQCASA)) +
        `</div>` +
        (`<div id="eqaBox">` +
          fs(
            'O que sua academia tem? Desmarque o que faltar.',
            chips('eqacad', 'checkbox', EQACAD),
          ) +
          `</div>`)) +
      (`<div id="acBox" hidden>` +
        fs('Quais dias são de academia?', chips('acad', 'checkbox', DIAS)) +
        `</div>`) +
      fs('Dias para o treino de força (2 a 5)', chips('dias', 'checkbox', DIAS)) +
      `<label>Melhor horário<input type="time" id="hora" name="hora"></label>` +
      fs(
        'Horários do seu dia',
        `<div class="two">${[
          ['hcafe', 'Café da manhã'],
          ['halm', 'Almoço'],
          ['hlan', 'Lanche'],
          ['hjan', 'Jantar'],
          ['hdorme', 'Dormir'],
          ['hacorda', 'Acordar'],
        ]
          .map(([i, l]) => `<label>${l}<input type="time" id="${i}" name="${i}"></label>`)
          .join('')}</div>`,
      ) +
      fs(
        'Alguma parte do corpo incomoda?',
        chips('lim', 'checkbox', [
          ['joelho', 'Joelho'],
          ['coluna', 'Coluna'],
          ['ombro', 'Ombro'],
        ]),
      ) +
      tx('lesao', 'Lesões ou cirurgias', 'Ex.: cirurgia no joelho em 2022') +
      num('sono', 'Horas de sono por noite', 'decimal'),
  ) +
  sec(
    'Saúde e remédios',
    `<p>Conte o que se aplica. O app adapta treino e alimentação, mas ` +
      `não diagnostica nem ajusta remédios.</p>` +
      fs(
        'Você tem alguma destas condições?',
        chips('doe', 'checkbox', [
          ['predm', 'Pré-diabetes'],
          ['dm2', 'Diabetes tipo 2'],
          ['dm1', 'Diabetes tipo 1'],
          ['has', 'Pressão alta'],
          ['dislip', 'Colesterol ou triglicérides altos'],
          ['cardio', 'Doença do coração ou AVC'],
          ['renal', 'Doença renal'],
          ['gest', 'Gravidez ou amamentação'],
          ['ta', 'Transtorno alimentar'],
          ['outra', 'Outra que exige acompanhamento'],
        ]),
      ) +
      tx('outra', 'Qual outra condição?') +
      fs(
        'Quais remédios você usa?',
        chips('rem', 'checkbox', [
          ['glp1', 'Semaglutida, liraglutida ou tirzepatida'],
          ['insulina', 'Insulina'],
          ['sulf', 'Gliclazida, glibenclamida ou glimepirida'],
          ['metf', 'Metformina'],
          ['sglt2', 'Dapagliflozina ou empagliflozina'],
          ['antih', 'Losartana, enalapril ou anlodipino'],
          ['betab', 'Propranolol, atenolol, metoprolol ou carvedilol'],
          ['diur', 'Diurético'],
          ['estatina', 'Estatina'],
        ]),
      ) +
      `<div id="giBox" hidden>${fs(
        'Sente algum destes efeitos?',
        chips('gi', 'checkbox', [
          ['enjoo', 'Enjoo'],
          ['preso', 'Intestino preso'],
          ['solto', 'Diarreia'],
        ]),
      )}</div>` +
      tx('outrem', 'Outros remédios', 'Ex.: levotiroxina') +
      chips('semrem', 'checkbox', [['1', 'Não uso nenhum remédio']]) +
      `<div id="libBox" hidden>${fs(
        'Seu médico já liberou exercícios?',
        chips('lib', 'radio', [
          ['sim', 'Sim'],
          ['nao', 'Ainda não'],
        ]),
      )}</div>`,
  ) +
  sec(
    'Comida',
    fs(
      'Tem alergia alimentar?',
      chips('temAlergia', 'radio', [
        ['nao', 'Não'],
        ['sim', 'Sim'],
      ]),
    ) +
      (`<div id="alBox" hidden>` +
        `<details class="ajuda" open><summary>Minhas alergias</summary>` +
        fs(
          'Nada disso será sugerido, nem dentro de um prato.',
          chips('alergias', 'checkbox', window.Alergia?.OPCOES ?? []),
        ) +
        tx('alergiaOutra', 'Outra alergia', 'Ex.: kiwi, corante') +
        `</details></div>`) +
      fs(
        'Quais refeições você faz?',
        chips('refeicoes', 'checkbox', [
          ['0', 'Café da manhã'],
          ['1', 'Almoço'],
          ['2', 'Lanche'],
          ['3', 'Jantar'],
        ]),
      ) +
      fs(
        'Toque uma vez no que gosta, duas vezes no que não come',
        '<div class="row flist" id="fpref"></div>',
      ) +
      tx('evitar', 'Outros alimentos que não come', 'Ex.: berinjela, camarão') +
      fs(
        'Quanto quer gastar com comida?',
        chips('gasto', 'radio', [
          ['eco', 'O mínimo possível'],
          ['medio', 'Preço médio'],
          ['livre', 'Sem limite'],
        ]),
      ) +
      fs(
        'Sua região (pratos típicos e preços)',
        chips('regiao', 'radio', [
          ['', 'Sem região'],
          ...Object.entries(window.REGIOES?.nomes || {}),
        ]),
      ) +
      num('orc', 'Orçamento de comida por semana em R$ (opcional)', 'decimal') +
      `<div id="suplBox" hidden>${fs(
        'Suplementos (opcional)',
        chips('supl', 'checkbox', [
          ['whey', 'Whey'],
          ['creatina', 'Creatina'],
        ]),
      )}<p class="small dim" id="suplDica" hidden>Pelo seu treino, a creatina pode ajudar.</p>` +
      `<div id="suplInfoP"></div></div>` +
      fs(
        'Que tipo de comida prefere?',
        chips('estilo', 'radio', [
          ['comum', 'Comida do dia a dia'],
          ['novo', 'Aceito novidades'],
        ]),
      ) +
      fs(
        'Alimentação',
        chips('dieta', 'checkbox', [
          ['v', 'Vegetariana'],
          ['e', 'Vegana'],
          ['g', 'Sem glúten'],
          ['l', 'Sem lactose'],
        ]),
      ) +
      fs(
        'Mostrar calorias e metas?',
        chips('nums', 'radio', [
          ['sim', 'Mostrar'],
          ['nao', 'Esconder os números'],
        ]),
      ) +
      fs(
        'Quem define suas metas de alimentação?',
        chips('meta', 'radio', [
          ['app', 'O app sugere'],
          ['eu', 'Eu defino'],
        ]),
      ) +
      (`<div class="two" id="mBox" hidden>` +
        (`` +
          (num('mkcal', 'Calorias por dia') +
            num('mprot', 'Proteína por dia (g)') +
            num('magua', 'Copos de água por dia')) +
          `</div>`)),
  ) +
  (`<div class="chips" id="nadaBox" hidden><label><input ` +
    `type="checkbox" name="nada" id="nada-1" value="1"><span>Nada disso ` +
    `de saúde se aplica a mim</span></label></div><div id="okBox" ` +
    `style="margin-top:20px" hidden><label style="display:flex;gap:12px;` +
    `align-items:flex-start;font-weight:500"><input type="checkbox" ` +
    `name="ok" id="ok-1" value="1" style="width:24px;height:24px;` +
    `flex:none"><span id="okT"></span></label></div><p class="tip" ` +
    `id="fErr" role="alert" hidden></p><div class="row"><button ` +
    `class="btn" type="submit">Salvar meu plano</button></div>`);
let fp: Record<string, number> = {};
const drawFp = () => {
  $('fpref').innerHTML = Object.entries(FOOD)
    .filter(([k]) => !['azeite', 'whey', 'ovof', 'cerveja', ...(window.EXTRAS ?? [])].includes(k))
    .map(
      ([k, f]) =>
        `<button type="button" class="fchip" data-k="${k}" data-v="` +
        `${fp[k] || 0}" aria-label="${f[0]}: ` +
        `${fp[k] > 0 ? 'gosto' : fp[k] < 0 ? 'não como' : 'sem preferência'}">` +
        `${f[0]}</button>`,
    )
    .join('');
};
$('fpref').onclick = e => {
  const k = e.target!.closest('button')?.dataset.k;
  if (!k) return;
  fp[k] = fp[k] > 0 ? -1 : fp[k] < 0 ? 0 : 1;
  if (!fp[k]) delete fp[k];
  dirty = true;
  drawFp();
  $('fpref').querySelector(`[data-k="${k}"]`)!.focus();
};
const F = $('f') as HTMLFormElement,
  MULTI = [
    'dias',
    'lim',
    'dieta',
    'acad',
    'eqcasa',
    'eqacad',
    'doe',
    'rem',
    'gi',
    'ok',
    'semrem',
    'refeicoes',
    'alergias',
    'supl',
  ];
function readF() {
  const d = new FormData(F),
    o: Record<string, any> = {};
  for (const k in DEF) o[k] = MULTI.includes(k) ? d.getAll(k) : ((d.get(k) ?? '') as string).trim();
  o.dias = o.dias.map(Number);
  o.food = { ...fp };
  o.zera = { ...base().zera };
  o.plano = base().plano;
  /* a data do prazo só muda quando o prazo muda */
  o.prazoIni = !o.prazo ? '' : (o.prazo == base().prazo && base().prazoIni) || today();
  o.manual = base().manual;
  o.planoSono = base().planoSono;
  o.ajuste = base().ajuste;
  o.compromissos = base().compromissos;
  o.refrotina = base().refrotina;
  o.fora = base().fora;
  o.gosta = base().gosta;
  o.depois = base().depois;
  o.suplVisto = String(o.supl) == String(base().supl) ? base().suplVisto : today();
  if (base().prioridade) o.prioridade = base().prioridade;
  o.troca = o.nivel == base().nivel ? { ...base().troca } : {};
  for (const k of [
    'idade',
    'peso',
    'altura',
    'cintura',
    'magra',
    'orc',
    'mkcal',
    'mprot',
    'magua',
    'braco',
    'coxa',
    'panturrilha',
  ])
    o[k] = o[k].replace(',', '.');
  return o;
}
function fillF(p: Perfil) {
  fp = { ...p.food };
  drawFp();
  /* já marcadas, ficam recolhidas */
  F.querySelector<HTMLDetailsElement>('#alBox details')!.open = !(
    p.alergias?.length || p.alergiaOutra
  );
  for (const el of F.elements)
    if (el.name && el.name != 'nada') {
      const v = p[el.name];
      if (el.type == 'radio') el.checked = v == el.value;
      else if (el.type == 'checkbox') el.checked = v.map(String).includes(el.value);
      else el.value = v;
    }
  vis(p);
}
function vis(q: Perfil) {
  const p = { ...q, doe: doencas(q) },
    c = care(p);
  $('nadaBox').hidden = !prof?.pendente;
  $('alBox').hidden = p.temAlergia != 'sim';
  window.Suplementos?.perfil({ ...p, care: c, pend: !p.idade || !!q.pendente });
  const dica = $('focoDica');
  if (dica) dica.textContent = window.Foco.dica({ ...p, pend: !p.idade, care: c });
  $('doe-gest').closest('label')!.hidden = p.sexo == 'm';
  $('mBox').hidden = p.meta != 'eu' || ((+p.idade && +p.idade < 18) as boolean);
  $('acBox').hidden = p.local != 'ambos';
  $('eqcBox').hidden = p.local == 'academia';
  $('eqaBox').hidden = p.local == 'casa';
  $('giBox').hidden = !p.rem.includes('glp1');
  $('libBox').hidden = !p.doe.length;
  $('okBox').hidden = !sens(p);
  $('okT').textContent =
    'Concordo em guardar meus dados de saúde ' +
    (col
      ? 'na minha conta do Claude, em área privada.'
      : 'neste aparelho. Quem usa este aparelho desbloqueado pode vê-los.') +
    ' Posso apagar quando quiser.';
}
const sens = (p: Perfil) =>
  p.doe.length ||
  p.rem.length ||
  p.outra ||
  p.outrem ||
  p.lesao ||
  p.lim.length ||
  p.temAlergia == 'sim';
F.oninput = () => {
  dirty = true;
  vis(readF() as Perfil);
};
/* "Não uso nenhum remédio" e um remédio marcado ou escrito não ficam juntos */
function semRemedio(t: HTMLInputElement) {
  const nao = F.querySelector<HTMLInputElement>('[name="semrem"]')!,
    outro = F.querySelector<HTMLInputElement>('[name="outrem"]')!;
  if (t == nao && nao.checked) {
    for (const r of F.querySelectorAll<HTMLInputElement>('[name="rem"]')) r.checked = false;
    outro.value = '';
  } else if ((t.name == 'rem' && t.checked) || (t == outro && outro.value.trim()))
    nao.checked = false;
  else return;
  vis(readF() as Perfil);
}
F.onchange = (e: Event) => {
  /* a liberação médica antiga não vale para uma condição nova */
  const t = e.target!;
  if (t.name == 'doe' && t.checked && ['cardio', 'dm1', 'renal', 'gest'].includes(t.value))
    for (const r of F.querySelectorAll('[name="lib"]')) r.checked = false;
  semRemedio(t as HTMLInputElement);
  if (t.name != 'sexo') return;
  if (prof && loaded) {
    const np = { ...prof, sexo: e.target!.value },
      m = np.sexo == 'm' ? 1500 : 1200;
    let sobe = np.meta == 'eu' && +np.mkcal < m;
    if (sobe) {
      np.mkcal = String(m);
      $('mkcal').value = np.mkcal;
    }
    save('perfil', np);
    toast(
      sobe
        ? `Boneco atualizado. Sua meta subiu para ${m} kcal, o mínimo seguro.`
        : 'Boneco e calorias atualizados.',
    );
  } else render();
};
const chaveAlergia = (p: Partial<Perfil> | null) =>
  JSON.stringify([p?.temAlergia == 'sim' && p.alergias, p?.alergiaOutra || '']);
F.onsubmit = e => {
  e.preventDefault();
  const o = readF() as Perfil,
    no = (m: string, id: string | string | number) => {
      $('fErr').textContent = m;
      $('fErr').hidden = false;
      som('erro');
      if (id) {
        for (let d = $(id as string).closest('details'); d; d = d.parentElement!.closest('details'))
          d.open = true;
        window.PerfilPassos?.mostrar($(id as string));
        $(id as string).focus();
      }
    };
  if (+o.altura > 0 && +o.altura < 3) o.altura = String(Math.round(o.altura * 100));
  if (o.dias.length < 2 || o.dias.length > 5)
    return no('Escolha de 2 a 5 dias para o treino de força.', 'dias-1');
  if (!o.hora) return no('Escolha um horário para treinar.', 'hora');
  for (const [k, a, b, n] of [
    ['idade', 12, 110, 'idade'],
    ['peso', 25, 350, 'peso em quilos'],
    ['altura', 100, 230, 'altura em centímetros'],
  ] as [string, number, number, string][])
    if (!(+o[k] >= a && +o[k] <= b))
      return no(
        `Confira sua ${n}: use um valor entre ${a} e ${b}.`.replace('sua peso', 'seu peso'),
        k,
      );
  if (o.cintura && !(+o.cintura >= 40 && +o.cintura <= 200))
    return no(
      'Use a cintura em centímetros, de 40 a 200. Se não quiser, deixe em branco.',
      'cintura',
    );
  const medida = window.Musculos?.erro(o);
  if (medida) return no(...(medida as [string, string]));
  if (o.magra && !(+o.magra >= 40 && +o.magra <= 97))
    return no('Use a massa magra em %, de 40 a 97. Se não souber, deixe em branco.', 'magra');
  if (o.sono && !(+o.sono.replace(',', '.') >= 0 && +o.sono.replace(',', '.') <= 24))
    return no('Use as horas de sono, de 0 a 24, ou deixe em branco.', 'sono');
  if (o.orc && !(+o.orc >= 0)) return no('Use um orçamento em reais, sem sinal de menos.', 'orc');
  if (o.meta == 'eu') {
    const m = o.sexo == 'm' ? 1500 : 1200;
    if (!(+o.mkcal >= m && +o.mkcal <= 6000))
      return no(
        `Use uma meta de calorias entre ${m} e 6000. Menos que ${m} só com ` +
          `acompanhamento profissional.`,
        'mkcal',
      );
    if (!(+o.mprot >= 20 && +o.mprot <= 350))
      return no('Use uma meta de proteína entre 20 e 350 gramas.', 'mprot');
    if (o.magua && !(+o.magua >= 1 && +o.magua <= 16 && +o.magua % 1 == 0))
      return no('Use de 1 a 16 copos de água.', 'magua');
  }
  if (o.temAlergia == 'sim' && !window.Alergia?.tem(o))
    return no('Marque a sua alergia ou escolha Não.', 'alergias-leite');
  if (o.temAlergia != 'sim') Object.assign(o, { alergias: [], alergiaOutra: '' });
  if (sens({ ...o, doe: doencas(o) }) && !o.ok.length)
    return no('Para usar os dados de saúde, marque a autorização acima.', 'ok-1');
  if (!ready()) return;
  $('fErr').hidden = true;
  dirty = false;
  /* Quem pulou a parte de saúde só sai do modo leve quando responde: marcando algo ou "nada disso" */
  o.pendente =
    prof?.pendente && !sens({ ...o, doe: doencas(o), temAlergia: '' }) && !$('nada-1').checked
      ? '1'
      : '';
  const primeira = !o.pendente && (!prof || !!prof.pendente);
  const mudouAlergia = chaveAlergia(prof) != chaveAlergia(o);
  save('perfil', o);
  /* a lista de compras antiga pode ter o que agora é proibido */
  if (mudouAlergia && window.Compra?.ler()) Compra.refazer();
  if (mudouAlergia) redesenharSemana();
  if (!o.pendente) Guardado.gravar('passo-prato-conferido', today());
  fillF(o);
  location.hash = 'exercicio';
  toast(
    o.pendente
      ? 'Salvo. Para liberar o plano completo, responda sobre sua saúde.'
      : 'Plano salvo e ajustado para você.',
  );
  if (primeira) window.Intro?.resultado(o as unknown as RespostasBv);
};

/* ---------- Medidas, resumo e exclusão ---------- */
const MK: Record<string, string[]> = {
    peso: ['Peso', 'kg'],
    pa: ['Pressão', 'mmHg'],
    gli: ['Glicemia', 'mg/dL'],
    cintura: ['Cintura', 'cm'],
  },
  meds = () =>
    Object.entries(docs)
      .filter(([, v]) => v.type == 'med')
      .sort((a, b) => b[1].at! - a[1].at!),
  mv = (v: Registro) =>
    (v.b ? v.a + ' por ' + v.b : String(v.a).replace('.', ',')) + ' ' + MK[v.k][1],
  /* o ano só aparece quando não é o atual */
  br = (d: string) => {
    const [a, m, dia] = d.split('-');
    return a == today().slice(0, 4) ? `${dia}/${m}` : `${dia}/${m}/${a}`;
  };
/* Pressão e glicemia só aparecem para quem o perfil indica ou já tem registro. */
const PEDE_MEDIDA: Record<string, { doe: string[]; rem: string[] }> = {
  pa: { doe: ['has', 'cardio', 'renal', 'gest', 'dm1', 'dm2'], rem: ['antih', 'betab', 'diur'] },
  gli: { doe: ['predm', 'dm1', 'dm2'], rem: ['insulina', 'sulf', 'metf', 'sglt2'] },
};
function pedeMedida(k: string) {
  const r = PEDE_MEDIDA[k];
  if (!r) return true;
  const { d, m } = pf().care;
  return r.doe.some(x => d[x]) || r.rem.some(x => m[x]) || meds().some(([, v]) => v.k == k);
}
/* Refaz a lista só quando muda (esconder <option> não funciona no iPhone). */
function opcoesMedida() {
  const chaves = Object.keys(MK).filter(pedeMedida),
    atual = $('mk').value;
  if ([...$('mk').options].map(o => o.value).join() == chaves.join()) return;
  $('mk').innerHTML = chaves
    .map(k => `<option value="${k}">${MK[k][0]} (${MK[k][1]})</option>`)
    .join('');
  $('mk').value = chaves.includes(atual) ? atual : 'peso';
  $('mk').onchange?.();
}
function renderMed() {
  opcoesMedida();
  const nd = doadas().length;
  $('doaBox').hidden = !nd;
  $('doaT').textContent = `Você doou ${nd} ${nd == 1 ? 'foto' : 'fotos'} para treinar a IA do app.`;
  $('mList').innerHTML = meds()
    .slice(0, 12)
    .map(
      ([id, v]) =>
        `<div class="item"><div><b>${MK[v.k]?.[0]}</b> <span class="dim">` +
        `${br(v.date!)}</span><br>${esc(mv(v))}</div><button class="x" ` +
        `data-md="${esc(id)}" aria-label="Remover medida">×</button></div>`,
    )
    .join('');
  $('privT').textContent =
    status == 'local'
      ? 'Tudo fica só neste aparelho, sem senha. Se limpar o navegador ou ' +
        'trocar de celular, os dados se perdem: salve um backup antes.'
      : 'Tudo fica na sua conta do Claude, em uma área que só você acessa.';
}
$('doaX').onclick = async () => {
  $('doaX').disabled = true;
  try {
    await undonate();
    toast('Suas fotos doadas foram apagadas.');
  } catch {
    toast('Não consegui apagar todas as fotos. Confira a conexão e tente de novo.');
  }
  $('doaX').disabled = false;
  renderMed();
};
$('mk').onchange = () => {
  const b = $('mk').value == 'pa';
  $('mbL').hidden = !b;
  $('maT').textContent = b ? 'Máxima' : 'Valor';
};
$('mAdd').onclick = () => {
  if (!ready()) return;
  const k = $('mk').value,
    a = +$('ma').value.replace(',', '.'),
    b = +$('mb').value,
    R1 = (
      { peso: [25, 350], pa: [60, 280], gli: [20, 700], cintura: [40, 200] } as Record<
        string,
        number[]
      >
    )[k];
  if (!(a >= R1[0] && a <= R1[1]) || (k == 'pa' && !(b >= 30 && b <= 180 && b < a))) {
    $('mMsg').textContent =
      k == 'pa'
        ? 'Digite a máxima e a mínima, por exemplo 130 e 80.'
        : `Use um valor entre ${R1[0]} e ${R1[1]}.`;
    return;
  }
  logMed(k, a, k == 'pa' ? b : 0, NO_PERFIL.includes(k) ? prof?.[k] : undefined);
  if (k == 'cintura' && prof) {
    save('perfil', { ...prof, cintura: String(a) });
    if (dirty && $('cintura')) $('cintura').value = a;
  }
  if (k == 'peso' && prof) {
    save('perfil', { ...prof, peso: String(a) });
    if (dirty) $('peso').value = a;
  }
  $('ma').value = $('mb').value = '';
  $('mMsg').textContent =
    k == 'pa' && (a >= 180 || b >= 120)
      ? judge(a, b, 0)
      : k == 'gli' && a < 70
        ? 'Glicemia baixa. Tome 15 g de açúcar rápido e meça de novo em 15 ' +
          'minutos. Se não subir ou houver confusão, ligue 192.'
        : k == 'gli' && a > 270
          ? 'Glicemia alta. Siga a orientação do seu médico. Com vômitos, ' +
            'sonolência ou falta de ar, procure atendimento agora.'
          : 'Medida anotada.';
};
/* Peso e cintura também ficam no Perfil. Apagar a última medida (um erro de digitação, por
   exemplo) devolve o valor de antes; senão a meta de calorias seguiria com o valor errado. */
const NO_PERFIL = ['peso', 'cintura'];
function porNoPerfil(k: string, valor: string) {
  save('perfil', { ...prof, [k]: valor });
  if (dirty && $(k)) $(k).value = valor;
}
function valorAnterior(v: Registro) {
  if (!prof || !NO_PERFIL.includes(v.k) || String(prof[v.k]) != String(v.a)) return undefined;
  const outra = meds().find(([, x]) => x.k == v.k)?.[1];
  if (outra && outra.at! > v.at!) return undefined;
  return v.antes ?? (outra && String(outra.a));
}
$('mList').onclick = e => {
  const id = e.target!.closest('[data-md]')?.dataset.md;
  if (!id || !ready()) return;
  const v = docs[id];
  save(id, null);
  const antes = valorAnterior(v);
  if (antes !== undefined) porNoPerfil(v.k, antes);
  toast('Medida removida.', 'Desfazer', () => {
    save(id, v);
    if (antes !== undefined) porNoPerfil(v.k, String(v.a));
  });
};
function report() {
  const p = base(),
    lb = (n: string, v: string[]) =>
      v
        .map(x => $(n + '-' + x)?.nextElementSibling!.textContent)
        .filter(Boolean)
        .join(', ') || 'não informado',
    tr = Object.values(docs).filter(v => v.type == 'treino').length;
  return [
    'Resumo do app Passo e Prato, ' + br(today()),
    `Idade: ${p.idade || '?'}; peso: ${p.peso || '?'} kg; altura: ${p.altura || '?'} cm`,
    'Condições: ' + lb('doe', p.doe) + (p.outra ? '; ' + p.outra : ''),
    'Remédios: ' + lb('rem', p.rem) + (p.outrem ? '; ' + p.outrem : ''),
    'Lesões ou cirurgias: ' + (p.lesao || 'não informado'),
    'Alergias: ' +
      ((p.temAlergia == 'sim' && window.Alergia?.nomes(p).join(', ')) || 'não informado'),
    'Atividade atual: ' + lb('nivel', [p.nivel]) + '; antes: ' + lb('hist', [p.hist]),
    'Treinos anotados: ' + tr,
    'Medidas recentes:',
    ...meds()
      .slice(0, 20)
      .map(([, v]) => `${br(v.date!)} ${MK[v.k][0]}: ${mv(v)}`),
  ].join('\n');
}
$('copyR').onclick = async () => {
  const t = report();
  try {
    await navigator.clipboard.writeText(t);
    toast('Resumo copiado. Cole na mensagem para seu médico.');
  } catch {
    $('rep').hidden = false;
    $('rep').value = t;
    $('rep').select();
    toast('Selecione e copie o texto do resumo.');
  }
};
let wt0: ReturnType<typeof setTimeout> | undefined;
$('wipe').onclick = () => {
  const b = $('wipe');
  if (!b.dataset.go) {
    b.dataset.go = 1;
    b.textContent = 'Toque de novo para apagar tudo';
    wt0 = setTimeout(() => {
      delete b.dataset.go;
      b.textContent = 'Apagar todos os meus dados';
    }, 5000);
    return;
  }
  clearTimeout(wt0);
  delete b.dataset.go;
  b.textContent = 'Apagar todos os meus dados';
  if (!ready()) return;
  if (doadas().length)
    undonate().then(renderMed, () =>
      toast(
        'Seus dados foram apagados, mas não as fotos doadas. Confira a ' +
          'conexão e toque em Apagar minhas fotos doadas.',
      ),
    );
  dirty = false;
  // Preferências que contam algo da pessoa (horários, músicas, conquistas) saem também.
  // Ficam os códigos das fotos doadas (servem para apagá-las) e os avisos já vistos.
  const ficam = ['v1', 'fotos', 'instalar', 'bv'].map(k => 'passo-prato-' + k);
  for (const k of Guardado.chaves())
    if (k.startsWith('passo-') && !ficam.includes(k)) Guardado.apagar(k);
  for (const id of Object.keys(docs)) save(id, null);
  save('perfil', null);
  $('rep').value = '';
  $('rep').hidden = true;
  toast('Seus dados foram apagados.');
};
