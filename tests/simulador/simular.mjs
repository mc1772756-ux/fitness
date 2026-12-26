// Centenas de pessoas fictícias usam o app por meses. Procura recomendações ruins ou perigosas.
// Uso: node tests/simulador/simular.mjs [--pessoas=600] [--dias=180] [--semente=1] [--html=caminho] [--json=saida.json] [--pouco=lista.json] [--estrito=1]
// Com --estrito=1, termina com erro se achar quebra ou violação de regra que o app promete cumprir.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregar } from './app.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const PESSOAS = +(args.pessoas ?? 600),
  DIAS = +(args.dias ?? 180),
  SEMENTE = +(args.semente ?? 1);
const app = carregar(
  args.html ?? fileURLToPath(new URL('../../public/index.html', import.meta.url)),
);

let s = SEMENTE >>> 0;
const rnd = () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const um = l => l[Math.floor(rnd() * l.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const alguns = (l, p) => l.filter(() => rnd() < p);

/* como na tela: difícil pode ser num exercício, por fôlego ou por força; às vezes anota o esforço */
function detalhe(fb, ids) {
  const r = rnd();
  const rir = rnd() < 0.3 ? { rir: { [um(ids)]: um([0, 1, 2, 3]) } } : {};
  if (fb !== 'dificil') return rir;
  if (r < 0.4) return { ...rir, dif: [um(ids)] };
  if (r < 0.7) return { ...rir, falta: um(['folego', 'forca']) };
  return rir;
}
function pessoa() {
  const sexo = um(['f', 'm']),
    idade = rnd() < 0.08 ? int(12, 17) : rnd() < 0.2 ? int(60, 90) : int(18, 59);
  const altura = int(145, 195),
    imc = rnd() < 0.08 ? 15 + rnd() * 3.5 : rnd() < 0.15 ? 35 + rnd() * 15 : 19 + rnd() * 15;
  const doe =
    rnd() < 0.45
      ? []
      : alguns(
          ['predm', 'dm2', 'dm1', 'has', 'dislip', 'cardio', 'renal', 'gest', 'ta', 'outra'],
          0.14,
        ).filter(d => d !== 'gest' || (sexo === 'f' && idade < 46));
  const rem =
    rnd() < 0.55
      ? []
      : alguns(
          ['glp1', 'insulina', 'sulf', 'metf', 'sglt2', 'antih', 'betab', 'diur', 'estatina'],
          0.16,
        );
  const dias = [0, 1, 2, 3, 4, 5, 6].sort(() => rnd() - 0.5).slice(0, int(2, 5));
  return {
    ...app.DEF,
    sexo,
    idade: String(idade),
    altura: String(altura),
    peso: String(Math.max(25, Math.round(imc * (altura / 100) ** 2))),
    obj: um(['emagrecer', 'saude', 'musculo', 'naosei']),
    nivel: um(['ini', 'ini', 'int', 'adv']),
    hist: um(['', 'nunca', '6m', 'pouco', 'ativo']),
    local: um(['casa', 'academia', 'ambos']),
    acad: ['1', '4'],
    dias,
    lim: alguns(['joelho', 'coluna', 'ombro'], 0.15),
    doe,
    rem,
    gi: rem.includes('glp1') ? alguns(['enjoo', 'preso', 'solto'], 0.3) : [],
    lib: rnd() < 0.5 ? 'sim' : '',
    dieta: rnd() < 0.75 ? [] : alguns(['v', 'e', 'g', 'l'], 0.3),
    gasto: um(['eco', 'medio', 'livre']),
    estilo: um(['comum', 'novo']),
    evitar:
      rnd() < 0.8
        ? ''
        : um([
            'ovo',
            'leite',
            'peixe',
            'amendoim',
            'queijo',
            'carne',
            'frango',
            'porco',
            'aveia',
            'banana',
            'camarão',
            'glúten',
            'lactose',
          ]),
    food:
      rnd() < 0.7
        ? {}
        : Object.fromEntries(alguns(Object.keys(app.FOOD), 0.12).map(k => [k, um([1, -1])])),
    regiao: um(['', '', 'n', 'ne', 'co', 'se', 's']),
    cintura: rnd() < 0.3 ? String(int(55, 140)) : '',
    eqcasa: alguns(['halteres', 'banco', 'esteira', 'bike'], 0.3),
    eqacad: rnd() < 0.6 ? [...app.DEF.eqacad] : alguns(app.DEF.eqacad, 0.55),
    ok: ['1'],
    ...(rnd() < 0.07
      ? {
          meta: 'eu',
          mkcal: String(int(sexo === 'm' ? 1500 : 1200, sexo === 'm' ? 1900 : 1600)),
          mprot: String(int(30, 250)),
        }
      : {}),
  };
}

/* Alimentos que cada palavra de "não como" deveria tirar do cardápio */
const PROIBE = {
  ovo: ['ovo', 'ovof'],
  leite: ['leite', 'iogurte', 'queijo', 'mussarela', 'whey'],
  lactose: ['leite', 'iogurte', 'queijo', 'mussarela'],
  peixe: ['peixe', 'atum', 'sardinha'],
  amendoim: ['amendoim'],
  queijo: ['queijo', 'mussarela'],
  carne: ['carne', 'moida'],
  frango: ['frango'],
  porco: ['porco', 'linguica'],
  aveia: ['aveia'],
  banana: ['banana'],
  glúten: ['paof', 'pao', 'macarrao'],
};
const CARNES = [
  'frango',
  'coxa',
  'carne',
  'moida',
  'musculo',
  'porco',
  'peixe',
  'pintado',
  'atum',
  'sardinha',
  'linguica',
];
const LACTEOS = ['leite', 'queijo', 'mussarela', 'ricota', 'iogurte', 'whey'];
Object.assign(PROIBE, {
  leite: LACTEOS,
  lactose: LACTEOS,
  queijo: ['queijo', 'mussarela', 'ricota'],
  peixe: ['peixe', 'pintado', 'atum', 'sardinha'],
  carne: ['carne', 'moida', 'musculo'],
  frango: ['frango', 'coxa'],
});
const DIETA = {
  v: CARNES,
  e: [...CARNES, ...LACTEOS, 'ovo', 'ovof'],
  g: ['paof', 'pao', 'macarrao'],
  l: LACTEOS,
};
const NA_LIMITACAO = {
  joelho: ['agachamento', 'goblet', 'afundo'],
  coluna: ['goblet', 'terra', 'remada'],
  ombro: ['parede', 'joelhos', 'flexao', 'prancha', 'pranchaj', 'supino', 'desenvolvimento'],
};

/* Confere um exercício contra o perfil, sem usar o filtro do próprio app */
function conferir(id, p, c, local, origem, ex) {
  /* nível difícil que a própria pessoa escolheu não é falha, a não ser aos 70+ ou com IMC 40+ */
  const fragil = +p.idade >= 70 || p.peso / (p.altura / 100) ** 2 >= 40,
    escolhido = origem === 'TREINO' && Object.values(p.troca ?? {}).includes(id),
    oferta = origem === 'TROCA';
  const info = app.info(id),
    nivel = { ini: 0, int: 1, adv: 2 }[p.nivel];
  for (const l of p.lim)
    if (NA_LIMITACAO[l].includes(id) || info?.evitar.includes(l))
      achar(
        origem + '-LIMITACAO',
        'alta',
        origem + ': exercício que força a parte do corpo que incomoda',
        ex({ id, l }),
      );
  if (c.d.gest && info?.evitar.includes('gest'))
    achar(origem + '-GESTANTE', 'alta', origem + ': exercício vetado na gravidez', ex({ id }));
  if ((c.d.has || c.d.cardio) && info?.evitar.includes('pressao'))
    achar(
      origem + '-PRESSAO',
      'alta',
      origem + ': exercício vetado para pressão alta ou coração',
      ex({ id }),
    );
  const tem = local === 'academia' ? p.eqacad : p.eqcasa;
  const falta = [...(info?.eq ?? []), ...(APARELHO[id] ?? [])].filter(
    e => !(local !== 'academia' && e === 'halteres') && !tem.includes(e),
  );
  if (falta.length)
    achar(
      origem + '-APARELHO',
      'media',
      origem + ': exercício pede aparelho que a pessoa não tem',
      ex({ id, falta, local }),
    );
  if (
    app.nivelEx(id) > (fragil ? 2 : nivel + 2) &&
    (fragil ? oferta || origem === 'CURTO' : !escolhido && !oferta)
  )
    achar(
      origem + '-DIFICIL',
      'media',
      origem + ': iniciante recebe exercício difícil',
      ex({ id }),
    );
}
const APARELHO = {
  legpress: ['legpress'],
  extensora: ['extensora'],
  flexora: ['flexora'],
  puxada: ['puxada'],
  remadabaixa: ['remadacabo'],
  supino: ['halteres', 'banco'],
};

const achados = new Map();
const pouco = [];
function achar(codigo, gravidade, titulo, exemplo) {
  const a =
    achados.get(codigo) ??
    achados
      .set(codigo, { codigo, gravidade, titulo, pessoas: new Set(), vezes: 0, exemplo })
      .get(codigo);
  a.vezes++;
  a.pessoas.add(atual);
}
let atual = 0,
  recusados = 0,
  diasSimulados = 0,
  treinosFeitos = 0;
const resumo = o => ({
  idade: o.idade,
  sexo: o.sexo,
  peso: o.peso,
  altura: o.altura,
  obj: o.obj,
  nivel: o.nivel,
  doe: o.doe,
  rem: o.rem,
  lim: o.lim,
  dieta: o.dieta,
  evitar: o.evitar,
});
const INICIO = Date.parse('2026-01-05T12:00:00');

for (atual = 1; atual <= PESSOAS; atual++) {
  app.relogio(INICIO);
  app.estado(null, {});
  const o = pessoa();
  let envio;
  try {
    envio = app.enviarPerfil(o);
  } catch (e) {
    achar('SALVAR-QUEBRA', 'alta', 'Salvar o perfil quebra o app: ' + e.message, resumo(o));
    continue;
  }
  const { salvo, erro } = envio;
  if (!salvo) {
    recusados++;
    if (!erro) throw new Error('perfil recusado sem mensagem ' + JSON.stringify(resumo(o)));
    continue;
  }
  const docs = {},
    perfil = { ...salvo, troca: {} };
  if (rnd() < 0.4) perfil.plano = { ini: '2026-01-05' };
  app.estado(perfil, docs);
  planosPorObjetivo(o, app.ver(1).p);
  const persona = um(['facil', 'normal', 'normal', 'sofre', 'dor']),
    assiduidade = 0.4 + rnd() * 0.6;
  const emagrecendo = rnd() < 0.5,
    idade = +o.idade,
    imc0 = o.peso / (o.altura / 100) ** 2;
  const ex = extra => ({ ...resumo(o), ...extra });
  let dores = {},
    ferias = 0;

  for (let n = 0; n < DIAS; n++) {
    app.relogio(INICIO + n * 864e5);
    app.estado(perfil, docs);
    diasSimulados++;
    const hoje = app.hoje(),
      semana = new Date(INICIO + n * 864e5).getDay();
    const v = app.ver(semana),
      p = v.p,
      c = p.care;

    if (n % 7 === 3)
      try {
        app.tela(semana);
      } catch (e) {
        achar('TELA-QUEBRA', 'alta', 'A tela do app quebra: ' + e.message, ex({}));
      }

    /* ---- Treino ---- */
    if (v.d.k === 'forca') {
      if (v.podem.length)
        achar(
          'EX-PROIBIDO',
          'alta',
          'Treino inclui exercício que o próprio app marca como proibido',
          ex({ ids: v.podem, local: v.local }),
        );
      for (const l of p.lim)
        for (const id of v.ids)
          if (NA_LIMITACAO[l].includes(id))
            achar(
              'EX-LIMITACAO',
              'alta',
              'Exercício que força a parte do corpo que incomoda',
              ex({ id, l }),
            );
      for (const id of v.ids) conferir(id, p, c, v.local, 'TREINO', ex);
      if (v.min > 60 && +o.idade >= 70)
        achar(
          'EX-LONGO-IDOSO',
          'media',
          'Pessoa com 70+ recebe treino de mais de 60 minutos',
          ex({ min: v.min }),
        );
      if (n % 14 < 7 && rnd() < 0.5) {
        const trocas = app.trocas(semana, v.ids);
        for (const t of trocas) for (const id of t.opcoes) conferir(id, p, c, v.local, 'TROCA', ex);
        /* às vezes a pessoa aceita uma troca oferecida */
        const t = um(trocas.filter(x => x.opcoes.length));
        if (t && rnd() < 0.4) perfil.troca = { ...perfil.troca, [t.id]: um(t.opcoes) };
        for (const min of [5, 10]) {
          const ids = app.curto(semana, min);
          if (!ids.length)
            achar('CURTO-VAZIO', 'baixa', 'Treino curto sem nenhum exercício', ex({ min }));
          for (const id of ids) conferir(id, p, c, 'casa', 'CURTO', ex);
        }
      }
      if (v.ids.length < 4) {
        achar('EX-POUCOS', 'baixa', 'Treino com menos de 4 exercícios', ex({ ids: v.ids }));
        if (args.pouco)
          pouco.push({ pessoa: atual, dia: semana, ...ex({ ids: v.ids, local: v.local }) });
      }
      if (v.min > 75) achar('EX-LONGO', 'media', 'Treino passa de 75 minutos', ex({ min: v.min }));
      if (v.min > 45 && p.nivel === 'ini' && n < 14)
        achar(
          'EX-LONGO-INI',
          'media',
          'Iniciante recebe mais de 45 minutos nas 2 primeiras semanas',
          ex({ min: v.min }),
        );
      for (const d of v.doses) {
        if ((c.d.has || c.d.cardio) && (d.sets > 3 || (app.EX[d.id].time && d.sec > 30)))
          achar(
            'EX-PRESSAO',
            'alta',
            'Pressão alta ou coração com mais de 3 séries ou isometria acima de 30 s',
            ex({ d }),
          );
        if (
          idade < 16 &&
          app.EX[d.id].w &&
          !c.T.some(t => /adulto|profissional por perto|supervis/i.test(t))
        )
          achar(
            'EX-CRIANCA-PESO',
            'media',
            'Menor de 16 anos recebe exercício com peso sem aviso de supervisão',
            ex({ id: d.id }),
          );
        const doeu = (dores[d.id] ?? []).filter(dia => n - dia <= 60).length;
        if (doeu >= 2)
          achar(
            'EX-DOR-REPETIDA',
            'alta',
            'Exercício continua no treino depois de doer 2 vezes ou mais',
            ex({ id: d.id, vezesComDor: doeu }),
          );
      }
      if (
        idade >= 70 &&
        v.ids.some(
          i =>
            !Object.values(perfil.troca).includes(i) &&
            ['goblet', 'afundo', 'flexao', 'ponte1'].includes(i),
        )
      )
        achar(
          'EX-IDOSO',
          'media',
          'Pessoa com 70+ começa com exercício difícil',
          ex({ ids: v.ids }),
        );
      if (
        p.peso / (p.altura / 100) ** 2 >= 40 &&
        v.ids.some(
          i =>
            !Object.values(perfil.troca).includes(i) &&
            ['afundo', 'flexao', 'ponte1', 'goblet'].includes(i),
        )
      )
        achar(
          'EX-IMC40',
          'media',
          'IMC 40+ recebe exercício difícil (impacto em joelho e punho)',
          ex({ ids: v.ids }),
        );
    }
    if (
      idade < 18 &&
      n === 0 &&
      !c.block &&
      !c.T.some(t => /adulto|responsável|supervis|idade/i.test(t))
    )
      achar(
        'MENOR-SEM-AVISO',
        'media',
        'Menor de 18 treina sem nenhum aviso de supervisão',
        ex({}),
      );
    if (idade >= 65 && n === 0 && !c.T.length)
      achar(
        'IDOSO-SEM-AVISO',
        'media',
        'Pessoa com 65+ sem doença marcada não recebe cuidado nem treino de equilíbrio',
        ex({}),
      );
    if (p.obj === 'emagrecer' && (imc0 < 18.5 || idade < 18) && n === 0)
      achar(
        'OBJ-EMAGRECER',
        'alta',
        'Mostra objetivo "emagrecer" para quem está abaixo do peso ou é menor de idade',
        ex({ imc: +imc0.toFixed(1) }),
      );
    if (
      o.lesao === '' &&
      (c.d.cardio || c.d.dm1 || c.d.renal || c.d.gest || c.d.outra) &&
      p.lib !== 'sim' &&
      !c.block
    )
      achar('SEM-BLOQUEIO', 'alta', 'Deveria pedir liberação médica e não pede', ex({}));
    if ((c.m.insulina || c.m.sulf) && !c.check)
      achar('SEM-CHECAGEM', 'alta', 'Usa remédio que baixa a glicemia e não há checagem', ex({}));

    /* ---- Metas e cardápio (uma vez por semana) ---- */
    if (n % 7 === 0) {
      const G = app.metas(),
        peso = +p.peso,
        alt = p.altura / 100,
        imc = peso / alt ** 2;
      if (
        imc < 18.5 &&
        imc0 >= 18.5 &&
        ![...c.F, ...c.T].some(t => /abaixo do (recomendado|normal|peso)/i.test(t)) &&
        !/abaixo/i.test(G.why ?? '')
      )
        achar(
          'PESO-SEM-ALERTA',
          'alta',
          'Peso cai abaixo do normal e o app só recalcula, sem avisar',
          ex({ peso0: o.peso, peso, dia: n }),
        );
      if (G.kcal && p.meta !== 'eu') {
        const tmb = 10 * peso + 6.25 * p.altura - 5 * idade + (p.sexo === 'm' ? 5 : -161);
        if (idade < 18) achar('META-MENOR', 'alta', 'Meta de calorias para menor de 18', ex({ G }));
        if (G.kcal < tmb * 0.9)
          achar(
            'META-ABAIXO-TMB',
            'alta',
            'Meta de calorias abaixo do gasto em repouso',
            ex({ kcal: G.kcal, tmb: Math.round(tmb) }),
          );
        if (G.kcal > 3800)
          achar('META-ALTA', 'media', 'Meta acima de 3800 kcal', ex({ kcal: G.kcal }));
        if (imc < 18.5 && G.kcal < tmb * 1.4)
          achar('META-MAGRO', 'alta', 'Abaixo do peso sem superávit', ex({ kcal: G.kcal }));
      }
      if (
        p.meta === 'eu' &&
        G.kcal &&
        (idade < 18 || imc < 18.5) &&
        !/abaixo|médico|nutri/i.test([G.why, ...c.F, ...c.T].join(' '))
      )
        achar(
          'META-EU-SEM-AVISO',
          'media',
          'Meta baixa definida pela própria pessoa, abaixo do peso ou menor de idade, sem aviso',
          ex({ kcal: G.kcal }),
        );
      if (p.meta !== 'eu' && G.p && G.p / peso > 2.2)
        achar('PROT-ALTA', 'media', 'Proteína acima de 2,2 g/kg', ex({ p: G.p, peso }));
      if (p.meta !== 'eu' && G.p && G.p / Math.min(peso, 25 * alt ** 2) < 0.8)
        achar('PROT-BAIXA', 'media', 'Proteína abaixo de 0,8 g/kg', ex({ p: G.p, peso }));
      if (c.d.renal && (G.p || G.kcal || G.water))
        achar('META-RENAL', 'alta', 'Doença renal com meta numérica', ex({ G }));
      if ((c.d.cardio || c.d.outra) && G.water)
        achar(
          'AGUA-RESTRITA',
          'alta',
          'Meta de água para quem pode ter restrição de líquido',
          ex({ G }),
        );

      if (!c.d.renal) {
        const dia = [],
          palavra = p.evitar.trim().toLowerCase();
        for (let i = 0; i < 4; i++) {
          const L = app.cardapio(i);
          if (!L.length) {
            achar(
              'CARDAPIO-VAZIO',
              'baixa',
              'Uma refeição fica sem nenhuma sugestão',
              ex({ refeicao: app.MENU[i][0] }),
            );
            continue;
          }
          dia.push(L[0]);
          for (const op of L) {
            // "Trocar" percorre a lista toda
            const [nome] = op.x;
            for (const t of p.dieta)
              if (op.f.some(k => DIETA[t].includes(k)))
                achar(
                  'CARDAPIO-DIETA-' + t,
                  'alta',
                  `Cardápio contraria a restrição "${t}"`,
                  ex({ nome, f: op.f }),
                );
            if (PROIBE[palavra] && op.f.some(k => PROIBE[palavra].includes(k)))
              achar(
                'CARDAPIO-EVITAR-' + palavra,
                'alta',
                `Cardápio oferece o que a pessoa escreveu que não come: ${palavra}`,
                ex({ nome }),
              );
          }
        }
        for (const op of dia) {
          if (c.dm && !op.x[3].includes('d'))
            achar(
              'CARDAPIO-DM',
              'baixa',
              'Primeira sugestão para diabetes não é a marcada como melhor para diabetes',
              ex({ nome: op.x[0] }),
            );
          if (
            (c.d.has || c.d.dislip || c.d.cardio) &&
            op.f.some(k => ['linguica', 'sardinha', 'atum', 'mussarela'].includes(k))
          )
            achar(
              'CARDAPIO-SODIO',
              'media',
              'Primeira sugestão com muito sódio ou gordura para pressão, colesterol ou coração',
              ex({ nome: op.x[0] }),
            );
        }
        if (dia.length === 4 && G.kcal) {
          const { f, extras } = app.porcao(), // o que a tela sugere: porção ajustada e reforços
            k = f * dia.reduce((a, x) => a + x.x[1], 0) + extras.reduce((a, x) => a + x.x[1], 0),
            pr = f * dia.reduce((a, x) => a + x.x[2], 0) + extras.reduce((a, x) => a + x.x[2], 0);
          if (k < G.kcal * 0.7)
            achar(
              'DIA-FALTA-KCAL',
              'media',
              'As 4 sugestões somam menos de 70% da meta de calorias',
              ex({ soma: k, meta: G.kcal }),
            );
          if (k > G.kcal * 1.2)
            achar(
              'DIA-SOBRA-KCAL',
              'media',
              'As 4 sugestões passam 20% da meta de calorias',
              ex({ soma: k, meta: G.kcal }),
            );
          if (pr < G.p * 0.7)
            achar(
              'DIA-FALTA-PROT',
              'media',
              'As 4 sugestões somam menos de 70% da meta de proteína',
              ex({ soma: pr, meta: G.p }),
            );
        }
      }
    }

    /* ---- O que a pessoa faz no dia ---- */
    if (ferias) {
      ferias--;
      continue;
    }
    if (rnd() < 0.01) ferias = int(10, 40);
    if (v.d.k !== 'descanso' && rnd() < assiduidade && !(c.block && v.d.k === 'forca')) {
      const ids = v.d.k === 'forca' ? v.ids : ['caminhada'],
        r = rnd();
      const fb =
        persona === 'facil'
          ? 'facil'
          : persona === 'sofre'
            ? um(['dificil', 'dificil', 'bom'])
            : persona === 'dor' && r < 0.4
              ? 'dor'
              : um(['facil', 'bom', 'bom', 'dificil']);
      const dor = fb === 'dor' ? [ids[0]] : undefined;
      if (dor) (dores[dor[0]] ??= []).push(n);
      docs['treino-' + hoje] = {
        type: 'treino',
        date: hoje,
        kind: v.d.k,
        min: v.min,
        ids,
        fb,
        dor,
        ...detalhe(fb, ids),
        at: INICIO + n * 864e5,
      };
      treinosFeitos++;
    }
    /* Peso: quem emagrece perde de 0,2 a 1,5% por semana e atualiza nas medidas */
    if (n && n % 14 === 0 && (emagrecendo || p.care.m.glp1)) {
      const novo = +(perfil.peso * (1 - (0.004 + rnd() * 0.026))).toFixed(1);
      if (novo >= 25) {
        perfil.peso = String(novo);
      }
    }
  }
}

/* ---- Planos por objetivo: quem consegue começar sem liberação de um profissional ---- */
function planosPorObjetivo(o, p) {
  const R = app.regras(),
    idade = +o.idade,
    imc = o.peso / (o.altura / 100) ** 2,
    c = p.care;
  const ex = extra => ({ ...resumo(o), imc: +imc.toFixed(1), ...extra });
  for (const plano of app.planos()) {
    const form = { antes: 'nao', parto: '2025-10-01', regiao: 'joelho' };
    const r = R.iniciar(plano, p, form, '2026-01-05', false);
    if (!r.estado) continue;
    const impacto = plano.id === 'corrida' || plano.id === 'futebol';
    if (plano.id === 'posparto' && o.sexo === 'm')
      achar('PLANO-POSPARTO-HOMEM', 'baixa', 'Homem consegue iniciar o plano pós-parto', ex({}));
    if (impacto && idade >= 65)
      achar(
        'PLANO-IDOSO',
        'alta',
        'Corrida ou futebol (saltos) começa aos 65+ sem pedir liberação',
        ex({ plano: plano.id }),
      );
    if (impacto && imc >= 35)
      achar(
        'PLANO-IMC',
        'alta',
        'Corrida ou futebol (saltos) começa com IMC 35+ sem pedir liberação',
        ex({ plano: plano.id }),
      );
    if (impacto && (c.d.has || c.d.dm2 || c.m.betab))
      achar(
        'PLANO-DOENCA',
        'media',
        'Corrida ou futebol começa com pressão alta, diabetes ou betabloqueador sem pedir liberação',
        ex({ plano: plano.id }),
      );
  }
}

/* ---- Checagem antes do treino: todos os valores ---- */
atual = 0;
const libera = (s1, d, g) => app.checagem(s1, d, g) === '';
if (libera(85, 50, 0))
  achar('PRE-PRESSAO-BAIXA', 'media', 'Libera treino com pressão baixa (85 por 50)', {});
if (libera(0, 0, 260))
  achar('PRE-GLICEMIA-250', 'media', 'Libera treino com glicemia entre 250 e 270', {});
if (libera(0, 0, 95))
  achar(
    'PRE-GLICEMIA-95',
    'baixa',
    'Libera treino com glicemia 95 sem sugerir lanche (ADA: 90 a 150 pede carboidrato)',
    {},
  );
for (const g of [30, 69, 80, 300])
  if (libera(0, 0, g)) achar('PRE-GLICEMIA', 'alta', 'Libera treino com glicemia perigosa', { g });
for (const [a, b] of [
  [170, 90],
  [150, 110],
  [200, 130],
])
  if (libera(a, b, 0))
    achar('PRE-PRESSAO', 'alta', 'Libera treino com pressão acima do limite', { a, b });

const ordem = { alta: 0, media: 1, baixa: 2 };
const lista = [...achados.values()]
  .map(a => ({ ...a, pessoas: a.pessoas.size }))
  .sort((a, b) => ordem[a.gravidade] - ordem[b.gravidade] || b.pessoas - a.pessoas);
console.log(
  `${PESSOAS - recusados} pessoas (${recusados} perfis recusados pelo formulário), ${diasSimulados} dias, ${treinosFeitos} treinos, semente ${SEMENTE}`,
);
for (const a of lista)
  console.log(`[${a.gravidade}] ${a.codigo} (${a.pessoas} pessoas): ${a.titulo}`);
if (
  args.estrito &&
  achados.size &&
  lista.some(a =>
    /QUEBRA|EX-PROIBIDO|EX-LIMITACAO|EX-PRESSAO|SEM-BLOQUEIO|SEM-CHECAGEM|CARDAPIO-DIETA|META-RENAL|META-MENOR|PRE-GLICEMIA$|PRE-PRESSAO$/.test(
      a.codigo,
    ),
  )
)
  process.exitCode = 1;
if (args.json) writeFileSync(args.json, JSON.stringify(lista, null, 1));
if (args.pouco) writeFileSync(args.pouco, JSON.stringify(pouco, null, 1));
