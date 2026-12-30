/* ---------- Dieta ---------- */
function goals() {
  const p = pf(),
    w = +p.peso,
    h = +p.altura,
    a = +p.idade;
  if (!prof || !w || !h || !a) return { why: 'Preencha seu perfil para ter metas.' };
  const water = p.care.noWater ? 0 : clamp(Math.round((w * 35) / 250), 6, 14),
    glp = p.care.m.glp1;
  if (p.care.noGoal) return { why: p.care.noGoal };
  if (a < 18) return { water, why: 'Antes dos 18 anos, não calculamos meta de calorias.' };
  if (p.nums == 'nao') return { water };
  const bmi = w / (h / 100) ** 2,
    bmr = 10 * w + 6.25 * h - 5 * a + (p.sexo == 'm' ? 5 : -161),
    semana = window.Energia && p.trab ? gastoSemana(p) : 0,
    antigo = [1.4, 1.5, 1.6][L[p.nivel]],
    atividade = window.Energia?.fator({ trabalho: p.trab, antigo, semana, bmr }) ?? antigo,
    tdee = bmr * atividade;
  let f = window.Foco?.fator(p) ?? { emagrecer: 0.85, saude: 1, musculo: 1.1 }[p.obj],
    why = p.sug ? 'Metas sugeridas para ' + ON[p.obj] : 'Metas diárias aproximadas';
  if (p.obj == 'emagrecer' && bmi < 20) {
    f = 1;
    why = 'Seu peso já é adequado para a altura: meta de manutenção.';
  }
  /* com obesidade, ganhar músculo não pede sobra de calorias */
  if (p.obj == 'musculo' && bmi >= 30) {
    f = 1;
    why = 'Para ganhar músculo com o seu peso, a meta é de manutenção, com mais proteína.';
  }
  if (bmi < 18.5) {
    f = 1.1;
    why = 'Peso abaixo do recomendado: vale conversar com um nutricionista.';
  }
  const ref = Math.min(w, 25 * (h / 100) ** 2),
    /* com semaglutida ou similar, piso de proteína para poupar músculo */
    piso = Math.round(clamp(ref * 1.4, Math.min(80, ref * 1.6), 120) / 5) * 5;
  if (p.meta != 'eu' && glp && p.care.noDef)
    return {
      p: piso,
      water,
      why:
        'Com esses remédios juntos, combine as calorias com seu médico. ' +
        'Mantenha a proteína e não pule refeições.',
    };
  if (p.meta == 'eu')
    return {
      kcal: +p.mkcal,
      p: glp ? Math.max(+p.mprot, piso) : +p.mprot,
      water: p.care.noWater ? 0 : +p.magua || water,
      why:
        'Metas definidas por você' +
        [
          p.care.noDef
            ? 'Com insulina ou sulfonilureia, combine qualquer redução de calorias com seu médico.'
            : '',
          glp ? 'Com esse remédio, não pule refeições e mantenha a proteína.' : '',
          glp && +p.mprot < piso ? `Subimos a proteína para o mínimo de ${piso} g.` : '',
        ]
          .filter(Boolean)
          .map(x => '. ' + x.replace(/\.$/, ''))
          .join(''),
    };
  if (p.care.noDef && f < 1) {
    f = 1;
    why =
      'Meta de manutenção. Com insulina ou sulfonilureia, combine a ' +
      'redução de calorias com seu médico.';
  }
  if (glp && f <= 1) why = 'Tente chegar a estes valores, mesmo com pouca fome.';
  const minimo = glp ? (p.sexo == 'm' ? 1800 : 1200) : p.sexo == 'm' ? 1500 : 1200,
    guardado = (window.Energia && podeAjustar(p) && Energia.atual(p.ajuste, p.obj, f)) || 0,
    /* aos 65+ nenhum corte guardado vale */
    ajuste = +p.idade >= 65 ? Math.max(0, guardado) : guardado,
    kcal = Math.round(Math.max(tdee * f + ajuste, minimo) / 50) * 50,
    pr = glp ? piso : Math.round((ref * (p.obj == 'saude' ? 1.2 : 1.6)) / 5) * 5;
  /* se o mínimo de calorias anulou o ajuste, não dizer que ele está incluído */
  if (ajuste && tdee * f + ajuste >= minimo)
    why += `. Inclui ${ajuste > 0 ? '+' : '−'}${Math.abs(ajuste)} kcal pelo seu peso`;
  const gasto = {
    repouso: Math.round(bmr),
    total: Math.round(tdee),
    treino: p.trab ? Math.round(semana / 7) : 0,
    trabalho: !!p.trab,
    piso: minimo,
    f,
  };
  return { kcal, p: pr, water, why: why.replace(/\.\./g, '.'), gasto };
}
const sum = (it: ItemRefeicao[]) =>
  it.reduce(
    (s, x) => {
      for (const k of ['kcal', 'p'] as const) s[k] += x[k] * (x.q ?? 1);
      return s;
    },
    { kcal: 0, p: 0 },
  );
const R = (v: number) => Math.round(v).toLocaleString('pt-BR');
function renderDiet() {
  const G = goals(),
    d = today(),
    ms = mealsOf(d),
    T = sum(ms.flatMap(m => m[1].items)),
    hide = pf().nums == 'nao';
  $('goalNote').textContent = G.why || '';
  /* quem já usava o app ainda não respondeu sobre alergia */
  $('alergiaPergunta').hidden = !prof || !!prof.temAlergia;
  window.Proteina?.render(G);
  window.Suplementos?.render();
  const falta =
    hide || pf().care.d.renal ? '' : (window.Falta?.texto(G, T, Proteina.permitidos(pf())) ?? '');
  $('falta').hidden = !falta;
  $('falta').textContent = falta;
  window.Fora?.render(pf());
  renderGasto(G);
  const C = pf().care;
  careBox('careF', C.F, 'Cuidados na sua alimentação');
  $('nut').hidden = hide;
  $('nutSrc').hidden = !(!hide && G.p && pf().meta != 'eu');
  $('nut').innerHTML = [['Calorias', 'kcal', 'kcal'] as const, ['Proteína', 'p', 'g'] as const]
    .map(
      ([n, k, u]) =>
        `<div><span>${n}<span style="margin:0"><b>${R(T[k])}</b>&nbsp;` +
        `${G[k] ? 'de ' + R(G[k]) + ' ' : ''}${u}</span></span>` +
        `${
          G[k]
            ? `<div class="bar"><i style="width:` +
              `${clamp((T[k] / G[k]) * 100, 0, 100)}%"></i></div>`
            : ''
        }</div>`,
    )
    .join('');
  $('meals').innerHTML = ms.length
    ? ms
        .map(([id, m]) => {
          const s = sum(m.items);
          return (
            `<div class="item segura"><div><h3>${esc(m.name)}` +
            `${m.vez == 0.5 ? ' (metade)' : m.vez == 2 ? ' (dobro)' : ''}</h3><span class="dim">` +
            `${esc(m.items.map((x: ItemRefeicao) => x.n).join(', '))}</span></div><div ` +
            `class="row" style="flex-wrap:nowrap;gap:8px">` +
            `${hide ? '' : `<b>${R(s.kcal)} kcal</b>`}<button class="x" ` +
            `data-del="${esc(id)}" aria-label="Remover ${esc(m.name)}">×</button>` +
            `</div></div>`
          );
        })
        .join('')
    : '<p style="margin-top:10px">Nenhuma refeição anotada. Fotografe o ' +
      'próximo prato ou use uma sugestão do cardápio abaixo.</p>';
  const n = Agua.doDia(docs, d),
    g = G.water || 0;
  $('waterTxt').textContent =
    `${Agua.mostrar(n)} ${n == 1 ? 'copo' : 'copos'} de 250 ml${g ? `, de uma meta de ${g}` : ''}.`;
  $('cups').innerHTML = Array.from(
    { length: Math.ceil(Math.max(g, n)) },
    (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`,
  ).join('');
  $('wMinus').hidden = !docs['agua-' + d]?.n;
  window.Repetir?.render({ docs, hide, esc, R, sum, ready, addMeal });
  renderMenu();
}
$('meals').onclick = (e: MouseEvent) => {
  const id = e.target!.closest('[data-del]')?.dataset.del;
  if (!id || !ready()) return;
  const m = docs[id];
  save(id, null);
  toast('Refeição removida.', 'Desfazer', () => save(id, m));
};
$('alergiaNao').onclick = () => {
  if (ready()) save('perfil', { ...prof, temAlergia: 'nao' });
};
$('alergiaSim').onclick = () => {
  location.hash = 'perfil';
  setTimeout(() => {
    const campo = $('temAlergia-sim');
    for (let d = campo.closest('details'); d; d = d.parentElement!.closest('details'))
      d.open = true;
    campo.focus();
  });
};
const water = (x: number) => {
  if (!ready()) return;
  const k = 'agua-' + today(),
    agua = Agua.somar(docs[k], x);
  save(k, agua.n ? { type: 'agua', date: today(), ...agua } : null);
};
tocoUnico($('wPlus'), () => water(1));
$('wMinus').onclick = () => water(-1);
/* id:[nome, kcal/100 g, proteína/100 g, porção, gramas]. Médias aproximadas para comida pronta. */
/* "falar o que comi" (fala/interpretar.js) também lê daqui */
const FOOD: Record<string, Alimento> = {
  arroz: ['Arroz branco', 128, 2.5, '4 colheres de sopa', 100],
  integral: ['Arroz integral', 124, 2.6, '4 colheres de sopa', 100],
  feijao: ['Feijão', 76, 4.8, '1 concha', 100],
  lentilha: ['Lentilha', 93, 6.3, '1 concha', 100],
  grao: ['Grão-de-bico', 164, 8.9, '3 colheres de sopa', 80],
  macarrao: ['Macarrão', 150, 5, '1 pegador', 110],
  batata: ['Batata cozida', 52, 1.2, '1 unidade', 130],
  doce: ['Batata-doce', 77, 0.6, '1 fatia grossa', 100],
  mandioca: ['Mandioca', 125, 0.6, '1 pedaço', 100],
  cuscuz: ['Cuscuz de milho', 113, 2.2, '1 fatia', 120],
  tapioca: ['Tapioca', 240, 0, '1 unidade', 80],
  paof: ['Pão francês', 300, 8, '1 unidade', 50],
  pao: ['Pão integral', 253, 9.4, '2 fatias', 50],
  aveia: ['Aveia', 394, 13.9, '2 colheres de sopa', 30],
  ovo: ['Ovo cozido', 146, 13.3, '1 unidade', 50],
  ovof: ['Ovo frito', 240, 15.6, '1 unidade', 50],
  frango: ['Frango grelhado', 159, 32, '1 filé', 100],
  carne: ['Carne bovina grelhada', 219, 35.9, '1 bife', 100],
  moida: ['Carne moída', 212, 26.7, '3 colheres de sopa', 90],
  porco: ['Lombo de porco', 210, 35.7, '1 fatia', 90],
  peixe: ['Peixe assado', 110, 24, '1 filé', 120],
  atum: ['Atum em lata', 166, 26.2, 'meia lata', 60],
  sardinha: ['Sardinha em lata', 285, 15.9, '2 unidades', 60],
  linguica: ['Linguiça', 296, 23, '1 gomo', 60],
  tofu: ['Tofu', 64, 6.6, '1 fatia', 100],
  queijo: ['Queijo branco', 264, 17.4, '1 fatia', 30],
  mussarela: ['Mussarela', 330, 22.6, '1 fatia', 20],
  leite: ['Leite', 61, 3.2, '1 copo', 200],
  iogurte: ['Iogurte natural', 51, 4.1, '1 pote', 170],
  whey: ['Whey protein', 400, 80, '1 medida', 30],
  banana: ['Banana', 98, 1.3, '1 unidade', 70],
  maca: ['Maçã', 56, 0.3, '1 unidade', 130],
  laranja: ['Laranja', 37, 1, '1 unidade', 140],
  mamao: ['Mamão', 40, 0.5, '1 fatia', 150],
  manga: ['Manga', 64, 0.4, 'meia unidade', 120],
  morango: ['Morango', 30, 0.9, '8 unidades', 100],
  salada: ['Salada de folhas', 14, 1.3, '1 prato raso', 50],
  tomate: ['Tomate', 15, 1.1, '4 fatias', 80],
  cenoura: ['Cenoura', 30, 0.8, '3 colheres de sopa', 60],
  brocolis: ['Brócolis', 25, 2.1, '3 ramos', 80],
  couve: ['Couve refogada', 90, 1.7, '2 colheres de sopa', 45],
  abobora: ['Abóbora', 48, 1.4, '2 pedaços', 100],
  castanha: ['Castanhas', 643, 14.5, '1 punhado', 20],
  amendoim: ['Pasta de amendoim', 590, 25, '1 colher de sopa', 15],
  azeite: ['Azeite ou óleo', 884, 0, '1 colher de sopa', 8],
  farofa: ['Farofa', 406, 2.1, '2 colheres de sopa', 30],
  fritas: ['Batata frita', 267, 5, '1 porção', 100],
  pizza: ['Pizza', 247, 11, '1 fatia', 120],
  lanche: ['Hambúrguer com pão', 250, 13, '1 unidade', 200],
  bolo: ['Bolo', 311, 5, '1 fatia', 60],
  chocolate: ['Chocolate', 540, 7, '4 quadradinhos', 25],
  refri: ['Refrigerante', 34, 0, '1 copo', 240],
  suco: ['Suco de laranja', 37, 0.7, '1 copo', 240],
  cerveja: ['Cerveja', 41, 0.6, '1 lata', 350],
};
window.FOOD = FOOD;
/* Custo aproximado da porção pronta em reais (Procon-SP/Dieese, setembro de 2026) e
   popularidade: 1 comum no país, 2 conhecido, 3 pouco comum */
const CP = Object.fromEntries(
  (
    'arroz .2 1,integral .5 2,feijao .35 1,lentilha .8 2,grao 1.2 3,' +
    'macarrao .4 1,batata .9 1,doce .7 2,mandioca .7 1,cuscuz .4 1,' +
    'tapioca .8 2,paof .9 1,pao 1.2 2,aveia .6 2,ovo 1 1,ovof 1.1 1,' +
    'frango 3 1,carne 7 1,moida 4.4 1,porco 2.8 2,peixe 8 2,atum 4 2,' +
    'sardinha 3 2,linguica 1.5 1,tofu 4 3,queijo 1.6 1,mussarela 1 1,' +
    'leite 1.2 1,iogurte 3 2,whey 5 3,banana .6 1,maca 1.7 1,laranja 1 1,' +
    'mamao 1.2 2,manga 1 2,morango 4 2,salada 1 1,tomate .8 1,cenoura .4 ' +
    '1,brocolis 1.5 2,couve .6 2,abobora .5 2,castanha 3 2,amendoim .8 2'
  )
    .split(',')
    .map(x => {
      const [k, c, n] = x.split(' ');
      return [k, [+c, +n]];
    }),
);
/* v vegetariano, e vegano, g sem glúten, l sem lactose, d melhor para diabetes, h melhor para
   pressão e colesterol, s leve para quem usa semaglutida */
const MENU: [string, Prato[], ...any[]][] = [
  [
    'Café da manhã',
    [
      ['Pão francês com ovo mexido e café com leite', 340, 16, 'v', 'paof ovo leite'],
      [
        'Pão francês com queijo, café com leite e uma banana',
        370,
        15,
        'v',
        'paof queijo leite banana',
      ],
      ['Cuscuz com ovo e café sem açúcar', 240, 10, 'vglh', 'cuscuz ovo'],
      ['Banana amassada com aveia e leite', 270, 10, 'vdhs', 'banana aveia leite'],
      ['Pão integral com ovo mexido e café com leite', 290, 17, 'vdh', 'pao ovo leite'],
      [
        'Pão integral com pasta de amendoim e uma banana pequena',
        270,
        10,
        'vledh',
        'pao amendoim banana',
      ],
      ['Cuscuz de milho com 2 ovos mexidos e mamão', 410, 18, 'vgl', 'cuscuz ovo mamao'],
      ['Pão integral com ovo e queijo branco, e uma banana', 390, 20, 'v', 'pao ovo queijo banana'],
      ['Tapioca com pasta de amendoim e banana', 400, 10, 'vgle', 'tapioca amendoim banana'],
      ['Iogurte natural com aveia e morangos', 310, 15, 'vdhs', 'iogurte aveia morango'],
      ['Pão integral com ovo cozido e tomate', 240, 14, 'vldhs', 'pao ovo tomate'],
      ['Mingau de aveia com leite e maçã', 290, 12, 'vdh', 'aveia leite maca'],
      ['Pão integral com tofu temperado e tomate', 230, 13, 'vledhs', 'pao tofu tomate'],
      [
        'Cuscuz de milho com grão-de-bico temperado e tomate',
        260,
        8,
        'vgledhs',
        'cuscuz grao tomate',
      ],
      ['Tofu mexido com batata-doce', 220, 11, 'vgledhs', 'tofu doce'],
      ['Cuscuz de milho com mamão', 190, 3, 'vgle', 'cuscuz mamao'],
    ],
  ],
  [
    'Almoço',
    [
      ['Arroz, feijão, ovo frito e salada', 470, 23, 'vgl', 'arroz feijao ovof salada'],
      [
        'Pouco arroz, feijão, frango de panela e salada',
        400,
        38,
        'gldhs',
        'arroz feijao frango salada',
      ],
      ['Macarrão com carne moída e salada', 520, 34, 'l', 'macarrao moida salada'],
      ['Arroz, feijão, bife acebolado e tomate', 560, 46, 'gl', 'arroz feijao carne tomate'],
      ['Arroz, feijão, sardinha e salada', 440, 22, 'gl', 'arroz feijao sardinha salada'],
      ['Arroz, feijão, mandioca cozida e tomate', 420, 11, 'vgle', 'arroz feijao mandioca tomate'],
      [
        'Pouco arroz, bastante feijão, cenoura, tomate e salada',
        360,
        15,
        'vgledhs',
        'arroz feijao cenoura tomate salada',
      ],
      [
        'Pouco arroz, feijão, 2 ovos cozidos e salada',
        400,
        23,
        'vgldhs',
        'arroz feijao ovo salada',
      ],
      [
        'Arroz, feijão, frango grelhado, couve e tomate',
        590,
        42,
        'glh',
        'arroz feijao frango couve tomate',
      ],
      [
        'Arroz, lentilha, abóbora assada e salada de folhas',
        540,
        22,
        'vgle',
        'arroz lentilha abobora salada',
      ],
      ['Peixe assado, batata, brócolis e cenoura', 500, 38, 'glh', 'peixe batata brocolis cenoura'],
      ['Arroz, feijão, omelete de legumes e salada', 570, 27, 'vgl', 'arroz feijao ovo salada'],
      [
        'Arroz integral, feijão, peixe assado e salada grande',
        480,
        38,
        'gldhs',
        'integral feijao peixe salada',
      ],
      [
        'Arroz integral, feijão, carne magra, brócolis e cenoura',
        560,
        44,
        'gldh',
        'integral feijao carne brocolis cenoura',
      ],
      [
        'Arroz integral, grão-de-bico, couve e abóbora',
        500,
        18,
        'vgledh',
        'integral grao couve abobora',
      ],
    ],
  ],
  [
    'Lanche',
    [
      ['Uma banana e uma laranja', 130, 2, 'vgleh', 'banana laranja'],
      ['Pão francês com queijo', 230, 9, 'v', 'paof queijo'],
      ['Banana com uma colher de pasta de amendoim', 160, 5, 'vgledhs', 'banana amendoim'],
      ['Uma maçã e um copo de leite', 195, 7, 'vgdhs', 'maca leite'],
      ['Uma fruta com um punhado de castanhas', 220, 5, 'vgledh', 'maca castanha'],
      ['Iogurte natural com banana', 190, 8, 'vg', 'iogurte banana'],
      ['Milho cozido e uma laranja', 210, 6, 'vgle', 'laranja'],
      ['Pipoca de panela e uma maçã', 220, 4, 'vgle', 'maca'],
      ['Iogurte natural com uma colher de aveia', 150, 10, 'vdhs', 'iogurte aveia'],
      ['Ovo cozido e uma maçã', 150, 7, 'vgldhs', 'ovo maca'],
      ['Palitos de cenoura com pasta de grão-de-bico', 170, 7, 'vgledhs', 'cenoura grao'],
    ],
  ],
  [
    'Jantar',
    [
      ['Arroz, feijão e ovo mexido com tomate', 420, 20, 'vgl', 'arroz feijao ovo tomate'],
      ['Cuscuz com ovo e salada', 300, 17, 'vgl', 'cuscuz ovo salada'],
      ['Sopa de macarrão com carne moída e legumes', 380, 28, 'l', 'macarrao moida cenoura batata'],
      ['Frango desfiado com legumes e pouco arroz', 380, 35, 'gldhs', 'frango cenoura arroz'],
      ['Sopa de feijão com legumes', 300, 15, 'vgledhs', 'feijao cenoura batata'],
      ['Sopa de legumes com frango desfiado', 360, 30, 'gldhs', 'frango cenoura abobora'],
      ['Omelete com espinafre, batata-doce e salada', 420, 22, 'vgl', 'ovo doce salada'],
      ['Grão-de-bico refogado com legumes e arroz', 480, 18, 'vgle', 'grao arroz cenoura'],
      ['Sanduíche integral de atum com salada', 400, 29, 'l', 'pao atum salada'],
      ['Peixe assado com abóbora e salada', 330, 32, 'gldhs', 'peixe abobora salada'],
      ['Omelete de legumes com salada', 300, 20, 'vgldhs', 'ovo tomate salada'],
      ['Sopa de lentilha com legumes', 340, 19, 'vgledhs', 'lentilha cenoura abobora'],
    ],
  ],
];
const semAcento = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
/* palavra do campo "não como" -> ingredientes que ela tira do cardápio */
const SIN = [
  [/^ovo/, 'ovo ovof'],
  [/^(leite|lacteo|lactose|laticinio|derivado)/, 'leite iogurte queijo mussarela ricota whey'],
  [/^queijo/, 'queijo mussarela ricota'],
  [/^(peixe|frutos do mar|pescado)/, 'peixe pintado atum sardinha'],
  [/^carne( (vermelha|bovina|de boi))?$/, 'carne moida porco linguica'],
  [/^(carne (de )?)?(porco|suin[oa])/, 'porco linguica'],
  [/^(ave|galinha)( |$)/, 'frango coxa'],
  [/^(gluten|trigo)/, 'paof pao macarrao aveia'],
  [/^pao/, 'paof pao'],
  [/^massa/, 'macarrao'],
  [/^(fruta)/, 'banana maca laranja mamao manga morango goiaba caju cupuacu acai pequi'],
  [/^(noz|oleaginosa|castanha)/, 'castanha'],
  [/^(verdura|folha)/, 'salada couve'],
  [/^soja/, 'tofu'],
  [/^amendoi/, 'amendoim'],
  [/^milho/, 'milho cuscuz polenta'],
  [/^(mandioca|aipim|macaxeira)/, 'mandioca tapioca farofa tucupi'],
] as [RegExp, string][];
function vetados(termos: string[]) {
  const out = new Set<string>();
  termos.forEach(t => {
    /* "carne de frango" é frango; "batata-doce" e "batata doce" são o mesmo */
    const nome = (x: string) => semAcento(x).replace(/-/g, ' ');
    const w = nome(t)
      .replace(/^carne de (?=frango|peixe)/, '')
      .replace(/s$/, '');
    SIN.forEach(([re, ks]) => re.test(w) && ks.split(' ').forEach(k => out.add(k)));
    Object.entries(FOOD).forEach(
      ([k, f]) =>
        (nome(f[0]).split(' ')[0] == w.split(' ')[0] ||
          nome(f[0]) == w ||
          /* "Pasta de amendoim" também é amendoim */
          nome(f[0]).endsWith(' de ' + w)) &&
        !/ de porco/.test(w) &&
        out.add(k),
    );
  });
  return out;
}
/* com doença ou a partir dos 60 anos, a folga de proteína acima da meta é menor */
const teto = () => (pf().doe.length || +pf().idade >= 60 ? 1.15 : 1.3);
/* comida de todo dia, que pode se repetir */
const DIARIOS = 'arroz integral feijao salada tomate cenoura azeite cebola'.split(' ');
/* 1 barato, 2 médio, 3 mais caro; almoço e jantar (ímpares) têm faixas maiores */
function faixaPreco(x: Prato, i: number) {
  const cu = custoX(x) * fatorRegiao();
  return cu <= (i % 2 ? 6 : 3) ? 1 : cu <= (i % 2 ? 9 : 5) ? 2 : 3;
}
const opts = (i: number, usados?: DiaCardapio): PratoPontuado[] => {
  const { p: meta, kcal: metaK } = goals(),
    folga = teto();
  const excesso = (prot: number) =>
    !meta ? 0 : prot > meta * folga * 0.3 ? 4 : prot > meta * 0.25 ? 2 : 0;
  /* almoço ou jantar leve demais para a meta deixa o dia dependente de reforços */
  const leve = (x: Prato) =>
    i % 2 ? (x[2] < (meta || 0) * 0.15 ? 2 : 0) + (x[1] < (metaK || 0) * 0.15 ? 2 : 0) : 0;
  const p = pf(),
    c = p.care,
    bad = p.evitar
      .toLowerCase()
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 2),
    /* número do dia corrido, no fuso da pessoa: a volta não recomeça na virada do mês */
    day = Math.round(Date.parse(today() + 'T00:00:00Z') / 864e5),
    veto = vetados(bad),
    fora = window.Prato?.recusados();
  /* gestação e amamentação: sem peixe grande e sem queijo fresco (risco de listéria) */
  if (c.d.gest) for (const k of ['atum', 'queijo', 'ricota']) veto.add(k);
  /* remédio perto desta refeição tira alguns alimentos dela */
  const semRemedio = window.Remedios?.analise(p, false).sem[i];
  const antes = MENU.slice(0, i).map((_, j) => (usados ? usados[j] : pickOf(j)[2]));
  /* evita repetir ovo, carne ou fruta no mesmo dia */
  const ja = new Set(antes.flatMap(o => o?.f || []).map(k => Variar.nome(k)));
  /* prato que, somado ao que já veio no dia, gasta cedo a proteína e deixa faltar caloria */
  const proteinaAntes = antes.reduce((s, o) => s + (o?.x?.[2] || 0), 0);
  const cheio = (prot: number) =>
    meta && proteinaAntes + prot > meta * folga * [0.35, 0.7, 0.8, 1][i];
  const L0 = MENU[i][1]
    .map((x): PratoPontuado => {
      const f = x[4].split(' '),
        pr = faixaPreco(x, i),
        co = Math.max(...f.map(k => CP[k][1]));
      return {
        x,
        f,
        pr,
        co,
        rep:
          Variar.repetido(
            f.filter(k => !DIARIOS.includes(k)),
            ja,
          ) + (cheio(x[2]) ? 4 : 0),
        sc:
          f.reduce((s, k) => s + (p.food[k] > 0 ? 1 : 0), 0) +
          (x[7] ? 5 : 0) +
          (window.Equipamentos?.pontos(x) || 0) -
          excesso(x[2]) -
          leve(x) +
          (window.Foco?.nota(p, x[1], x[2]) || 0) +
          (c.dm && x[3].includes('d') ? 6 : 0) +
          ((c.d.has || c.d.dislip || c.d.cardio) && x[3].includes('h') ? 6 : 0) +
          (c.m.glp1 && x[3].includes('s') ? 6 : 0) -
          (p.estilo == 'comum' ? 2 * (co - 1) : 0) -
          (({ eco: 3, medio: 1, livre: 0 } as Record<string, number>)[p.gasto] ?? 1) * (pr - 1),
      };
    })
    .filter(
      o =>
        !fora?.has(o.x[0]) &&
        (!o.x[7] || o.x[7] == p.regiao || o.x[7] == window.Tematicas?.ativa()) &&
        p.dieta.every(t => o.x[3].includes(t)) &&
        !o.f.some(k => p.food[k.replace('ovof', 'ovo')] < 0) &&
        !o.f.some(k => veto.has(k)) &&
        !window.Alergia?.prato(p, o.x) &&
        !bad.some(b => semAcento(o.x[0]).includes(semAcento(b).replace(/s$/, ''))),
    )
    .sort((a, b) => b.sc - a.sc);
  if (semRemedio) {
    const L1 = L0.filter(
      o => !o.f.some(k => semRemedio.comidas.includes(k)) && !semRemedio.nome.test(o.x[0]),
    );
    if (L1.length) L0.splice(0, L0.length, ...L1);
  }
  if (window.Equipamentos) L0.splice(0, L0.length, ...Equipamentos.filtrar(L0));
  if (window.Tematicas) L0.splice(0, L0.length, ...Tematicas.filtrar(L0));
  if (!L0.length) return L0;
  if (window.Compra?.ativa()) return Compra.ordenar(L0, i, antes);
  /* roda entre os melhores, alternando o tipo, para o mesmo prato não voltar todo dia */
  const top = Variar.melhores(paraRodar(L0), i);
  let roda = Variar.doDia(top, day);
  if (window.Favoritos) roda = Favoritos.vez(roda, paraRodar(L0), day, i);
  const L = [...roda, ...L0.filter(o => !roda.includes(o))];
  L.forEach(o => (o.sc -= o.rep!));
  return L;
};
/* Fica com as opções que atendem mais necessidades de saúde; se for só uma, aceita também o nível
   logo abaixo, para variar. */
function saudaveis(L: PratoPontuado[]) {
  const c = pf().care,
    tags = [c.dm && 'd', (c.d.has || c.d.dislip || c.d.cardio) && 'h', c.m.glp1 && 's'].filter(
      Boolean,
    ),
    n = (o: PratoPontuado) => tags.filter(t => o.x[3].includes(t as string)).length,
    max = Math.max(0, ...L.map(n));
  if (!max) return L;
  const b = L.filter(o => n(o) == max);
  return b.length > 1 ? b : L.filter(o => n(o) >= Math.max(1, max - 1));
}
/* Pratos que entram na roda do dia. Com menos de 7 na marca de saúde completa, valem todos os bons
   para diabetes; com menos de 3 desses, a lista inteira. */
function paraRodar(L: PratoPontuado[]) {
  const bons = saudaveis(L),
    dm = L.filter(o => pf().care.dm && o.x[3].includes('d'));
  return bons.length > 6 ? bons : dm.length > 2 ? dm : L;
}
window.RECEITAS?.juntar!(FOOD, CP, MENU);
window.PORCOES?.aplicar(FOOD, MENU);
/* Aproxima o dia da meta: porção maior (até 1,5; até 1,25 com semaglutida) e até 3 reforços tirados
   das opções de lanche. Com semaglutida e enjoo, intestino preso ou diarreia a porção não cresce:
   entram só lanches pequenos, para comer ao longo do dia. */
function planoDia(dia: DiaCardapio, casa?: Set<string>, bebido = 0): PlanoDoDia {
  const p = pf(),
    G = goals(),
    o = { f: 1, extras: [] as PratoPontuado[] };
  /* abaixo do peso: o dia mira a meta inteira; sem doença, a proteína pode passar um pouco mais */
  const magro = imc(p) > 0 && imc(p) < 18.5,
    folga = magro && !p.doe.length ? 1.6 : teto();
  if (p.nums == 'nao' || !G.kcal) return o;
  /* refeição fixa e marmita contam no total, mas a porção delas não muda */
  const soma = (n: 1 | 2, fixa: boolean) =>
    dia.reduce(
      (s, x) => s + (x && !!(x.fixa || x.marmita) == fixa ? x.x[n] * fatorDe(x, 1) : 0),
      0,
    );
  const base = soma(1, false),
    bebidas = dia.flatMap((x, i) => bebidaDe(i, x) ?? []),
    fixoK = soma(1, true) + bebidas.reduce((s, b) => s + b.kcal, 0),
    fixoP = soma(2, true) + bebidas.reduce((s, b) => s + b.p, 0);
  if (!base && !fixoK) return o;
  const sintomas = p.care.m.glp1 && p.gi.length;
  const protBase = soma(2, false);
  if (!sintomas && base) {
    const resto = G.kcal * (magro ? 1 : 0.9) - fixoK;
    /* a porção só encolhe quando os pratos passam 10% da meta */
    const menor =
      !p.care.noDef && base + fixoK > G.kcal * 1.1 && base * 0.75 + fixoK > G.kcal * 0.8 ? 0.75 : 1;
    o.f = clamp(Math.round((resto / base) * 4) / 4, menor, p.care.m.glp1 ? 1.25 : 1.5);
    if (protBase && G.p) {
      const cabem = G.p * folga - fixoP;
      o.f = Math.min(o.f, Math.max(1, Math.floor((cabem / protBase) * 4) / 4));
    }
    if (window.Compra?.ativa()) o.f = Compra.porcao(dia, o.f);
  }
  let k = fixoK + base * o.f,
    pr = fixoP + protBase * o.f;
  const usados = new Set(dia.map(x => x?.x[0]));
  /* passado o teto de proteína, lanche quase sem proteína, como fruta, tem só 5% de folga */
  const cabe = (x: PratoPontuado) =>
    !usados.has(x.x[0]) &&
    k + x.x[1] <= G.kcal * 1.1 &&
    (!G.p || pr + x.x[2] <= G.p * (folga + (x.x[2] <= 5 ? 0.05 : 0))) &&
    (!sintomas || x.x[1] <= 250);
  /* as bebidas já dão parte da energia: reforço só por caloria fica de fora */
  while (o.extras.length < 3 && (k + bebido < G.kcal * (magro ? 0.95 : 0.85) || pr < G.p * 0.85)) {
    const falta = pr < G.p * 0.85;
    let c = saudaveis(opts(2, dia).filter(cabe));
    if (window.Compra?.ativa()) c = Compra.reforcos(c, dia, o);
    if (!c.length) break;
    const e = Variar.reforco(
      c,
      falta ? G.p * 0.85 - pr : 0,
      G.kcal * 0.85 - k,
      dia,
      o.extras,
      casa,
    );
    usados.add(e.x[0]);
    o.extras.push(e);
    k += e.x[1];
    pr += e.x[2];
  }
  return o;
}
/* quantas porções do prato, num dia em que as outras são f */
const gramasDe = (nome: string, g: number) => window.Caseira?.gramas(nome, g) ?? `${g} g`;
const fatorDe = (o: PratoPontuado, f: number) => (o.fixa ? 1 : (o.marmita ?? f));
const vezes = (f: number) => f.toLocaleString('pt-BR');
const PRN = ['', 'Barato', 'Preço médio', 'Mais caro'],
  CON = ['', 'Bem comum', 'Conhecido', 'Menos comum'];
/* o dia de hoje: pulando refeição com risco de hipoglicemia, as outras não crescem */
const planoHoje = (): PlanoDoDia =>
  window.Remedios?.travado(pf())
    ? { f: 1, extras: [] as PratoPontuado[] }
    : planoDia(
        MENU.map((_, i) => pickOf(i)[2] || null),
        undefined,
        bebidasHoje().reduce((s, b) => s + b.kcal, 0),
      );
/* a bebida sugerida com o prato da refeição i */
function bebidaDe(i: number, o: PratoPontuado | null): ItemRefeicao | null {
  return window.BebidaMenu?.item(BebidaMenu.da(pf(), i, o)) ?? null;
}
const bebidasHoje = () =>
  mealsOf(today())
    .filter(([, m]) => m.bebida)
    .map(([, m]) => ({ kcal: sum(m.items).kcal, at: m.at! }));
/* Com insulina, semaglutida, doença do coração ou dos rins e peso baixo, nada encolhe. */
function descontoHoje(f: number): number[] {
  const p = pf(),
    c = p.care,
    G = goals(),
    baixo = +p.peso / (+p.altura / 100) ** 2 < 18.5;
  const nada = MENU.map(() => 1);
  if (!window.Desconto || !G.kcal || p.nums == 'nao' || baixo) return nada;
  if (c.noDef || c.m.glp1 || c.d.cardio || c.d.renal || window.Remedios?.travado(p)) return nada;
  const pratos = MENU.map((_, i) => pickOf(i)[2] || null);
  const planejado = pratos.reduce(
    (s, o, i) => s + (o ? o.x[1] * fatorDe(o, f) + (bebidaDe(i, o)?.kcal ?? 0) : 0),
    0,
  );
  return Desconto.calcular({
    pratos,
    f,
    bebidas: bebidasHoje(),
    feitas: mealsOf(today()).flatMap(([, m]) => {
      const i = MENU.findIndex(([n]) => n === m.name);
      return i < 0 ? [] : [{ i, at: m.at! }];
    }),
    sobra: Math.max(0, G.kcal * 0.9 - planejado),
  });
}
/* o prato de uma refeição de hoje, já com o desconto das bebidas */
const porcaoHoje = (x: Prato, f: number, m: number) =>
  window.Desconto?.prato(x, f, m) ?? {
    kcal: x[1] * f,
    p: x[2] * f,
    gramas: (k: string) => x[5][k] * f,
  };
const pickOf = (i: number): [Prato | null, number, PratoPontuado | null] => {
  if (window.Remedios && (!Remedios.faz(pf(), i) || Remedios.puladas().includes(i)))
    return [null, 0, null];
  const fixa = window.fixaDe?.(pf(), i);
  if (fixa) {
    const o = pratoFixo(fixa, i);
    return [o.x, 1, o];
  }
  const pote = window.Marmita?.prato(i, today());
  if (pote) return [pote.x, 1, pote];
  const trocado = window.Troca?.prato(i);
  if (trocado) return [trocado.x, 1, trocado];
  const novo = window.Prato?.escolhido(i);
  if (novo) return [novo.x, opts(i).length, novo];
  const a = opts(i),
    o = (a.length && a[menuPick[i] % a.length]) as PratoPontuado | null;
  return [o && o.x, a.length, o];
};
function renderMenu() {
  const p = pf(),
    c = p.care;
  window.Remedios?.render(p);
  $('menuSec').hidden = $('semSec').hidden = !!c.d.renal;
  if (c.d.renal) return;
  const protPrato = ['ovo', 'peixe', 'frango', 'carne'].filter(
    x => !window.Alergia?.texto(p, x).length,
  );
  $('ideiaProt').textContent =
    `Um quarto de proteína: ${protPrato.join(', ')} ou mais leguminosas.`;
  const why = [
    c.dm && 'diabetes',
    c.d.has && 'pressão alta',
    c.d.dislip && 'colesterol',
    c.m.glp1 && 'uso de semaglutida ou similar',
  ].filter(Boolean);
  $('menuSub').textContent =
    'Porções médias para um adulto, com valores estimados.' +
    (window.REGIOES?.nomes[p.regiao]
      ? ` Inclui pratos da região ${window.REGIOES.nomes[p.regiao]}; preços ` +
        `ajustados pela cesta básica do DIEESE (estimativa).`
      : '') +
    (why.length ? ' Dá prioridade a opções melhores para ' + why.join(', ') + '.' : '') +
    (p.dieta.length || p.evitar || Object.keys(p.food).length
      ? ' Considera seus gostos e restrições.'
      : '') +
    (window.Alergia?.tem(p)
      ? ` Sem ${Alergia.nomes(p).join(', ').toLowerCase()}: confira sempre o rótulo e ` +
        `o risco de contaminação.`
      : '') +
    (c.d.gest ? ' Sem queijo branco e ricota. Outro queijo ou leite, só se for pasteurizado.' : '');
  Compra.virar();
  const hoje = planoHoje(),
    rem = window.Remedios?.analise(p, true),
    menos = descontoHoje(hoje.f);
  $('menu').innerHTML = MENU.map(([n], i) => {
    if (window.Remedios && !Remedios.faz(p, i)) return '';
    if (window.Remedios?.puladas().includes(i))
      return (
        `<article><h3>${n}</h3><p class="dim">Você não vai comer esta hoje.</p>` +
        `<button class="link" data-volta="${i}">Desfazer</button></article>`
      );
    const [x, k, o] = pickOf(i);
    const porcao = x && porcaoHoje(x, o?.fixa ? 1 : fatorDe(o!, hoje.f), o?.marmita ? 1 : menos[i]);
    const avisos =
      pulando === i
        ? `<div class="tip" role="alert">${Remedios.riscos(p, i)
            .map(t => `<p>${esc(t)}</p>`)
            .join('')}<div class="row"><button class="ghost" data-pula="${i}">Pular mesmo ` +
          `assim</button><button class="link" data-fica="${i}">Cancelar</button></div></div>`
        : '';
    const notas = (rem?.notas[i] || []).map(t => `<p class="tip small">${esc(t)}</p>`).join('');
    if (o?.fixa)
      return (
        `<article><h3>${n}</h3>${notas}<p>${esc(x![0])}</p>` +
        (p.nums == 'nao'
          ? ''
          : `<span class="dim">Sua refeição fixa: cerca de ${R(x![1])} kcal e ${R(x![2])} g de ` +
            `proteína (estimativa)</span>`) +
        botoesRefeicao(
          i,
          x![0],
          `<button class="link" data-pular="${i}">Não vou comer esta</button>`,
        ) +
        `${avisos}</article>`
      );
    const nomeBebida = window.BebidaMenu?.da(p, i, o),
      bebe = window.BebidaMenu?.item(nomeBebida ?? null),
      linhaBebida = nomeBebida
        ? `<div class="small bebida">Para beber: ${esc(nomeBebida.toLowerCase())}` +
          `${bebe ? `, ${BebidaMenu.ML} ml` : ''}` +
          `${bebe && p.nums != 'nao' ? ` (${R(bebe.kcal)} kcal, ${R(bebe.p)} g)` : ''} ` +
          `<button class="link" data-bebe="${i}">Trocar bebida</button></div>`
        : '';
    const favorito = !!x && Favoritos.tem(x[0]),
      coracao = x
        ? `<button class="coracao" data-fav="${i}" aria-pressed="${favorito}" ` +
          `aria-label="Prato favorito">${favorito ? '♥' : '♡'}</button>`
        : '',
      marmita = !x ? '' : o!.marmita ? Marmita.resumo(i, x) : Marmita.pergunta(i),
      botaoMarmita =
        x && !o!.marmita && Marmita.cabe(x, i) && Marmita.pedindo !== i
          ? `<button class="link" data-marmita="${i}">Marmita</button>`
          : '';
    return `<article><div class="titulo"><h3>${n}</h3>${coracao}</div>${notas}${
      x
        ? `${window.Pratos?.svg?.(x[0], x[4]) || ''}<p>${x[0]}</p>` +
          `${
            p.nums == 'nao'
              ? ''
              : `<span class="dim">${R(porcao!.kcal)} kcal, ${R(porcao!.p)} g de ` +
                `proteína${fatorDe(o!, hoje.f) != 1 ? `, porção ${vezes(fatorDe(o!, hoje.f))}×` : ''}` +
                `${menos[i] < 1 && !o!.marmita ? ', menor pelas bebidas' : ''}</span>`
          }${
            o!.falta?.length
              ? `<p class="tip small">Falta comprar: ${o!.falta.map(CompraTela.nome).join(', ')}.</p>`
              : ''
          }<span ` +
          `class="nv" data-n="${o!.pr}" style="margin:0">${PRN[o!.pr]}<span ` +
          `class="dim" style="font-weight:500">, ${CON[o!.co].toLowerCase()}</span>` +
          `</span>${window.Equipamentos?.selo(x) || ''}${
            x[6]
              ? `<details class="small preparo" data-nome="${esc(x[0])}" data-ing="${x[4]}" ` +
                `data-prep="${esc(x[6])}"><summary>Como fazer</summary><p>${Object.entries<number>(
                  x[5],
                )
                  .map(
                    ([k]) =>
                      `${FOOD[k][0]} ${gramasDe(FOOD[k][0], Math.round(porcao!.gramas(k) / 5) * 5)}`,
                  )
                  .join(', ')}.</p><p class="texto-preparo">${x[6]}</p></details>`
              : ''
          }${linhaBebida}` +
          botoesRefeicao(
            i,
            x[0],
            `${k > 1 ? `<button class="link" data-swap="${i}">Trocar</button>` : ''}` +
              `${botaoMarmita}${Troca.botao(i, x, o!)}` +
              `<button class="link" data-pular="${i}">Não vou comer esta</button>`,
          ) +
          `${Troca.html(i, x, o!)}${marmita}${avisos}`
        : '<p>Nenhuma sugestão pronta atende às suas restrições. Use a ideia do prato abaixo.</p>'
    }</article>`;
  }).join('');
  if (window.Remedios?.travado(p))
    $('menu').insertAdjacentHTML(
      'beforeend',
      '<p class="tip">Como há risco de hipoglicemia, as outras porções não aumentaram.</p>',
    );
  $('reforco').innerHTML = hoje.extras.length
    ? `<h3>Reforço para chegar à meta</h3>` +
      `${hoje.extras
        .map(
          (e, n) =>
            `<div class="item"><div><p>${e.x[0]}</p><span class="dim">${e.x[1]} kcal, ` +
            `${e.x[2]} g de proteína</span></div><button class="ghost" ` +
            `data-extra="${n}">Comi isso</button></div>`,
        )
        .join('')}`
    : '';
  window.Despensa?.render();
  window.Equipamentos?.render();
  window.Tematicas?.render();
  renderSemana();
}
/* ---------- Semana e compras ---------- */
function bebidasDoDia(dia: DiaCardapio) {
  const nomes = dia.flatMap((o, i) => {
    const nome = bebidaDe(i, o) && BebidaMenu.da(pf(), i, o);
    return nome ? [`${nome.toLowerCase()} (${MENU[i][0].toLowerCase()})`] : [];
  });
  return nomes.length ? `<li><b>Para beber:</b> ${esc(nomes.join(', '))}</li>` : '';
}
const custoX = (x: Prato) =>
  (x.slice(4, 5) as string[])[0]
    .split(' ')
    .reduce((s, k) => s + CP[k][0] * (x[5] ? x[5][k] / FOOD[k][4] : 1), 0) *
  (!x[5] && /2 ovos/.test(x[0]) ? 1.2 : 1);
const fatorRegiao = () => window.REGIOES?.preco[pf().regiao] || 1;
/* a refeição fixa não entra no custo nem nas compras */
const custo = (o: PratoPontuado) => (o.fixa ? 0 : custoX(o.x) * fatorRegiao());
/* Dia 0 é o cardápio de hoje (com as trocas). Nos outros, prioriza as opções indicadas para a saúde
   e varia o preparo usando, sempre que dá, os mesmos ingredientes. `antes` é a compra anterior: o
   que já estava nela não conta como novo. */
function semana({ antes = null as Gramas | null | undefined, inicio = 0 } = {}): SemanaCardapio {
  const p = pf(),
    c = p.care,
    uso: Record<string, number> = {},
    /* a semana que começa depois de hoje não usa as trocas de hoje */
    dias: DiaCardapio[] = inicio ? [] : [MENU.map((_, i) => pickOf(i)[2] || null)],
    primeiro = dias.length,
    pools: PratoPontuado[][][] = [];
  /* os pratos reaproveitam o que já vai ser comprado: cada ingrediente novo tira pontos */
  const comprados = new Set(Object.keys(antes || {})),
    ingredientes = (o: PratoPontuado) => o.f.map(k => k.replace('ovof', 'ovo')),
    novos = (o: PratoPontuado) => ingredientes(o).filter(k => !comprados.has(k)).length,
    conta = (o: PratoPontuado | null) => {
      if (!o || o.fixa) return;
      uso[o.x[0]] = (uso[o.x[0]] || 0) + 1;
      ingredientes(o).forEach(k => comprados.add(k));
    };
  /* quantas vezes cada base ou proteína já entrou na semana */
  const vezesTipo: Record<string, number> = {},
    contaTipo = (o: PratoPontuado | null, i: number) => {
      if (!o || o.fixa) return;
      for (const t of Variar.tipos(o.f, i))
        vezesTipo[(i % 2) + t] = (vezesTipo[(i % 2) + t] || 0) + 1;
    };
  dias[0]?.forEach(conta);
  dias[0]?.forEach(contaTipo);
  for (let d = primeiro; d < 7; d++) {
    const ontem = dias[d - 1] || [];
    const dia: DiaCardapio = [];
    MENU.forEach((_, i) => {
      const wd = (new Date().getDay() + inicio + d) % 7;
      if (window.Remedios && !Remedios.faz(p, i, wd)) return dia.push(null);
      const fixa = window.fixaDe?.(p, i, wd);
      if (fixa) {
        (pools[d] ??= [])[i] = [];
        return dia.push(pratoFixo(fixa, i));
      }
      const pote = window.Marmita?.prato(i, Compra.mais(today(), inicio + d));
      if (pote) {
        (pools[d] ??= [])[i] = [];
        conta(pote);
        contaTipo(pote, i);
        return dia.push(pote);
      }
      const P = saudaveis(opts(i, dia));
      (pools[d] ??= [])[i] = P;
      const nota = (o: PratoPontuado) =>
        o.sc +
        (window.Favoritos?.pontos(o.x[0], uso[o.x[0]] || 0) || 0) +
        (window.Safra?.pontos(o.f, Compra.mais(today(), inicio + d)) || 0) -
        (antes ? 6 : 3) * novos(o) -
        3 * (uso[o.x[0]] || 0) -
        Variar.semana(o, i, vezesTipo, ontem[i]) -
        (ontem[i]?.x[0] == o.x[0] ? 20 : 0);
      const o = P.length ? P.reduce((a, b) => (nota(b) > nota(a) ? b : a)) : null;
      conta(o);
      contaTipo(o, i);
      dia.push(o);
    });
    dias.push(dia);
  }
  /* dia acima do teto de proteína: troca o prato mais proteico por um com menos */
  const limite = goals().p! * teto();
  const proteina = (d: DiaCardapio) => {
    const { f, extras } = planoDia(d, comprados);
    return (
      d.reduce((s, o) => s + (o ? o.x[2] * fatorDe(o, f) : 0), 0) +
      extras.reduce((s, o) => s + o.x[2], 0)
    );
  };
  for (let d = primeiro; limite && d < 7; d++) {
    const dia = dias[d];
    for (let n = 0; n < 8 && proteina(dia) > limite; n++) {
      const usados = new Set(dia.map(o => o?.x[0]));
      const porProteina = dia
        .map((o, i) => i)
        .filter(i => dia[i])
        .sort((a, b) => dia[b]!.x[2] - dia[a]!.x[2]);
      let trocou = false;
      for (const i of porProteina) {
        const menos = pools[d][i].filter(o => o.x[2] < dia[i]!.x[2] - 3 && !usados.has(o.x[0]));
        if (!menos.length) continue;
        const nota = (o: PratoPontuado) =>
          o.sc - 3 * (uso[o.x[0]] || 0) - (dias[d - 1]?.[i]?.x[0] == o.x[0] ? 20 : 0);
        const nova = menos.reduce((a, b) => (nota(b) > nota(a) ? b : a));
        uso[dia[i]!.x[0]]--;
        conta(nova);
        dia[i] = nova;
        trocou = true;
        break;
      }
      if (!trocou) break;
    }
  }
  const diaCusto = (d: DiaCardapio) => {
      const { f, extras } = planoDia(d, comprados);
      return (
        d.reduce((s, o) => s + (o ? custo(o) * fatorDe(o, f) : 0), 0) +
        extras.reduce((s, o) => s + custo(o), 0)
      );
    },
    total = () => dias.reduce((s, d) => s + diaCusto(d), 0),
    orc = +p.orc || 0;
  interface Troca {
    d: number;
    i: number;
    o: PratoPontuado;
    alt: PratoPontuado;
    /** reais que poupa */
    g: number;
  }
  /* acima do orçamento: troca o prato mais caro por outro mais barato do mesmo grupo, um de cada vez */
  if (orc)
    for (let n = 0; n < 100 && total() > orc; n++) {
      let m = null as Troca | null;
      for (let d = primeiro; d < 7; d++)
        dias[d].forEach((o, i) => {
          if (!o) return;
          const alt = pools[d][i]
            .filter(a => custo(a) < custo(o) - 0.01 && (uso[a.x[0]] || 0) < 3)
            .sort((a, b) => (uso[a.x[0]] || 0) - (uso[b.x[0]] || 0) || custo(a) - custo(b))[0];
          if (alt) {
            const g = (custo(o) - custo(alt)) / (1 + (uso[alt.x[0]] || 0));
            if (!m || g > m.g) m = { d, i, o, alt, g };
          }
        });
      if (!m) break;
      uso[m.o.x[0]]--;
      conta(m.alt);
      dias[m.d][m.i] = m.alt;
    }
  return {
    dias,
    planos: dias.map((d, n) => (n || inicio ? planoDia(d, comprados) : planoHoje())),
    total: total(),
    orc,
  };
}
/* gramas prontos / CRU = gramas para comprar. Grão cresce na água; carne encolhe no fogo
   (rendimento do USDA Food Buying Guide; a coxa conta também o osso). */
const CRU: Record<string, number> = {
    arroz: 2.5,
    integral: 2.5,
    feijao: 2.5,
    preto: 2.5,
    fradinho: 2.5,
    lentilha: 2.5,
    grao: 2,
    macarrao: 2.2,
    frango: 0.73,
    coxa: 0.47,
    carne: 0.7,
    moida: 0.7,
    musculo: 0.61,
    porco: 0.59,
    peixe: 0.7,
    pintado: 0.7,
  },
  COM_OSSO = ['coxa'],
  UNID: Record<string, string> = {
    paof: 'unidade',
    ovo: 'unidade',
    ovof: 'unidade',
    banana: 'unidade',
    maca: 'unidade',
    laranja: 'unidade',
  },
  LIQ = ['leite'];
const rotuloCru = (k: string) =>
  COM_OSSO.includes(k) ? ' (cru, com osso)' : CRU[k] ? ' (cru)' : '';
const FORA: [RegExp, string][] = [
  [/café(?! sem)|café sem/i, 'Café'],
  [/espinafre/i, 'Espinafre'],
  [/legumes/i, 'Legumes variados'],
  [/cebolad/i, 'Cebola'],
];
/* gramas prontas de cada ingrediente e o que entra "a gosto" */
function quantidades(dias: DiaCardapio[], planos: PlanoDoDia[]) {
  const gramas: Record<string, number> = {},
    fora = new Set<string>();
  const contar = (o: PratoPontuado | null, f: number) => {
    if (!o || o.fixa) return;
    Compra.somar(gramas, o.x, f);
    FORA.forEach(([re, n]) => re.test(o.x[0]) && fora.add(n));
  };
  dias.forEach((d, n) => {
    d.forEach(o => contar(o, o?.marmita ?? planos[n].f));
    planos[n].extras.forEach(o => contar(o, 1));
  });
  return { gramas, fora: [...fora].sort() };
}
/* quanto comprar, na medida do mercado */
function medida(k: string, g: number) {
  const mil = (v: number) => (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const peso = (v: number) => (v >= 1000 ? mil(v) + ' kg' : Math.ceil(v / 10) * 10 + ' g');
  const u = Math.ceil(g / FOOD[k][4] - 1e-6);
  if (UNID[k]) return `${u} ${u == 1 ? 'unidade' : 'unidades'}`;
  if (LIQ.includes(k)) return mil(g) + ' L';
  return peso(g / (CRU[k] || 1)) + rotuloCru(k);
}
function listar(gramas: Gramas, fora: string[], dia = today()) {
  const itens = Object.entries(gramas)
    .filter(([k]) => FOOD[k])
    .map(([k, g]) => [
      k == 'ovo' ? 'Ovos' : FOOD[k][0],
      medida(k, g) + (window.Safra?.tem(k, dia) ? ' · na safra' : ''),
    ])
    .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  const conhecidos = FORA.map(([, n]) => n);
  return [...itens, ...fora.filter(n => conhecidos.includes(n)).map(n => [n, 'a gosto'])];
}
function compras(dias: DiaCardapio[], planos: PlanoDoDia[]) {
  const { gramas, fora } = quantidades(dias, planos);
  return [...listar(gramas, fora), ...bebidasDaSemana()];
}
/* 7 dias das bebidas sugeridas; não dependem do prato, para a lista fixada não mudar */
function bebidasDaSemana(): string[][] {
  if (!window.BebidaMenu) return [];
  const p = pf(),
    qualquer = { x: [''] } as unknown as PratoPontuado;
  const nomes = DN.flatMap((_, dia) =>
    MENU.map((_, i) =>
      window.Remedios && !Remedios.faz(p, i, dia) ? null : BebidaMenu.da(p, i, qualquer),
    ),
  );
  return BebidaMenu.compra(nomes);
}
const textoLista = (titulo: string, L: string[][]) =>
  titulo + '\n' + L.map(([n, t]) => `- ${n}: ${t}`).join('\n');
let listaAtual = '';
let semSig = '',
  semMemo: (SemanaCardapio & { r: CompraGuardada | null }) | null = null;
function renderSemana() {
  const p = pf();
  if (p.care.d.renal) return;
  const sig = JSON.stringify([
    prof,
    menuPick,
    today(),
    docs.remedios,
    docs['pula-' + today()],
    Favoritos.ler(),
    Marmita.ler(),
    Troca.ler(),
    MENU.map((_, i) => window.Prato?.escolhido(i)?.x[0]),
    window.BebidaMenu?.escolhas(),
  ]);
  if (sig != semSig) {
    semSig = sig;
    semMemo = Compra.semana();
  }
  const { dias, planos, total, orc, r } = semMemo!,
    hj = new Date().getDay(),
    abertos = [...$('semDias').querySelectorAll('details[open]')].map(x => x.dataset.d);
  $('semSub').textContent =
    (r
      ? `Compra de ${CompraTela.data(r.de)} a ${CompraTela.data(r.ate)}, para uma pessoa. O ` +
        `cardápio se ajusta todo dia com os mesmos ingredientes.`
      : 'Próximos 7 dias para uma pessoa.') +
    ` Custo estimado: R$ ${R(total)} na semana.` +
    (orc
      ? total <= orc
        ? ` Cabe no seu orçamento de R$ ${R(orc)}.`
        : ` Passa do seu orçamento de R$ ${R(orc)}: foi o mais barato que ` +
          `consegui com as suas escolhas.`
      : ' Defina um orçamento no Perfil, em Comida.');
  $('semDias').innerHTML = dias
    .map((d, n) => {
      const nome = n ? DN[(hj + n) % 7] : 'hoje';
      return (
        `<details data-d="${n}"${abertos.includes(String(n)) ? ' open' : ''}>` +
        `<summary><b>${nome[0].toUpperCase() + nome.slice(1)}</b></summary>` +
        `<ul>${d
          .map((o, i) =>
            window.Remedios && !Remedios.faz(p, i, (hj + n) % 7)
              ? ''
              : `<li><b>` +
                MENU[i][0] +
                `:</b> ` +
                (o ? esc(o.x[0]) : 'sem sugestão para suas restrições') +
                `</li>`,
          )
          .join('')}` +
        `${planos[n].extras.map(e => `<li><b>Reforço:</b> ${esc(e.x[0])}</li>`).join('')}` +
        bebidasDoDia(d) +
        `${planos[n].f != 1 ? `<li>Porções ${vezes(planos[n].f)}× a média</li>` : ''}</ul>` +
        `</details>`
      );
    })
    .join('');
  const L = r ? [...CompraTela.lista(r), ...bebidasDaSemana()] : compras(dias, planos);
  $('compraAviso').innerHTML = r ? CompraTela.avisos(semMemo!) : '';
  $('proxCompra').innerHTML = CompraTela.bloco(r);
  $('refazLista').hidden = !Compra.ativa();
  $('refazLista').textContent = 'Refazer a lista';
  $('compras').innerHTML = L.map(([n, t]) => `<li>${n}: ${t}</li>`).join('');
  $('comprasNota').textContent =
    'Quantidades e preços aproximados; variam por região e marca. ' +
    'Temperos como sal, alho e cheiro-verde não entram na conta. As bebidas não entram no custo.' +
    ' "Na safra" segue a CEAGESP, em São Paulo.';
  listaAtual = textoLista('Lista de compras (7 dias)', L);
  if (!$('listaTxt').hidden) $('listaTxt').value = listaAtual;
}
async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    toast('Lista copiada.');
  } catch {
    $('listaTxt').hidden = false;
    $('listaTxt').value = texto;
    $('listaTxt').select();
    toast('Selecione e copie a lista.');
  }
}
$('copiaLista').onclick = async () => {
  await copiarTexto(listaAtual);
  /* quem copia vai às compras: a lista para de mudar */
  Compra.fixar();
  redesenharSemana();
};
function redesenharSemana() {
  semSig = '';
  renderMenu();
}
$('compraAviso').onclick = (e: MouseEvent) => {
  const k = e.target!.closest('[data-voltou]')?.dataset.voltou;
  if (!k) return;
  Compra.voltou(k);
  redesenharSemana();
};
$('proxCompra').onclick = (e: MouseEvent) => {
  const compra = Compra.ler(),
    r = compra?.prox;
  if (!r || !e.target!.closest('[data-prox]')) return;
  Compra.gravar({ ...compra, prox: { ...r, copiada: true } });
  copiarTexto(textoLista('Próxima compra (7 dias)', CompraTela.lista(r)));
};
/* refazer troca a lista guardada: pede um segundo toque */
$('refazLista').onclick = () => {
  const b = $('refazLista');
  if (b.textContent != 'Toque de novo para refazer') {
    b.textContent = 'Toque de novo para refazer';
    return;
  }
  Compra.refazer();
  redesenharSemana();
  toast('Lista refeita a partir de hoje.');
};
/* quem tem risco ao ficar sem comer lê o aviso e confirma */
let pulando: number | null = null;
function pularClique(b: HTMLElement, i: number) {
  const pede = b.dataset.pular !== undefined && Remedios.riscos(pf(), i).length;
  pulando = pede ? i : null;
  if (pede || b.dataset.fica !== undefined) return renderMenu();
  Remedios.pular(i, b.dataset.volta === undefined);
}
$('menu').onclick = (e: MouseEvent) => {
  const b = e.target!.closest('button');
  if (!b) return;
  if (b.dataset.mais) return abrirMais(b);
  if (b.dataset.swap) {
    const i = +b.dataset.swap;
    window.Prato?.soltar(i);
    menuPick[i]++;
    renderMenu();
    $('menu').querySelector(`[data-swap="${b.dataset.swap}"]`)?.focus();
    return;
  }
  if (b.dataset.bebe) {
    const i = +b.dataset.bebe;
    BebidaMenu.trocar(pf(), i, BebidaMenu.da(pf(), i, pickOf(i)[2])!);
    redesenharSemana();
    $('menu').querySelector(`[data-bebe="${i}"]`)?.focus();
    return;
  }
  const alvo = b.dataset.pular ?? b.dataset.pula ?? b.dataset.volta ?? b.dataset.fica;
  if (alvo !== undefined) return pularClique(b, +alvo);
  if (b.dataset.fav) return favoritar(+b.dataset.fav);
  if (Troca.clique(b)) return;
  if (b.dataset.marmita || b.dataset.dias || b.dataset.desfaz) return marmitaClique(b);
  /* outros botões do cardápio, como o da medida caseira, não anotam refeição */
  if (b.dataset.eat === undefined) return;
  const i = +b.dataset.eat;
  if (!ready()) return;
  const [x, , o] = pickOf(i),
    feita = b.classList.contains('feito') && anotada(i, x![0]);
  /* segundo toque em "Anotado" desfaz; o aviso permite voltar se foi sem querer */
  if (feita) {
    const antes = docs[feita]!;
    save(feita, null);
    return toast('Refeição tirada.', 'Desfazer', () => save(feita, antes));
  }
  const f = planoHoje().f,
    q = o ? fatorDe(o, f) : f,
    /* a fixa e a marmita não mudam; as outras levam o desconto das bebidas */
    v = porcaoHoje(x!, q, o?.fixa || o?.marmita ? 1 : descontoHoje(q)[i]);
  const bebe = bebidaDe(i, o);
  const itens = [{ n: x![0], kcal: v.kcal / q, p: v.p / q, q }, ...(bebe ? [bebe] : [])];
  /* a confirmação é o próprio botão: sem aviso */
  addMeal(MENU[i][0], itens, true, true);
};
/* o coração não troca o que já está na tela */
function favoritar(i: number) {
  const nome = pickOf(i)[0]?.[0];
  if (!nome) return;
  const antes = Prato.atuais();
  const ligou = Favoritos.alternar(nome);
  Prato.manter(antes, -1);
  redesenharSemana();
  $('menu').querySelector(`[data-fav="${i}"]`)?.focus();
  if (ligou)
    toast(
      Compra.ativa()
        ? 'Favorito salvo. Aparece mais a partir da próxima lista de compras.'
        : 'Favorito salvo. Vai aparecer mais vezes.',
    );
}
function marmitaClique(b: HTMLElement) {
  if (b.dataset.marmita) {
    const i = +b.dataset.marmita;
    Marmita.pedindo = Marmita.pedindo === i ? null : i;
    return renderMenu();
  }
  if (b.dataset.desfaz) {
    Marmita.mudar(+b.dataset.desfaz, null);
    redesenharSemana();
    return toast('Marmita cancelada. A lista de compras foi refeita.');
  }
  const i = +b.dataset.i!,
    nome = pickOf(i)[0]?.[0];
  if (!nome) return;
  /* a porção da marmita é a de hoje e fica igual em todos os potes */
  Marmita.criar(i, nome, +b.dataset.dias!, planoHoje().f);
  redesenharSemana();
  toast('Marmita criada. A lista de compras foi refeita.');
}
$('reforco').onclick = (e: MouseEvent) => {
  const n = e.target!.closest('[data-extra]')?.dataset.extra;
  if (n === undefined || !ready()) return;
  const x = planoHoje().extras[+n].x;
  addMeal('Reforço', [{ n: x[0], kcal: x[1], p: x[2], q: 1 }]);
};
// doCardapio: veio do "Comi isso" e conta no gráfico da dieta
function addMeal(name: string, items: ItemRefeicao[], calado = false, doCardapio = false) {
  const id = 'ref-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  save(id, {
    type: 'meal',
    date: today(),
    at: Date.now(),
    name,
    items,
    ...(doCardapio ? { card: 1 } : {}),
  });
  if (!calado) toast(name + ': refeição salva.', 'Desfazer', () => save(id, null));
}
{
  const lf = (x: number, y: number, r: number, c: string) =>
      `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 -23C17 ` +
      `-15 17 12 0 23C-17 12 -17 -15 0 -23Z" fill="${c}"/><path ` +
      `transform="translate(${x} ${y}) rotate(${r})" d="M0 -16V20" ` +
      `stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`,
    tm = (x: number, y: number) =>
      `<circle cx="${x}" cy="${y}" r="14" fill="#d9322b"/><circle cx="${x}" cy="` +
      `${y}" r="10" fill="#f2695c"/><path d="M${x - 7} ${y}h14M${x} ` +
      `${y - 7}v14" stroke="#d9322b" stroke-width="3"/>`;
  let rice = '',
    bean = '';
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 4.9;
    rice +=
      `<ellipse cx="${(237 + r * Math.cos(a)).toFixed(1)}" cy="` +
      `${(74 + r * Math.sin(a) * 0.85).toFixed(1)}" rx="5" ry="2.200" ` +
      `fill="${i % 3 ? '#fffdf4' : '#ece2c8'}" stroke="#d8caa4" ` +
      `stroke-width=".5" transform="rotate(${(i * 47) % 180} ` +
      `${(237 + r * Math.cos(a)).toFixed(1)} ` +
      `${(74 + r * Math.sin(a) * 0.85).toFixed(1)})"/>`;
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 5.6;
    bean +=
      `<ellipse cx="${(259 + r * Math.cos(a)).toFixed(1)}" cy="` +
      `${(95 + r * Math.sin(a) * 0.7).toFixed(1)}" rx="5.500" ry="3.800" ` +
      `fill="${i % 2 ? '#6b2a1c' : '#84392a'}" transform="rotate(` +
      `${(i * 61) % 180} ${(259 + r * Math.cos(a)).toFixed(1)} ` +
      `${(95 + r * Math.sin(a) * 0.7).toFixed(1)})"/>`;
  }
  $('plate').innerHTML =
    `<circle cx="200" cy="115" r="108" fill="#fff"/><circle cx="200" ` +
    `cy="115" r="107" fill="none" stroke="#0d0f14" stroke-width="2"/>` +
    `<circle cx="200" cy="115" r="88" fill="none" stroke="#0d0f14" ` +
    `stroke-width="1.500"/><g stroke="#0d0f14" stroke-width="1.400">` +
    lf(150, 72, -30, '#2f9e58') +
    lf(174, 62, 15, '#1f7a48') +
    lf(132, 105, -75, '#46b56c') +
    lf(160, 104, 40, '#2f9e58') +
    lf(136, 140, -120, '#1f7a48') +
    lf(166, 146, 20, '#46b56c') +
    lf(155, 174, 60, '#2f9e58') +
    tm(182, 96) +
    tm(146, 122) +
    tm(180, 172) +
    [
      [176, 122],
      [186, 134],
      [160, 162],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="8" fill="#ff8a1f"/><circle cx="${x}" cy="` +
          `${y}" r="4" fill="#ffb066"/>`,
      )
      .join('') +
    rice +
    bean +
    (`<path d="M212 140C222 124 252 124 268 134C284 144 278 172 258 ` +
      `180C238 188 212 184 208 168C205 157 206 150 212 140Z" ` +
      `fill="#fffdf6" stroke="#e5dcc6" stroke-width="2"/><circle cx="240" ` +
      `cy="154" r="15" fill="#ffb400"/><circle cx="235" cy="149" r="4" ` +
      `fill="#ffe08a" stroke="none"/></g>`) +
    (`<g fill="currentColor" font-family="Archivo,sans-serif" ` +
      `font-weight="700" font-size="17"><text x="4" y="106">Metade</text>` +
      `<text x="4" y="125" font-size="14">verduras e</text><text x="4" ` +
      `y="141" font-size="14">legumes</text><text x="318" y="62">Um ` +
      `quarto</text><text x="318" y="80" font-size="14">arroz e ` +
      `feijão</text><text x="318" y="164">Um quarto</text><text x="318" ` +
      `y="182" font-size="14">proteína</text></g>`);
}
