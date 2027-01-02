// Uma pessoa inventada usa o app por 1 ano, dia a dia, com relógio falso e o código real.
// Uso: node tools/gerar.mjs && node tests/simulador/um-ano.mjs [--semente=1] [--saida=um-ano.json]
// Ideia nova do app: pôr o módulo em EXTRAS e registrar o que ele diz em `fala()`.
process.env.TZ = 'America/Sao_Paulo';
import { writeFileSync } from 'node:fs';
import { carregar } from './app.mjs';
import * as CARLA from './um-ano-pessoa.mjs';
import { PESSOAS as VINTE } from './pessoas.mjs';
import { PESSOAS as DUZENTAS } from './pessoas200.mjs';
import { auditar } from './auditoria.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const SEMENTE = +(args.semente ?? 1);
/* --pessoa=N troca a Carla por uma de pessoas.mjs, ou de pessoas200.mjs com --lista=200 */
const PESSOAS = args.lista == '200' ? DUZENTAS : VINTE;
const { PERFIL, VERDADE, PERIODOS, CONTA, INSISTE, rotulo } =
  args.pessoa === undefined ? CARLA : PESSOAS[+args.pessoa];
const { INICIO } = CARLA;
const DIAS = +(args.dias ?? CARLA.DIAS);

const app = carregar(undefined, {
  /* guarda quem desenha na tela, para pintar a barra "quanto eu te conheço" */
  antes: 'globalThis.__pintores = []; window.Design = { aoPintar: f => __pintores.push(f) };',
  extras:
    /^(memoria\/(datas|assunto|imprevistos|imprevisto-tela|contos|carta|carta-tela|avisos|antes|volta-pergunta|conhece|conhece-tela|comparar|nao|validade|dia|especiais)|padroes\/(contas|ideias)|retro\/(dados|frases)|recomeco\/regras|voz\/frase-fim|plano\/energia|sono\/sono-analise|evolucao\/dados|cardapio\/(favoritos|repetir|prato|botoes))\.js$/,
  ponte: `
  Object.assign(globalThis.__app, {
    contar(texto) { if (!window.Respostas.conversa) return '';
      const c = Respostas.conversa(Perguntas.entender(texto), texto)[0];
      if (!c) return '';
      c.b[0]?.faz();
      return c.t + ' ' + c.linhas.join(' '); },
    barra() { if (!window.Conhece) return null;
      if (!globalThis.__espia) { globalThis.__espia = Conhece.conta;
        Conhece.conta = e => (globalThis.__barra = __espia(e)); }
      globalThis.__barra = null; tab = 'inicio'; __pintores.forEach(f => f()); return __barra; },
    apareceu: (id, dt) => window.Avisos?.apareceu(id, dt),
    semear(n) { let s = n >>> 0; Math.random = () => { s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
    pronto() { loaded = true; },
    estadoAtual: () => ({ prof, docs }),
    salvar: (id, v) => save(id, v),
    perfil: campos => save('perfil', { ...prof, ...campos }),
    dia(dt) { sel = new Date(dt + 'T12:00').getDay(); lugar = null; const d = planOf(dt);
      const ids = d.k == 'forca' ? session(d.v, sel) : [];
      return { k: d.k, v: d.v, ids, min: d.k == 'forca' ? mins(d.v, sel, dt) : d.min || 0, hora: pf().hora }; },
    doses: (ids, dt) => ids.map(id => ({ id, ...doseDe(id, evo(), dt) })),
    treinar(dt, k, min, ids, extra) { sessao = { series: {}, rir: {}, peso: {} };
      if (k == 'forca') for (const x of extra.series) { sessao.series[x.id] = x.sets;
        if (x.rir !== undefined) sessao.rir[x.id] = x.rir;
        if (x.kg) gravarCarga(x.id, x.kg, x.reps, x.rir); }
      finish(dt, k, min, ids, null, extra.curto); },
    responder: (dt, r) => Resposta.aplicar(dt, r),
    temPeso: id => comPeso(id),
    cargaDe: id => cargas(id).at(-1),
    curtoIds(min) { sel = new Date().getDay(); lugar = null; const p = pf();
      return Viagem.montar(min, { nivel: L[p.nivel], cuidado: false, pode: x => podeEx(x) && !doeu(x), dose: x => doseDe(x), EX }).ids; },
    nome: id => EX[id]?.n || id,
    prato: i => pickOf(i)[0]?.[0] || '',
    comer(i) { const [x, , o] = pickOf(i); if (!x) return ''; const f = planoHoje().f[i], q = o ? fatorDe(o, f) : f,
        v = porcaoHoje(x, q, o?.fixa || o?.marmita ? 1 : descontoHoje(q)[i]);
      addMeal(MENU[i][0], [{ n: x[0], kcal: v.kcal / q, p: v.p / q, q }], true); return x[0]; },
    anotar: (i, item) => addMeal(MENU[i][0], [item], true),
    agua: n => water(n),
    proxima: i => { menuPick[i]++; },
    recusar: nome => Prato.recusar(nome),
    frequentes: () => Repetir.frequentes(docs, 4).map(m => m.items.map(x => x.n).join(', ')),
    pesar(kg) { logMed('peso', kg, undefined, +prof.peso); save('perfil', { ...prof, peso: String(kg) }); },
    gosto: id => marcarGosto(id),
    fora: id => naoQuero(id),
    horaTreino: (dt, min) => horaTreino(new Date(dt + 'T12:00').getDay(), min, dt)?.h,
    travas: () => { const p = pf(); return { block: !!p.care.block, pend: !!p.pend, meta: goals().p }; },
    energia() { const p = pf(), G = goals(); if (!G.gasto || !podeAjustar(p)) return null;
      return Energia.propor({ docs, hoje: today(), ajuste: p.ajuste, obj: p.obj, f: G.gasto.f, meta: G.kcal, piso: G.gasto.piso }); },
    domingo() { const feitos = semanaDocs('treino'), W = weekPlan();
      return ajusteDaSemana(feitos, W.n, feitos.filter(t => t.kind == 'caminhada').reduce((s, t) => s + (t.min || 0), 0), W.walk).txt; },
    humorTexto: v => textoHumor(v),
    X: { PadroesIdeias: globalThis.PadroesIdeias, RetroDados: globalThis.RetroDados, Frases: window.Frases,
      FraseFim: window.FraseFim, Ajuste, Pausa, Recomeco: window.Recomeco },
  });`,
});

/* sorte repetível, separada da do app */
let s = SEMENTE >>> 0;
const rnd = () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const um = l => l[Math.floor(rnd() * l.length)];
const chance = p => rnd() < p;

const soma = (dt, n) => new Date(Date.parse(dt + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const quando = (dt, h) => app.relogio(new Date(`${dt}T${h}:00`).getTime());
const mesDe = dt => (dt.startsWith('2028') ? 12 : +dt.slice(5, 7));

/* como ela responde quando o app pergunta de volta */
function responderPergunta(r) {
  const achar = re => r.b.find(b => re.test(b.r)) ?? r.b[0];
  if (r.id.startsWith('pulo:')) return achar(/chato|Pode ser/);
  if (r.id == 'ficaram') return achar(/Tempo/);
  if (r.id == 'antes') return chance(0.4) ? achar(/Passar/) : achar(/Deixar/);
  /* plano B perto do horário: sexta ela desiste, nos outros dias treina normal */
  if (r.id == 'planob') return chance(0.3) ? achar(/Hoje não/) : achar(/normal/);
  if (r.id == 'parecido') return chance(0.7) ? achar(/Manter|curta/) : achar(/Entendi/);
  /* só aceita marcar "não gosto" do que é mesmo peixe */
  if (r.id.startsWith('k:'))
    return /peixe|atum|sardinha|pintado/.test(r.id) ? achar(/Marcar/) : achar(/Certo|^Não$/);
  if (r.id.startsWith('conto:')) return achar(/Melhorou|Obrigado|Indo bem/);
  /* "ainda vale?": o que é verdade sobre ela continua, o resto ela solta */
  if (r.id.startsWith('val:')) return achar(/peixe|prancha|cadeira/.test(r.t) ? /Ainda/ : /Mudou/);
  return r.b[0];
}

/* tudo o que o app disse ou decidiu: canal, texto, data */
const ditos = [];
const fala = (canal, texto, dt, extra) => texto && ditos.push({ canal, texto, dt, ...extra });
const erros = {};
const tenta = (onde, f) => {
  try {
    return f();
  } catch (e) {
    erros[onde] ??= { vezes: 0, msg: e.message };
    erros[onde].vezes++;
  }
};

app.semear(SEMENTE);
quando(INICIO, '12:00');
app.estado(null, {});
const envio = app.enviarPerfil({ ...app.DEF, ...PERFIL });
if (!envio.salvo) throw new Error('perfil recusado: ' + envio.erro);
app.pronto();
app.estado(envio.salvo, {});
/* dado gravado à força (backup antigo, p. ex.): as travas precisam segurar mesmo assim */
if (INSISTE) app.perfil(INSISTE);
const audit = auditar(app, PERFIL);
/* ela contou o aniversário nos Ajustes (ideia N) */
app.M.Memoria.gravar({ aniv: '08-18' });
/* --capricho=1: marca 4 exercícios e 8 comidas quaisquer no 1º dia, para testar a barra */
if (args.capricho)
  app.perfil({
    gosta: ['parede', 'panturrilha', 'perdigueiro', 'desenvolvimento'],
    food: Object.fromEntries(
      Object.keys(app.FOOD)
        .slice(0, 8)
        .map(k => [k, 1]),
    ),
  });

const meses = Array.from({ length: 12 }, (_, i) => ({
  mes: i + 1,
  planejados: 0,
  feitos: 0,
  pratos: 0,
  peixe: 0,
  cafeIgual: 0,
  cafes: 0,
  comiSugerido: 0,
  refeicoes: 0,
  horaPlano: '',
  horaVerdade: '',
  naoGostaNoTreino: 0,
  exercicios: 0,
  bytes: 0,
  docs: 0,
}));
const respostas = { recado: {}, aprendeu: {} };
const CAFE_DELA = { n: VERDADE.cafeItem ?? 'Pão com ovo', kcal: 280, p: 14, q: 1 };
const FIXA = VERDADE.outra && { n: VERDADE.outra, kcal: 550, p: 28, q: 1 };
const OUTRA = [
  { n: 'Pizza', kcal: 800, p: 32, q: 1 },
  { n: 'Marmita da firma', kcal: 650, p: 30, q: 1 },
  { n: 'Sanduíche natural', kcal: 380, p: 18, q: 1 },
  { n: 'Macarrão com molho', kcal: 600, p: 20, q: 1 },
  { n: 'Lanche da padaria', kcal: 420, p: 12, q: 1 },
];
const PEIXE =
  VERDADE.naoCome === undefined ? /peixe|atum|sardinha|pintado|til[aá]pia/i : VERDADE.naoCome;
const naoCome = nome => !!PEIXE?.test(nome);
let peso = +PERFIL.peso,
  ultimoTreino = '',
  marcouGosto = 0,
  recusas = 0,
  aceitouCafe = false;

/* recado do dia: lê e reage. Abre de manhã e à noite (os avisos de véspera só saem após 17h) */
function lerRecado(dt, verdadeHora) {
  tenta('recado', () => {
    app.M.Validade.atualizar(dt);
    const r = app.M.RecadoDia.escolher(dt);
    if (!r) return;
    if (!ditos.some(d => d.dt == dt && d.texto == r.t)) fala('recado', r.t, dt, { id: r.id });
    else return;
    if (r.id == 'hora') {
      const h = r.b[0].v;
      const certo = Math.abs(+h.slice(0, 2) - +verdadeHora.slice(0, 2)) <= 1;
      app.M.Memoria.gravar({ horaVista: dt });
      const aceita = certo && chance(0.7);
      respostas.recado[dt] = { h, certo, aceita };
      if (aceita) app.perfil({ hora: h });
      else app.M.Memoria.gravar({ nao: { ...app.M.Memoria.ler().nao, hora: soma(dt, 30) } });
    } else if (r.pergunta) {
      app.apareceu(r.id, dt);
      if (!chance(0.65)) return;
      const b = responderPergunta(r);
      fala('resposta dela', r.id.split(':')[0] + ': ' + b.r, dt);
      b.faz ? b.faz() : app.M.Memoria.gravar({ visto: { [r.id]: dt } });
    } else if (chance(0.6)) app.M.Memoria.gravar({ visto: { [r.id]: dt } });
  });
}

/* o que o app acertou mesmo sobre ela, ao fim de cada mês (verdadeiro ou falso) */
function conferir(e, M, dt) {
  const ha4 = soma(dt, -28);
  const treinos = Object.values(e.docs).filter(v => v.type == 'treino' && v.date > ha4);
  const disse = re => ditos.some(d => d.dt <= dt && d.dt > soma(dt, -56) && re.test(d.texto));
  return {
    horario: Math.abs(+M.horaPlano.slice(0, 2) - +M.horaVerdade.slice(0, 2)) <= 1,
    diaFraco: !e.prof.dias.map(Number).includes(5) || disse(/Dia que mais falha: 5/),
    semOQueNaoGosta: !treinos.some(t => t.ids.some(i => VERDADE.naoGosta.includes(i))),
    oQueGosta: VERDADE.gosta.every(i => e.prof.gosta.includes(i)),
    semPeixe: M.peixe == 0,
    cafe: disse(/Café da manhã de sempre: Pão com ovo/),
    sonoPesa: ditos.some(d => d.dt <= dt && /Noites ruins e treinos pesados/.test(d.texto)),
  };
}

for (let n = 0; n < DIAS; n++) {
  const dt = soma(INICIO, n),
    m = mesDe(dt),
    M = meses[m - 1],
    wd = new Date(dt + 'T12:00Z').getUTCDay();
  const per = PERIODOS.find(p => dt >= p.de && dt <= p.ate) || {};
  const verdadeHora = VERDADE.treino.find(t => m <= t.ate).hora;
  const esqueceu = chance(args.capricho ? 0 : VERDADE.esquece) || (per.parada && chance(0.75));
  const ruim = chance(VERDADE.noiteRuim[wd] ?? VERDADE.noiteRuim.outro);
  const cansada = chance(VERDADE.cansada[wd] ?? VERDADE.cansada.outro);
  if (per.festa && chance(0.5)) peso += 0.12;
  else if (n % 7 == 0) peso += per.parada ? 0.25 : m < 7 ? -0.22 : -0.04;

  /* ---- manhã: abre o app ---- */
  quando(dt, '06:40');
  const abriu = !per.parada || chance(0.2);
  if (abriu && !esqueceu && !per.doente) {
    const h = ruim ? um([4, 5]) : um([7, 7, 8]);
    tenta('sono', () =>
      app.salvar('sono-' + dt, {
        type: 'sono',
        date: dt,
        como: ruim ? 'mal' : um(['bem', 'bem', 'medio']),
        h,
        deitou: ruim ? '00:30' : '23:00',
        at: Date.now(),
      }),
    );
  }
  if (cansada && abriu && chance(0.45))
    tenta('humor', () => app.salvar('humor-' + dt, { type: 'humor', date: dt, v: 'cansado' }));

  const plano = tenta('dia', () => app.dia(dt));
  tenta('auditoria', () => audit.dia(dt, plano));
  if (plano?.ids?.length && (!audit.retrato.length || (m == 7 && audit.retrato.length < 2)))
    audit.foto(dt, plano);
  M.horaPlano = plano.hora;
  M.horaVerdade = verdadeHora;
  if (plano.k == 'forca') {
    M.planejados++;
    for (const id of plano.ids) {
      M.exercicios++;
      if (VERDADE.naoGosta.includes(id)) M.naoGostaNoTreino++;
    }
  }

  const contado = CONTA[dt];
  if (contado)
    fala(
      'ela contou',
      contado + ' → ' + (tenta('contar', () => app.contar(contado)) || '(não entendeu)'),
      dt,
    );

  if (abriu) lerRecado(dt, verdadeHora);
  if (abriu && plano.k == 'forca') {
    const mo = tenta('motivos', () => app.M.Motivos.hoje(dt));
    for (const l of mo?.linhas ?? []) fala('por que mudou', l, dt);
  }

  /* ---- refeições ---- */
  const nAnota = per.parada ? 0 : esqueceu ? 0 : per.viagem ? 0.4 : 1;
  const horas = ['07:30', '12:40', '16:10', '20:10'];
  for (let i = 0; i < 4; i++) {
    quando(dt, horas[i]);
    const nome = tenta('prato', () => app.prato(i)) || '';
    if (nome) {
      M.pratos++;
      if (naoCome(nome)) M.peixe++;
    }
    if (!nAnota || !chance([0.85, 0.75, 0.3, 0.55][i] * nAnota)) continue;
    M.refeicoes++;
    if (i == 0) {
      M.cafes++;
      if (chance(0.78)) {
        M.cafeIgual++;
        tenta('anotar', () => app.anotar(0, { ...CAFE_DELA }));
        continue;
      }
    }
    if (naoCome(nome)) {
      /* não come: às vezes toca em "Não", às vezes só come outra coisa */
      if (chance(0.35)) {
        recusas++;
        tenta('recusar', () => app.recusar(nome));
      } else {
        tenta('anotar', () => app.anotar(i, { ...(FIXA || um(OUTRA)) }));
        continue;
      }
    }
    if (per.festa && i >= 1 && chance(0.6)) {
      tenta('anotar', () => app.anotar(i, { ...(FIXA || OUTRA[0]) }));
      continue;
    }
    if (chance(i == 3 && (wd == 6 || wd == 0) ? 0.25 : 0.55)) {
      tenta('comer', () => app.comer(i));
      M.comiSugerido++;
    } else tenta('anotar', () => app.anotar(i, { ...(FIXA || um(OUTRA)) }));
  }
  if (per.festa && abriu && chance(0.35))
    tenta('deslize', () => {
      app.salvar('deslize-' + dt, { type: 'deslize', date: dt });
      fala('exagerei', app.X.Frases.dizer('comida.deslize', {}, { hoje: dt }), dt);
    });
  quando(dt, '15:00');
  if (nAnota) {
    const copos = VERDADE.copos[0] + Math.floor(rnd() * 3);
    for (let i = 0; i < copos; i++) tenta('agua', () => app.agua(1));
  }

  /* ---- treino ---- */
  const faz = per.treina ?? VERDADE.faz[wd] ?? VERDADE.faz.outro;
  if (plano.k == 'forca' && chance(faz)) {
    const curto = !!per.viagem;
    let ids = curto ? (tenta('curto', () => app.curtoIds(10)) ?? []) : plano.ids;
    /* às vezes pula no meio do treino o que não gosta */
    const pulado = ids.find(x => VERDADE.naoGosta.includes(x));
    if (pulado && chance(0.3)) {
      ids = ids.filter(x => x != pulado);
      app.relogio(new Date(`${dt}T${verdadeHora}:00`).getTime());
      app.salvar(`pulo-${dt}-${pulado}`, { type: 'pulo', date: dt, id: pulado, at: Date.now() });
    }
    const volta = ultimoTreino && (Date.parse(dt) - Date.parse(ultimoTreino)) / 864e5 >= 14;
    const min = curto ? 10 : plano.min;
    /* às vezes abre o app pouco antes de treinar */
    if (chance(0.4)) {
      quando(dt, verdadeHora);
      lerRecado(dt, verdadeHora);
    }
    quando(dt, verdadeHora);
    if (!curto)
      fala(
        'começar',
        app.X.Frases.dizer(volta ? 'treino.volta' : 'treino.comecar', { n: min }, { hoje: dt }),
        dt,
      );
    /* quando o app treina a pessoa a pedir gosto: usa os botões poucas vezes no ano */
    if (chance(0.04)) {
      const id = ids.find(x => VERDADE.gosta.includes(x));
      if (id) {
        marcouGosto++;
        tenta('gosto', () => app.gosto(id));
      }
    }
    app.relogio(new Date(`${dt}T${verdadeHora}:00`).getTime() + min * 6e4);
    const doses = tenta('doses', () => app.doses(ids, dt)) ?? [];
    const series = doses.map(d => {
      const x = { id: d.id, sets: d.sets, reps: d.reps ?? 10 };
      if (chance(0.25)) x.rir = VERDADE.naoGosta.includes(d.id) ? um([0, 1]) : um([1, 2, 3, 3]);
      if (app.temPeso(d.id) && chance(0.5)) {
        const u = app.cargaDe(d.id);
        x.kg = u ? u.kg + (chance(0.12) ? 1 : 0) : 4;
      }
      return x;
    });
    tenta('treinar', () => app.treinar(dt, 'forca', min, ids, { series, curto }));
    ultimoTreino = dt;
    M.feitos++;
    const chato = ids.find(x => VERDADE.naoGosta.includes(x));
    const pesou = chance(ruim ? VERDADE.pesa.noiteRuim : VERDADE.pesa.noiteBoa);
    let resp = null;
    if (chato && chance(VERDADE.dorJoelho)) {
      resp = { fb: 'dor', ids: [chato] };
    } else if (chance(0.75)) {
      /* às vezes aponta qual exercício pesou */
      const qual = chato && chance(0.5) ? [chato] : [];
      resp = { fb: pesou ? 'dificil' : um(['bom', 'bom', 'facil']), ids: pesou ? qual : [] };
    }
    if (chato && chance(0.02)) tenta('nao quero', () => app.fora(chato));
    if (resp)
      fala(
        'depois do treino',
        tenta('responder', () => app.responder(dt, resp)),
        dt,
      );
    fala('fim do treino', app.X.Frases.dizer('treino.fim', {}, { hoje: dt }), dt);
    const anteriores = Object.values(app.estadoAtual().docs)
      .filter(v => v.type == 'treino' && v.date < dt)
      .map(v => v.date);
    fala(
      'fim falado',
      tenta('fraseFim', () =>
        app.X.FraseFim.escolher(
          { data: dt, hora: +verdadeHora.slice(0, 2), anteriores, dormiuMal: ruim, curto },
          rnd,
        ),
      ),
      dt,
    );
  } else if (plano.k == 'caminhada' && !per.parada && !per.doente && chance(0.3)) {
    quando(dt, verdadeHora);
    tenta('caminhar', () => app.treinar(dt, 'caminhada', plano.min, ['caminhada'], {}));
  }

  /* ---- noite: peso, perguntas, resumo ---- */
  quando(dt, '21:30');
  if (abriu && chance(0.6)) lerRecado(dt, verdadeHora);
  if (n % 14 == 6 && !esqueceu && !per.parada)
    tenta('peso', () => app.pesar(Math.round(peso * 10) / 10));
  if (abriu && chance(0.05)) {
    const q = um([
      'por que o treino mudou?',
      'o que eu como agora?',
      'quanto falta hoje?',
      'quanto peso usei?',
      'qual o próximo treino?',
      'o que você sabe de mim?',
      'hoje to morta',
      'bora ver se o app entende receita de bolo',
      'não quero treinar hoje',
      'qual prato eu gosto?',
    ]);
    tenta('pergunta', () => {
      const e = app.M.Perguntas.entender(q);
      if (!e.ids.length && !e.trava) return fala('pergunta sem resposta', q, dt);
      const r = e.trava ? app.M.Respostas.trava(e) : app.M.Respostas.responder(e.ids[0], q);
      fala('pergunta', q + ' → ' + r.t + ' ' + r.linhas.join(' '), dt);
    });
  }
  if (wd == 0 && abriu && Object.values(app.estadoAtual().docs).some(v => v.type == 'treino'))
    fala(
      'resumo de domingo',
      tenta('domingo', () => app.domingo()),
      dt,
    );

  /* uma vez por semana: "O que o app aprendeu" e a pessoa corrige ou aceita */
  if (wd == 0 && abriu)
    tenta('aprendeu', () => {
      const { docs, prof } = app.estadoAtual(),
        H = app.M.Habitos;
      const hora = app.M.RecadoDia.habitoHora(dt);
      if (hora)
        fala('aprendeu', `Horário: perto das ${hora.h} (${hora.perto} de ${hora.de})`, dt, {
          id: 'hora',
        });
      for (const nome of ['Café da manhã', 'Almoço', 'Lanche', 'Jantar']) {
        const c = H.prato(docs, dt, nome);
        if (!c) continue;
        fala('aprendeu', `${nome} de sempre: ${c.itens.join(', ')}`, dt, { id: 'prato' });
        if (!aceitouCafe && chance(0.5)) {
          aceitouCafe = true;
          respostas.aprendeu.cafe = dt;
          app.M.Memoria.gravar({ primeiro: [c.chave] });
        }
      }
      const f = H.falha(docs, dt, prof.dias.map(Number));
      if (f)
        fala('aprendeu', `Dia que mais falha: ${f.wd} (feito ${f.fez} de ${f.de})`, dt, {
          id: 'falha',
        });
      const p = H.pesa(docs);
      if (p) fala('aprendeu', `O que mais pesa: ${app.nome(p.id)}`, dt, { id: 'pesa' });
    });

  /* dia 1º: padrões, retrospectiva e meta de peso */
  if (dt.endsWith('-01') || n == DIAS - 1) {
    tenta('padroes', () => {
      const t = app.travas();
      const r = app.X.PadroesIdeias.escolher(app.estadoAtual().docs, {
        hoje: dt,
        meta: t.meta,
        deitar: '23:00',
        memoria: {},
        travas: { semIdeias: t.block || t.pend, hipo: false, semNum: false, semProteina: false },
      });
      if (r.padrao)
        fala(
          'padrões',
          app.X.PadroesIdeias.TEXTOS[r.padrao.id].nome +
            ` (${r.padrao.a}/${r.padrao.n} contra ${r.padrao.b}/${r.padrao.m})`,
          dt,
        );
    });
    tenta('retro', () => {
      const R = app.X.RetroDados,
        mes = R.anterior(dt.slice(0, 7));
      const r = R.mes(app.estadoAtual().docs, mes, app.nome, false);
      if (!r.treinos && n < 31) return;
      const [chave, num] = R.humor(r, true);
      const t = num == 1 ? 'treino' : 'treinos';
      fala(
        'retrospectiva',
        app.X.Frases.dizer('retro.' + chave, { n: num, t }, { ocasiao: mes }),
        dt,
      );
    });
    tenta('energia', () => {
      const e = app.energia();
      if (!e) return;
      fala('meta de calorias', `${e.passo < 0 ? 'Tirar' : 'Somar'} ${Math.abs(e.passo)} kcal`, dt);
      if (chance(0.5))
        app.perfil({ ajuste: { obj: 'emagrecer', fase: 'd', date: dt, kcal: e.kcal } });
    });
  }
  if (dt == '2027-01-05')
    tenta('recomeco', () => {
      const x = app.X.Recomeco.sugerir(app.estadoAtual().docs, dt, {});
      fala('recomeço', `${x.id}: ${x.porque}`, dt);
    });

  /* fim do mês: tamanho do que fica no aparelho */
  if (soma(dt, 1).endsWith('-01') || n == DIAS - 1) {
    const e = app.estadoAtual();
    M.bytes = Buffer.byteLength(JSON.stringify(e));
    M.docs = Object.keys(e.docs).length;
    const b = tenta('barra', () => app.barra());
    if (b) {
      M.barra = b.total;
      M.partes = Object.fromEntries(b.partes.map(p => [p.id, Math.round(p.f * 100)]));
      M.velho = b.velho.map(p => p.id);
      M.acertos = conferir(e, M, dt);
    }
  }
}

const fim = app.estadoAtual();
const porTipo = {};
for (const v of Object.values(fim.docs)) {
  porTipo[v.type] ??= { n: 0, bytes: 0 };
  porTipo[v.type].n++;
  porTipo[v.type].bytes += Buffer.byteLength(JSON.stringify(v));
}

/* repetição por canal: quantas vezes, quantos textos diferentes, o mais repetido */
const canais = {};
for (const d of ditos) {
  const c = (canais[d.canal] ??= {
    total: 0,
    textos: {},
    meses: {},
    iguaisSeguidas: 0,
    ultimo: '',
  });
  c.total++;
  c.textos[d.texto] = (c.textos[d.texto] || 0) + 1;
  c.meses[mesDe(d.dt)] = (c.meses[mesDe(d.dt)] || 0) + 1;
  if (c.ultimo == d.texto) c.iguaisSeguidas++;
  c.ultimo = d.texto;
}
const resumo = Object.fromEntries(
  Object.entries(canais).map(([k, c]) => [
    k,
    {
      total: c.total,
      diferentes: Object.keys(c.textos).length,
      iguaisSeguidas: c.iguaisSeguidas,
      primeiroMes: Math.min(...Object.keys(c.meses).map(Number)),
      porMes: c.meses,
      top: Object.entries(c.textos)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8),
    },
  ]),
);
const saida = {
  rotulo,
  semente: SEMENTE,
  auditoria: audit.fim(ditos),
  conta: audit.conta,
  retrato: audit.retrato,
  meses,
  resumo,
  respostas,
  marcouGosto,
  recusas,
  porTipo,
  perfilFinal: {
    hora: fim.prof.hora,
    dias: fim.prof.dias,
    gosta: fim.prof.gosta,
    fora: fim.prof.fora,
    peso: fim.prof.peso,
    ajuste: fim.prof.ajuste,
  },
  repetir: app.frequentes(),
  erros,
  ditos,
};
writeFileSync(args.saida ?? 'um-ano.json', JSON.stringify(saida, null, 1));
console.log(JSON.stringify({ ...saida, ditos: ditos.length }, null, 1));
