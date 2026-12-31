// 22 pessoas inventadas usam o app por 90 dias, com e sem o cérebro, com o código real.
// Uso: node tools/gerar.mjs && node tests/simulador/tres-meses.mjs [--semente=1] [--so=nome]
// Os choques são conferidos com regras próprias, sem usar cerebro/regras.ts.
process.env.TZ = 'America/Sao_Paulo';
import { readFileSync } from 'node:fs';
import { carregar } from './app.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const INICIO = '2027-03-01',
  DIAS = 90;
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = d => new Date(d + 'T12:00Z').getUTCDay();
const min = h => +h.slice(0, 2) * 60 + +h.slice(3, 5);
const hh = m =>
  String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const FRASES = JSON.parse(readFileSync(new URL('../frases-livres.json', import.meta.url))).map(
  x => x[0],
);
const trabalho = (de, ate) => ({ n: 'Trabalho', de, ate, dias: [1, 2, 3, 4, 5], ida: '30' });

/* [nome, perfil, hábitos] */
const P = (nome, perfil = {}, h = {}) => ({
  nome,
  perfil,
  h: { faz: 0.7, anota: 0.8, atrasa: 0.15, pula: 0.08, ruim: 0.2, aceita: 0.6, ...h },
});
const PESSOAS = [
  P('base'),
  P('emagrecer', { obj: 'emagrecer', compromissos: [trabalho('08:00', '17:00')] }),
  P('musculo', { obj: 'musculo', nivel: 'int', dias: [1, 2, 4, 5] }),
  P('iniciante60', { idade: '63', nivel: 'ini' }),
  P('diabetes1', { doe: ['dm1'], lib: 'sim' }),
  P('insulina', { doe: ['dm2'], rem: ['insulina'], lib: 'sim' }),
  P('transtorno', { doe: ['ta'] }),
  P('rins', { doe: ['renal'], lib: 'sim' }),
  P('sem-liberacao', { doe: ['cardio'], lib: '' }),
  P('sem-numeros', { nums: 'nao' }),
  P('noite', {
    hacorda: '14:00',
    hdorme: '06:00',
    hcafe: '14:30',
    halm: '18:00',
    hlan: '22:00',
    hjan: '02:00',
    hora: '16:00',
    compromissos: [trabalho('21:00', '04:00')],
  }),
  P('dorme-tarde', { hdorme: '01:00', hora: '23:00' }),
  P('agenda-cheia', {
    compromissos: [trabalho('07:00', '19:00'), { n: 'Aula', de: '19:30', ate: '22:30', dias: [2, 4] }],
  }),
  P('treina-cedo', { hora: '06:00', hacorda: '05:30', hdorme: '21:30', hcafe: '07:00' }),
  P('falta-muito', {}, { faz: 0.25 }),
  P('nunca-falta', {}, { faz: 0.97, anota: 0.95 }),
  P('dorme-mal', {}, { ruim: 0.6 }),
  P('pula-refeicao', {}, { pula: 0.35 }),
  P('recusa-tudo', {}, { aceita: 0, atrasa: 0.5 }),
  P('aceita-tudo', {}, { aceita: 1, atrasa: 0.4 }),
  P('dia-caotico', { compromissos: [trabalho('09:00', '18:00')] }, { atrasa: 0.8, pula: 0.6, faz: 0.5 }),
  P('quase-nao-anota', {}, { anota: 0.1, faz: 0.4 }),
];

function rodar(pessoa, semente, cerebro) {
  const app = carregar(undefined, {
    antes: 'globalThis.Design = { aoPintar() {} };',
    extras: /^(tabela\/(dados|extras)|fala\/interpretar|memoria\/.*|retro\/dados)\.js$/,
    ponte: `
      var __desfazer = null; toast = (m, r, f) => { if (r == 'Desfazer') __desfazer = f; };
      Object.assign(globalThis.__app, {
        desfazer: () => { const f = __desfazer; __desfazer = null; f?.(); return !!f; },
        pronto() { loaded = true; }, docs: () => docs,
        salvar: (id, v) => save(id, v), pfDia: d => pfDia(d), horaTreino: (d, m) => horaTreino(D8(d).getDay(), m, d),
        plano: d => planOf(d), doses: d => { const x = planOf(d); if (x.k != 'forca') return [];
          const w = D8(d).getDay(); return session(x.v, w).map(id => doseDe(id, evo(), d)); },
        treinar(d, fb) { const x = planOf(d), w = D8(d).getDay();
          const ids = x.k == 'forca' ? session(x.v, w) : ['caminhada'];
          finish(d, x.k, x.k == 'forca' ? mins(x.v, w, d) : x.min || 0, ids);
          if (docs['treino-' + d]) save('treino-' + d, { ...docs['treino-' + d], fb }); },
        comer(i) { addMeal(MENU[i][0], [{ n: 'Prato', kcal: 400, p: 20, q: 1 }], true); },
        nomes: () => MENU.map(m => m[0]),
        C: window.Cerebro, R: window.RecadoDia, P: window.Replano, K: window.Conselhos,
        L: window.FraseLivre, F: window.FuturoRespostas, Fu: window.Futuro,
        semear(n) { let s = n >>> 0; Math.random = () => { s = (s + 0x6d2b79f5) >>> 0;
          let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
      });
      ${cerebro ? '' : 'window.Cerebro = window.Replano = window.Conselhos = window.FraseLivre = window.FuturoRespostas = undefined;'}`,
  });
  let s = (semente * 7919 + pessoa.nome.length * 104729 + pessoa.nome.charCodeAt(0)) >>> 0;
  const rnd = () => (s = (s * 48271) % 2147483647 || 1) / 2147483647;
  const chance = p => rnd() < p;
  const falhas = {};
  const falha = (tipo, detalhe) => ((falhas[tipo] ||= []).push(detalhe), 0);
  const tenta = (onde, f) => {
    try {
      return f();
    } catch (e) {
      falha('erro de código', `${onde}: ${e.message}`);
    }
  };
  const base = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '168', ok: ['1'] };
  const prof = {
    ...base,
    nivel: 'ini',
    dias: [1, 3, 5],
    hora: '18:30',
    hacorda: '06:30',
    hdorme: '23:00',
    local: 'casa',
    obj: 'saude',
    ...pessoa.perfil,
  };
  app.semear(semente);
  app.relogio(new Date(`${INICIO}T08:00:00`).getTime());
  app.estado(prof, {});
  app.pronto();
  const h = pessoa.h;
  const acorda = min(prof.hacorda);
  const rel = m => (m - acorda + 1440) % 1440;
  let previsao = null,
    propostas = 0,
    aceitas = 0,
    desfeitas = 0;
  const vistos = [],
    frases = [];

  for (let n = 0; n < DIAS; n++) {
    const dt = soma(INICIO, n);
    /* o relógio de cada momento conta a partir de acordar: pode virar o dia do calendário */
    const em = m => app.relogio(new Date(`${dt}T00:00:00`).getTime() + Math.min(m, 1439) * 6e4);
    const docs = () => app.docs();
    em(acorda + 20);
    const ruim = chance(h.ruim);
    if (chance(0.7))
      app.salvar('sono-' + dt, {
        type: 'sono',
        date: dt,
        como: ruim ? 'mal' : 'bem',
        h: ruim ? 5 : 8,
        deitou: ruim ? '01:00' : prof.hdorme,
        at: Date.now(),
      });
    if (chance(0.1))
      app.salvar('humor-' + dt, { type: 'humor', date: dt, v: 'cansado', at: Date.now() });

    const horas = [prof.hcafe || '07:30', prof.halm || '12:30', prof.hlan || '16:00', prof.hjan || '20:00'];
    const come = horas.map(x => ({
      m: rel(min(x)) + (chance(h.atrasa) ? 120 : 10),
      pula: chance(h.pula),
      anota: chance(h.anota),
      feito: false,
    }));
    const vai = chance(h.faz);
    const atrasoTreino = chance(h.atrasa) ? 150 : 0;
    let replanos = 0,
      treinou = false;

    for (const depois of [60, 240, 420, 600, 780, 900]) {
      const agora = acorda + depois;
      /* depois da meia-noite já é outro dia no app */
      if (agora >= 1440) break;
      come.forEach((c, i) => {
        if (!c.feito && !c.pula && c.anota && c.m <= depois) {
          em(acorda + Math.max(0, c.m));
          tenta('comer', () => app.comer(i));
          c.feito = true;
        }
      });
      em(agora);
      const hoje = dt;
      const t = tenta('hora do treino', () =>
        app.horaTreino(hoje, app.plano(hoje).min || 30),
      );
      if (vai && !treinou && app.plano(hoje).k != 'descanso' && t && !prof.doe.includes('cardio'))
        if (rel(min(t.h)) + atrasoTreino <= depois) {
          tenta('treinar', () => app.treinar(hoje, chance(0.15) ? 'dificil' : chance(0.4) ? 'facil' : 'bom'));
          treinou = true;
        }

      const d = cerebro ? tenta('cerebro', () => app.C.hoje()) : null;
      if (d) {
        if (d.treino.h) {
          const x = rel(min(d.treino.h));
          const c = (prof.compromissos || []).find(
            c => c.dias.includes(dow(dt)) && min(d.treino.h) >= min(c.de) && min(d.treino.h) < min(c.ate),
          );
          /* na hora marcada pela própria pessoa só há o aviso, nada foi remarcado */
          if (d.replanejado && !d.treino.feito && d.treino.h != prof.hora) {
            if (c) falha('treino em hora ocupada', `${dt} ${d.treino.h}`);
            if (x + d.treino.min > rel(min(d.deitar)) - 60)
              falha('treino perto de deitar', `${dt} ${d.treino.h} deita ${d.deitar} min ${d.treino.min} nivel ${d.treino.nivel} ${JSON.stringify(docs()['replano-' + hoje])} agora ${hh(agora)}`);
          }
          const aba = app.horaTreino(hoje, d.treino.min || 30)?.h;
          if (aba && aba != d.treino.h && !d.replanejado) falha('hora diferente entre abas', `${dt} ${aba}/${d.treino.h}`);
        }
        const p = app.pfDia(hoje);
        for (const r of d.refeicoes) {
          const chave = ['hcafe', 'halm', 'hlan', 'hjan'][r.i];
          if (p[chave] && p[chave] != r.h) falha('hora diferente entre abas', `${dt} ${chave}`);
        }
        if (prof.doe.includes('cardio') && !prof.lib && d.treino.nivel != 'nada')
          falha('trava de saúde', `${dt} treino sem liberação`);
      }

      /* o recado: confere os choques com regras próprias */
      const r = tenta('recado', () => app.R.escolher(hoje));
      if (!r) continue;
      const cortes = app.doses(hoje).some(q => q.cortes?.length);
      const k = app.plano(hoje).k;
      const doente = Object.values(docs()).some(v => v.type == 'evento' && v.tipo == 'doente' && v.date <= dt && v.ate >= dt);
      const feito = !!docs()['treino-' + hoje];
      if (['ajuste', 'carga', 'evolucao'].includes(r.id) && (cortes || k == 'descanso'))
        falha('choque C1', `${dt} ${r.id}`);
      if (['planob', 'volta', 'parecido'].includes(r.id) && (k == 'descanso' || docs()['replano-' + hoje]))
        falha('choque C2', `${dt} ${r.id}`);
      if (['antes', 'brecha'].includes(r.id) && r.proposta?.paraHoje && cortes) falha('choque C3', dt);
      if (r.id == 'hora') {
        const fim = rel(min(r.b[0].v)) + 30;
        if (fim > rel(min(prof.hdorme)) - 60) falha('choque C4', `${dt} ${r.b[0].v}`);
      }
      if (['planob', 'volta', 'parecido', 'carga', 'ajuste', 'replano'].includes(r.id) && doente)
        falha('choque C5', `${dt} ${r.id}`);
      if (['planob', 'volta', 'parecido', 'carga', 'ajuste'].includes(r.id) && feito)
        falha('choque C5', `${dt} ${r.id} depois do treino`);
      if (vistos.at(-1)?.d == dt && vistos.at(-1)?.id == r.id) continue;
      vistos.push({ d: dt, id: r.id, n });
      if (r.id == 'replano') {
        replanos++;
        frases.push({ n, t: r.t });
        if (prof.doe.includes('ta') && r.b.some(b => b.r == 'Pulei')) falha('trava de saúde', `${dt} pergunta refeição (TA)`);
      }
      app.K?.mostrou(r.id, hoje);
      const aceita = chance(h.aceita);
      app.K?.respondeu(r.id, aceita, hoje);
      if (r.id == 'replano') {
        const motivo = r.b.some(b => b.r == 'Pulei') ? (chance(0.5) ? 'pulou' : 'atraso') : 'atraso';
        const x = aceita ? tenta('propor', () => app.P.propor(motivo, agora)) : null;
        if (x && (x.linhas.length || x.passar) && !app.P.risco(x).length) {
          propostas++;
          if (prof.doe.includes('dm1') || prof.rem.includes('insulina'))
            if (x.hora || x.refs || x.pular !== undefined) falha('trava de saúde', `${dt} hipo movido`);
          const antes = JSON.stringify(Object.entries(docs()).sort());
          tenta('aceitar', () => app.P.aceitar(x));
          aceitas++;
          if (chance(0.15)) {
            if (app.desfazer()) {
              desfeitas++;
              const semConselho = l => l.filter(([k]) => k != 'conselhos');
              if (JSON.stringify(semConselho(JSON.parse(antes))) != JSON.stringify(semConselho(Object.entries(docs()).sort())))
                falha('desfazer não volta igual', dt);
            }
          }
        } else if (!aceita) {
          const m = app.docs().memoria || {};
          app.salvar('memoria', { ...m, type: 'memoria', naos: { ...m.naos, replano: [...(m.naos?.replano || []), dt] }, visto: { ...m.visto, replano: dt } });
        }
        if (aceita) app.salvar('memoria', { ...(app.docs().memoria || {}), type: 'memoria', visto: { ...app.docs().memoria?.visto, replano: dt } });
      }
    }
    if (replanos > 1) falha('replano mais de 1 vez no dia', dt);
    em(Math.min(1430, acorda + 900));
    if (cerebro) {
      tenta('fechar', () => app.K.fechar(dt));
      if (n % 3 == 0) {
        const f = FRASES[Math.floor(rnd() * FRASES.length)];
        const l = tenta('frase livre', () => app.L.ler(f, new Date()));
        if (l?.fatos.length) {
          const c = tenta('cartão', () => app.L.cartao(l));
          if (prof.nums == 'nao' && c.linhas.some(x => /\d g\b|kcal/.test(x))) falha('trava de saúde', `${dt} número`);
          tenta('anotar frase', () => c.b.find(b => b.r == 'Anotar tudo')?.faz());
        }
      }
      if (n % 30 == 29) tenta('e se', () => app.F.responder('e se eu treinar 4 vezes'));
      if (n == 45) {
        const e = tenta('futuro', () =>
          app.Fu.simular({ docs: docs(), hoje: dt, dias: prof.dias, semanas: 4, lento: false, zera: {} }),
        );
        if (e && !e.falta) previsao = e.feitos;
      }
    }
  }
  const docs = app.docs();
  const aconteceu = Object.values(docs).filter(
    v => v.type == 'treino' && v.kind == 'forca' && v.date >= soma(INICIO, 45) && v.date < soma(INICIO, 73),
  ).length;
  const bytes = Object.entries(docs)
    .filter(([, v]) => v.type == 'replano' || v.type == 'conselhos')
    .reduce((t, x) => t + JSON.stringify(x).length, 0);
  for (let i = 1; i < frases.length; i++)
    if (frases.slice(0, i).some(a => a.t == frases[i].t && frases[i].n - a.n < 7))
      falha('frase repetida em 7 dias', frases[i].t);
  return {
    falhas,
    previsao,
    aconteceu,
    bytes,
    propostas,
    aceitas,
    desfeitas,
    replanos: vistos.filter(v => v.id == 'replano'),
    recados: vistos.length,
  };
}

const sementes = args.semente ? [+args.semente] : [1, 2, 3];
const pessoas = PESSOAS.filter(p => !args.so || args.so.split(',').includes(p.nome));
const total = { com: {}, sem: {} };
let previu = 0,
  acertou = 0,
  bytes = 0,
  propostas = 0,
  aceitas = 0,
  desfeitas = 0;
const exemplos = {},
  porPessoa = {};
for (const p of pessoas)
  for (const semente of sementes)
    for (const cerebro of [true, false]) {
      const r = rodar(p, semente, cerebro);
      const lado = cerebro ? 'com' : 'sem';
      for (const [k, l] of Object.entries(r.falhas)) {
        total[lado][k] = (total[lado][k] || 0) + l.length;
        if (cerebro) (exemplos[k] ||= []).push(`${p.nome}#${semente}: ${l[0]}`);
      }
      if (!cerebro) continue;
      if (r.previsao) {
        previu++;
        if (r.aconteceu >= r.previsao[0] && r.aconteceu <= r.previsao[1]) acertou++;
      }
      bytes = Math.max(bytes, r.bytes);
      propostas += r.propostas;
      aceitas += r.aceitas;
      desfeitas += r.desfeitas;
      const x = (porPessoa[p.nome] ||= { recados: 0, replanos: 0, replanos60: 0, dias: [] });
      x.recados += r.recados;
      x.replanos += r.replanos.length;
      x.replanos60 += r.replanos.filter(v => v.n >= 60).length;
      x.dias.push(r.replanos.map(v => v.n).join());
    }
console.log(
  JSON.stringify(
    {
      rodadas: pessoas.length * sementes.length * 2,
      falhasComCerebro: total.com,
      falhasSemCerebro: total.sem,
      futuro: { previsoes: previu, dentroDaFaixa: acertou },
      maiorEspacoBytes: bytes,
      replanos: { propostas, aceitas, desfeitas },
      porPessoa,
      exemplos: Object.fromEntries(Object.entries(exemplos).map(([k, l]) => [k, l.slice(0, 4)])),
    },
    null,
    1,
  ),
);
