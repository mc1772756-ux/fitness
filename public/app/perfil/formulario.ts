// Lê, preenche e mostra os campos do Perfil.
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
  /* o que só a entrada pergunta não está no formulário */
  for (const k of ['perfilEntrada', 'perfilEm', 'tempo', 'proximo', 'dificil', 'cuidar', 'mov'])
    o[k] = base()[k];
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
