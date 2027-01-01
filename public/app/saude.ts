/* ---------- Regras de saúde. Não ajustam remédio; só adaptam treino, metas e avisos ---------- */
function care(p: Perfil) {
  const d: Record<string, number | undefined> = {},
    m: Record<string, number | undefined> = {};
  p.doe.forEach(x => (d[x] = 1));
  p.rem.forEach(x => (m[x] = 1));
  const dm = d.dm1 || d.dm2 || d.predm,
    hipo = d.dm1 || m.insulina || m.sulf,
    T: string[] = [],
    F: string[] = [],
    sT = new Set<string>(),
    sF = new Set<string>(),
    t = (x: string, k?: string) => {
      T.push(x);
      k && sT.add(k);
    },
    f = (x: string, k?: string) => {
      F.push(x);
      k && sF.add(k);
    };
  const corpoTxt = window.Corpo?.texto(p);
  if (corpoTxt) t(corpoTxt);
  const musculoTxt = window.Musculos?.texto(p);
  if (musculoTxt) t(musculoTxt);
  if (pend(p))
    t(
      'Ainda não sabemos da sua saúde, então sugerimos só o mais leve. Se ' +
        'você tem alguma doença, toma remédio ou está grávida, fale com um ' +
        'médico antes. <a href="#perfil">Responder agora</a>',
    );
  if (hipo) {
    sT.add('dm1');
    t(
      'Meça a glicemia de 15 a 30 minutos antes do treino e tenha açúcar ' +
        'de ação rápida por perto. A glicemia pode cair até 48 horas depois, ' +
        'principalmente entre 6 e 15 horas.',
      'ex',
    );
    f(
      'Não pule refeições nem corte carboidratos por conta própria: com ' +
        'insulina ou sulfonilureia, isso pode causar hipoglicemia.',
      'dm',
    );
  }
  if (d.dm1 || d.dm2) {
    t(
      'Faça força 2 ou 3 vezes por semana, em dias alternados, e ' +
        'levante-se a cada 30 minutos sentado.',
      'ex',
    );
    t('Use tênis confortável e confira os pés depois de caminhar.', 'ex');
    t(
      'Se você tem problema na retina pelo diabetes, fale com o ' +
        'oftalmologista antes de fazer esforço intenso.',
      'ex',
    );
    if (p.hist == 'nunca' || p.hist == '6m')
      t('Como você está parado, confirme com seu médico antes de aumentar a intensidade.', 'ex');
  }
  if (dm)
    f(
      'Junte carboidrato com feijão, verduras e proteína. Troque suco e ' +
        'refrigerante por água e fruta inteira.',
      'dm',
    );
  if (d.has) {
    t(
      'Solte o ar no esforço, sem prender a respiração, e descanse pelo ' +
        'menos 90 segundos entre as séries.',
      'forca',
    );
    f(
      'Fique abaixo de 2 g de sódio por dia, o mesmo que 5 g de sal. ' +
        'Reduza embutidos, temperos prontos e macarrão instantâneo.',
      'has',
    );
    if (!d.renal) f('Coma mais frutas, verduras e feijão, no padrão da dieta DASH.', 'has');
  }
  if (d.dislip) {
    t('Some pelo menos 150 minutos de caminhada por semana, subindo aos poucos.', 'dis');
    const bons = ['azeite', 'peixe', 'castanhas'].filter(x => !window.Alergia?.texto(p, x).length);
    const prefira = bons.join(', ').replace(/, (?=[^,]*$)/, ' e ');
    f(
      (prefira ? `Prefira ${prefira}. ` : '') +
        'A gordura saturada deve ficar abaixo de 7% das calorias, com pelo menos 25 g de fibras por dia.',
      'dis',
    );
  }
  if (m.glp1) {
    t(
      'Faça força pelo menos 3 vezes por semana para proteger os músculos durante a perda de peso.',
      'glp',
    );
    f(
      'Comece a refeição pela proteína e faça várias refeições pequenas ao ' +
        'longo do dia. Mesmo sem fome, tente chegar à meta.',
      'glp',
    );
    if (p.gi.includes('enjoo')) f('Com enjoo, evite porções grandes e frituras.', 'glp');
    /* rim, coração e outras condições: o app não manda beber mais por conta própria */
    const agua = d.cardio || d.renal || d.outra;
    if (p.gi.includes('preso'))
      f(
        agua
          ? 'Com intestino preso, aumente as fibras aos poucos e pergunte ao médico sobre a água.'
          : 'Com intestino preso, aumente água e fibras aos poucos.',
        'glp',
      );
    if (p.gi.includes('solto'))
      f(
        'Com diarreia, evite refeições grandes e gordurosas e ' +
          (agua ? 'pergunte ao médico quanto líquido repor.' : 'reponha líquidos.'),
        'glp',
      );
    f('Vômitos que não param ou dor forte na barriga precisam de atendimento no mesmo dia.');
  }
  if (m.betab) {
    t(
      'Seu remédio segura os batimentos. Guie-se pela fala: você deve ' +
        'conseguir conversar, mas não cantar.',
    );
    if (hipo)
      t(
        'O betabloqueador pode esconder a tremedeira e a palpitação da ' +
          'hipoglicemia. Confie na medida, não só nos sintomas.',
        'ex',
      );
  }
  if (m.diur || m.sglt2)
    t(
      'Seu remédio aumenta a perda de líquido. Evite treinar no calor forte e levante-se devagar.',
      'ex',
    );
  if (m.sglt2)
    f(
      'Não faça jejum nem dieta muito pobre em carboidrato sem falar com ' +
        'seu médico, por risco de cetoacidose.',
      'sglt',
    );
  if (m.estatina)
    t('Dor muscular forte sem explicação ou urina escura: procure seu médico.', 'estat');
  if (d.has || d.cardio) t('Não comece o treino com a pressão acima de 160 por 100.', 'has');
  if (d.cardio)
    t('Pare se tiver aperto no peito, falta de ar fora do normal ou palpitação.', 'sinais');
  if (d.gest)
    t(
      'Evite exercícios deitada de costas ou de barriga para baixo. Pare ' +
        'se tiver sangramento, contrações ou perda de líquido.',
      'gest',
    );
  const age = +p.idade,
    bmi = imc(p);
  if (age && age < 18) {
    t(
      'Antes dos 18 anos, treine com um adulto ou profissional por perto e ' +
        'aprenda a técnica antes de aumentar o peso.',
      'jovem',
    );
    t(
      'Some em média 60 minutos de movimento por dia, contando brincar, esporte e ' +
        'caminhada. Em 3 dias da semana ou mais, inclua esforço forte e exercícios de força.',
      'oms',
    );
  }
  if (age >= 65)
    t(
      'Inclua exercícios de equilíbrio 3 vezes por semana ou mais, com um apoio firme por perto.',
      'oms',
    );
  if (age >= 70 || bmi >= 40)
    t(
      'Começamos pelas versões mais fáceis. Suba aos poucos, quando se ' +
        'sentir firme, de preferência com orientação profissional.',
    );
  if (bmi && bmi < 18.5)
    f(
      'Seu peso está abaixo do recomendado para a altura. Procure um ' +
        'médico ou nutricionista e não faça dieta para emagrecer.',
    );
  if (d.renal)
    f('Proteína, potássio e líquidos precisam ser definidos pelo nefrologista ou nutricionista.');
  const noGoal = d.renal
    ? 'Com doença renal, siga as metas do seu médico ou nutricionista.'
    : d.gest
      ? 'Na gravidez e na amamentação, siga as metas do pré-natal.'
      : d.ta
        ? 'Mostramos só as refeições, sem números.'
        : d.outra
          ? 'Com sua condição de saúde, siga as metas do seu médico ou nutricionista.'
          : p.pendente
            ? 'Responda às perguntas de saúde para ver as metas.'
            : '';
  return {
    d,
    m,
    dm,
    hipo,
    T,
    F,
    srcT: [...sT],
    srcF: [...sF],
    noGoal,
    noWater: d.cardio || d.renal || d.outra || !!p.pendente,
    noDef: hipo,
    block: (d.cardio || d.dm1 || d.renal || d.gest || d.outra) && p.lib != 'sim',
    check: d.has || d.cardio || hipo || d.outra,
  };
}
const ON: Record<string, string> = {
  emagrecer: 'emagrecer',
  saude: 'ter mais saúde',
  musculo: 'ganhar músculo',
};
let lugar: string | null = null;
const onde = (d = sel): string => {
  const l = pf().local;
  if (window.Imprevistos?.emCasa(dateOf(+d))) return 'casa';
  return l == 'ambos'
    ? (d == sel && lugar) || (pf().acad.map(Number).includes(+d) ? 'academia' : 'casa')
    : l;
};
const KEY = 'passo-prato-v1',
  local = () => Guardado.gravarJson(KEY, { prof, docs });
const queue: Record<string, { val: Registro | Partial<Perfil> | null }> = {},
  busy: Record<string, number> = {};
/* conta as gravações: quem guarda uma conta pronta sabe que ela venceu */
let versaoDados = 0;
function save(id: string, val: Registro | Partial<Perfil> | null) {
  versaoDados++;
  const antes = id == 'perfil' ? prof : docs[id];
  if (id == 'perfil') prof = val as Perfil | null;
  else if (val) docs[id] = val as Registro;
  else delete docs[id];
  render();
  window.Notificacoes?.depois();
  if (!col) {
    if (local()) return;
    // sem espaço no aparelho: volta como estava, para a tela não mostrar o que não foi salvo
    versaoDados++;
    if (id == 'perfil') prof = antes as Perfil | null;
    else if (antes) docs[id] = antes as Registro;
    else delete docs[id];
    render();
    toast('Não consegui salvar. Libere espaço no celular ou saia da aba anônima.');
    return;
  }
  queue[id] = { val };
  flush(id);
}
async function flush(id: string) {
  if (busy[id]) return;
  busy[id] = 1;
  while (queue[id]) {
    const { val } = queue[id];
    delete queue[id];
    try {
      val ? await col.doc(id).set(val) : await col.doc(id).delete();
    } catch (e) {
      // guarda de novo: sem conexão, tenta quando a internet voltar (ver 'online' abaixo)
      queue[id] ??= { val };
      toast('Não consegui salvar. Confira a conexão e tente de novo.');
      break;
    }
  }
  delete busy[id];
}
addEventListener('online', () => Object.keys(queue).forEach(flush));
const ready = () => {
  if (loaded) return true;
  toast('Seus dados ainda estão carregando. Tente em alguns segundos.');
  return false;
};
let tt: number;
function toast(m: string, label?: string, fn?: () => void) {
  const b = $('toast');
  b.textContent = '';
  const s = document.createElement('span');
  s.textContent = m;
  b.append(s);
  if (label) {
    const k = document.createElement('button');
    k.className = 'link';
    k.textContent = label;
    k.onclick = () => {
      b.hidden = true;
      fn!();
    };
    b.append(k);
  }
  b.hidden = false;
  clearTimeout(tt);
  /* com "Desfazer", são 5 segundos */
  tt = setTimeout(() => (b.hidden = true), label ? 5000 : 6000);
}
const mealsOf = (d: string) =>
  Object.entries(docs)
    .filter(([, v]) => v.type == 'meal' && v.date == d)
    .sort((a, b) => a[1].at! - b[1].at!);
