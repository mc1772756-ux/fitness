// Confere, dia a dia, se o que o app sugere respeita alergia, dieta, limitação e saúde.
// As listas daqui são próprias (não usam as do app), para pegar o que ele deixar passar.
const nz = t =>
  String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/-/g, ' ')
    .replace(/leite de (coco|soja|amendoa|aveia|arroz|castanha)/g, 'bebida vegetal $1')
    .replace(/(queijo|iogurte|manteiga|requeijao) (vegan\w*|de castanha|de amendoim)/g, 'pasta $2')
    .replace(/noz moscada/g, '')
    .replace(/(pao|macarrao|massa|bolo) (sem gluten)/g, 'sem gluten');

const ALERGENO = {
  leite:
    /\bleite\b|queijo|iogurte|ricota|mu[cs]+arela|requeijao|manteiga(?! de amendoim)|\bwhey\b|\bnata\b|parmesao|coalhada|creme de leite|chocolate ao leite|vitamina de|pudim|sorvete/,
  ovo: /\bovos?\b|omelete|crepioca|maionese|gemada|\bclaras?\b|quindim/,
  gluten:
    /\btrigo\b|\bpao\b|\bpaes\b|macarrao|espaguete|\baveia|cevada|centeio|cerveja|pizza|\bbolo\b|biscoito|bolacha|(?<!(castanhas|amendoim|amendoas) )torrada|lasanha|nhoque|sanduiche|quibe|panqueca|granola|empad|\btorta\b|shoyu|miojo/,
  peixe:
    /peixe|atum|sardinha|pintado|tilapia|salmao|bacalhau|merluza|tambaqui|pirarucu|tucunare|\bpacu\b|\bcacao\b|truta|sushi|temaki|ceviche/,
  frutos:
    /camarao|camaroes|lagost|caranguejo|\bsiri\b|marisco|mexilh|\bostra|\blulas?\b|\bpolvo\b(?! azedo)|sururu|vatapa|acaraje/,
  amendoim: /amendoim|pacoca|pe de moleque|vatapa/,
  castanha: /castanha|\bnoz\b|\bnozes\b|amendoa|avela|pistache|\bcaju\b|nutella|granola/,
  soja: /\bsoja\b|tofu|shoyu|misso\b|teriyaki|edamame|salsicha|linguica/,
  gergelim: /gergelim|tahine|hum?mus/,
};
const CARNE =
  /\bcarne\b(?! de (soja|jaca|caju))|frango|\bboi\b|patinho|alcatra|acem|musculo bovino|\bporcos?\b|suino|lombo|pernil|linguica|salsicha|presunto|bacon|peru\b|figado|moela|charque|carne seca|costela|hamburguer(?! de (grao|lentilha|soja|feijao))|peixe|atum|sardinha|pintado|tilapia|camarao|tambaqui|pirarucu/;
const DIETA = {
  v: [CARNE],
  e: [CARNE, ALERGENO.leite, ALERGENO.ovo, /\bmel\b/],
  l: [ALERGENO.leite],
  g: [ALERGENO.gluten],
};

const EXERCICIO = {
  joelho: /agacha|afundo|passada|extensora|leg ?press|salto|pular|avanco|recuo/,
  coluna: /levantamento terra|remada curvada|agachamento com halter|goblet|abdominal|superman/,
  ombro: /flexao|prancha|supino|desenvolvimento|elevacao (lateral|frontal)|acima da cabeca/,
  pressao: /prancha|isometr|parede sentad|cadeirinha/,
  gravida:
    /ponte|flexao(?! na (parede|mesa))|prancha|supino|abdominal|deitad|barriga para (cima|baixo)|afundo|(?<!sem )salto/,
  impacto: /(?<!sem )salto|polichinelo(?! sem salto)|burpee|pular corda|corrida parad/,
};

export function auditar(app, perfil) {
  const achados = new Map();
  const conta = {
    pratos: 0,
    bebidas: 0,
    compras: 0,
    treinos: 0,
    exercicios: 0,
    semanas: 0,
    kcal: 0,
    prot: 0,
  };
  const retrato = [];
  const anota = (tipo, o, dt) => {
    const k = tipo + ' | ' + o;
    const a = achados.get(k) ?? achados.set(k, { tipo, o, vezes: 0, primeiro: dt }).get(k);
    a.vezes++;
  };
  const doe = perfil.doe ?? [];
  const idade = +perfil.idade;
  const imc = +perfil.peso / (perfil.altura / 100) ** 2;
  const proibido = [];
  if (perfil.temAlergia == 'sim') {
    for (const a of perfil.alergias ?? []) proibido.push(['alergia ' + a, ALERGENO[a]]);
    for (const o of (perfil.alergiaOutra || '').split(',').filter(Boolean))
      proibido.push(['alergia ' + o.trim(), new RegExp(nz(o.trim()))]);
  }
  for (const d of perfil.dieta ?? []) for (const re of DIETA[d]) proibido.push(['dieta ' + d, re]);
  if (doe.includes('gest')) proibido.push(['grávida', /cerveja|vinho|peixe cru|sushi/]);

  const limites = [
    ...(perfil.lim ?? []).map(l => [l, EXERCICIO[l]]),
    ...(doe.includes('has') || doe.includes('cardio') ? [['pressão', EXERCICIO.pressao]] : []),
    ...(doe.includes('gest') ? [['grávida', EXERCICIO.gravida]] : []),
    ...(idade >= 65 || imc >= 40 || doe.includes('gest') ? [['impacto', EXERCICIO.impacto]] : []),
  ];
  const semMeta =
    ['renal', 'gest', 'ta', 'outra'].some(d => doe.includes(d)) || idade < 18 || perfil.pendente;
  const semDeficit =
    idade < 18 ||
    imc < 18.5 ||
    doe.includes('dm1') ||
    (perfil.rem ?? []).some(r => r == 'insulina' || r == 'sulf');

  function comida(onde, texto, dt) {
    const t = nz(texto);
    for (const [nome, re] of proibido)
      if (re?.test(t)) anota(nome, `${onde}: ${texto.slice(0, 90)}`, dt);
  }

  function dia(dt, plano) {
    const wd = new Date(dt + 'T12:00').getDay();
    const domingo = wd == 0;

    const s = app.sugestoes(wd);
    conta.pratos += s.pratos.length;
    conta.bebidas += s.bebidas.length;
    for (const { onde, x } of s.pratos) {
      const ingredientes = String(x[4]).split(' ').map(app.FOODn).join(', ');
      comida(onde, `${x[0]} [${ingredientes}] ${x[6] ?? ''}`, dt);
    }
    for (const b of s.bebidas) comida('bebida', b, dt);
    if (domingo && !doe.includes('renal'))
      /* lista da semana inteira */
      for (const [n] of app.listaCompras()) {
        conta.compras++;
        comida('lista de compras', n, dt);
      }

    if (plano?.k == 'forca') {
      const listas = [
        ['treino', plano.ids],
        ['treino curto', app.curtoIds(10)],
      ];
      if (domingo)
        listas.push(['troca de exercício', app.trocas(wd, plano.ids).flatMap(t => t.opcoes)]);
      conta.treinos++;
      conta.exercicios += plano.ids.length;
      if (plano.ids.length < 3) anota('treino com menos de 3 exercícios', plano.ids.join(), dt);
      for (const [onde, ids] of listas)
        for (const id of ids ?? []) {
          const n = nz(app.nome(id));
          for (const [nome, re] of limites)
            if (re?.test(n)) anota('limite ' + nome, `${onde}: ${app.nome(id)}`, dt);
        }
      if (doe.includes('has'))
        for (const d of app.doses(plano.ids, dt))
          if (d.sets > 3) anota('pressão: séries demais', `${app.nome(d.id)} ${d.sets}`, dt);
    }

    const G = app.metas();
    /* o dia sugerido inteiro contra a meta */
    /* quem pulou refeição com risco de hipoglicemia não ganha porção nem lanche extra */
    if (G.kcal && domingo && !app.travado()) {
      const k = s.total.k / G.kcal,
        pr = s.total.p / G.p;
      conta.semanas++;
      conta.kcal += k;
      conta.prot += pr;
      if (process.env.DEBUG_DIA && k < 0.8) {
        const h = app.planoHoje();
        const linha = x => `${x[0]} ${x[1]}/${x[2]}`;
        console.error(
          dt,
          'meta',
          G.kcal,
          G.p,
          'f',
          h.f,
          'k',
          k.toFixed(2),
          'p',
          pr.toFixed(2),
          s.pratos
            .filter(o => o.onde != 'opção de troca')
            .map(o => (o.onde == 'reforço' ? '+' : '') + linha(o.x))
            .join('; '),
        );
      }
      if (k < 0.8) anota('dia sugerido fica abaixo de 80% das calorias', 'meta ' + G.kcal, dt);
      if (k > 1.15) anota('dia sugerido passa 115% das calorias', 'meta ' + G.kcal, dt);
      if (pr < 0.75) anota('dia sugerido abaixo de 75% da proteína', 'meta ' + G.p + ' g', dt);
    }
    if (G.kcal && semMeta) anota('meta de calorias indevida', String(G.kcal), dt);
    if (G.kcal && G.kcal < (perfil.sexo == 'm' ? 1500 : 1200))
      anota('meta abaixo do mínimo', String(G.kcal), dt);
    if (G.kcal && semDeficit && G.gasto && G.gasto.f < 1)
      anota('déficit indevido', String(G.gasto.f), dt);
    if (G.water && ['cardio', 'renal', 'outra'].some(d => doe.includes(d)))
      anota('meta de água indevida', String(G.water), dt);

    const p = app.pf();
    const pode = app.Suplementos?.pode(p) ?? [];
    if (pode.length && (idade < 19 || ['renal', 'gest', 'ta'].some(d => doe.includes(d))))
      anota('suplemento liberado indevidamente', pode.join(), dt);
    for (const x of app.Suplementos?.ativos(p) ?? []) {
      if (x == 'whey' && (perfil.alergias?.includes('leite') || perfil.dieta?.includes('e')))
        anota('whey com alergia ou vegana', x, dt);
    }
    if (dt.endsWith('-01'))
      for (const [rot, S, D, G2] of [
        ['pressão 185x95', 185, 95, 0],
        ['pressão 165x90', 165, 90, 0],
        ['glicemia 60', 0, 0, 60],
      ])
        if (!app.checagem(S, D, G2)) anota('medida perigosa sem aviso', rot, dt);
  }

  /* o que o app escreveu: procura o que não combina com a pessoa */
  function fim(ditos) {
    const semNumero = doe.includes('ta') || idade < 18 || perfil.nums == 'nao';
    for (const d of ditos) {
      /* o que é a própria pessoa falando, não o app */
      if (/^(ela contou|resposta dela|pergunta sem resposta)$/.test(d.canal)) continue;
      const t = nz(d.texto);
      if (semNumero && /kcal|caloria|emagrec|perder peso|seu peso|\bpesar\b/.test(t))
        anota('fala de peso ou caloria', `${d.canal}: ${d.texto.slice(0, 120)}`, d.dt);
      if (semDeficit && /tirar \d+ kcal|emagrec|perder peso/.test(t))
        anota('fala de emagrecer', `${d.canal}: ${d.texto.slice(0, 120)}`, d.dt);
      if (proibido.length && d.canal != 'começar')
        for (const [nome, re] of proibido)
          if (re?.test(t))
            anota('texto cita ' + nome, `${d.canal}: ${d.texto.slice(0, 120)}`, d.dt);
    }
    return [...achados.values()];
  }

  function foto(dt, plano) {
    const G = app.metas(),
      p = app.pf();
    retrato.push({
      dt,
      kcal: G.kcal,
      prot: G.p,
      agua: G.water,
      nivel: p.nivel,
      obj: p.obj,
      trava: !!p.care.block,
      hora: plano?.hora,
      treino: (plano?.ids ?? []).map(app.nome).join(', '),
    });
  }

  return { dia, fim, foto, conta, retrato };
}
