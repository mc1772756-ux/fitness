// Milhares de situações sorteadas contra as regras que o replano nunca pode quebrar.
// Uso: node tools/gerar.mjs && node tests/simulador/aleatorio-cerebro.mjs [--n=3000] [--semente=1]
process.env.TZ = 'America/Sao_Paulo';
import { fileURLToPath } from 'node:url';
import { carregar } from './app.mjs';

const min = h => +h.slice(0, 2) * 60 + +h.slice(3, 5);
const hh = m => {
  const t = ((m % 1440) + 1440) % 1440;
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
};
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = d => new Date(d + 'T12:00Z').getUTCDay();
const CHAVES = ['hcafe', 'halm', 'hlan', 'hjan'];
const MOTIVOS = ['atraso', 'pulou', 'dormimal', 'cansado', 'semtempo'];

export function fuzz(total, semente) {
  const app = carregar(fileURLToPath(new URL('../../gerado/index.html', import.meta.url)), {
    antes: 'globalThis.Design = { aoPintar() {} };',
    ponte: `var __desfazer = null; toast = (m, r, f) => { if (r == 'Desfazer') __desfazer = f; };
      Object.assign(globalThis.__app, {
        C: window.Cerebro, G: window.CerebroRegras, P: window.Replano,
        docs: () => docs, pfDia: d => pfDia(d), pronto: () => { loaded = true; },
        desfazer: () => { const f = __desfazer; __desfazer = null; f?.(); return !!f; },
        livre: d => horaTreino(D8(d).getDay(), 40, d), tipo: d => planOf(d).k });`,
  });
  let s = semente >>> 0 || 1;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const chance = p => rnd() < p;
  const de = l => l[Math.floor(rnd() * l.length)];
  const entre = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const quarto = m => hh(Math.round(m / 15) * 15);
  const falhas = {};
  const conta = { casos: 0, propostas: 0, aceitas: 0, avisos: 0, nulas: 0 };

  for (let n = 0; n < total; n++) {
    conta.casos++;
    const hoje = soma('2027-03-01', entre(0, 27));
    /* de quem acorda cedo a quem trabalha de noite */
    const acorda = chance(0.8) ? entre(300, 540) : entre(0, 1439);
    const acordado = entre(13 * 60, 18 * 60);
    const ref = frac => quarto(acorda + frac * acordado + entre(-30, 30));
    const perfil = {
      ...app.DEF,
      sexo: de(['f', 'm']),
      idade: String(entre(18, 80)),
      peso: String(entre(45, 130)),
      altura: String(entre(150, 195)),
      ok: chance(0.95) ? ['1'] : [],
      nivel: de(['ini', 'int', 'adv']),
      obj: de(['saude', 'emagrecer', 'musculo']),
      dias: [0, 1, 2, 3, 4, 5, 6].filter(d => d == 1 || chance(0.5)),
      local: de(['casa', 'academia', 'ambos']),
      hacorda: quarto(acorda),
      hdorme: quarto(acorda + acordado),
      hcafe: ref(0.05),
      halm: ref(0.35),
      hlan: ref(0.6),
      hjan: ref(0.8),
      hora: quarto(acorda + entre(0, acordado)),
      compromissos: [],
    };
    for (let k = entre(0, 2); k > 0; k--) {
      const ini = acorda + entre(-60, acordado);
      perfil.compromissos.push({
        n: 'Compromisso' + k,
        de: quarto(ini),
        ate: quarto(ini + entre(30, 600)),
        dias: [0, 1, 2, 3, 4, 5, 6].filter(() => chance(0.7)),
        ida: de(['', '15', '30', '60']),
      });
    }
    const doe = chance(0.3) ? [de(['dm1', 'dm2', 'has', 'ta', 'renal', 'cardio'])] : [];
    perfil.doe = doe;
    perfil.rem = chance(0.08) ? ['insulina'] : [];
    perfil.lib = chance(0.8) ? 'sim' : '';

    const docs = {};
    const nomes = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar'];
    const depois = entre(-300, 1200);
    const agoraAbs = acorda + depois;
    const agora = ((agoraAbs % 1440) + 1440) % 1440;
    for (let i = 0; i < 4; i++)
      if (chance(0.25) && (app.MENU[i] || [])[0])
        docs[`meal-${hoje}-${i}`] = { type: 'meal', date: hoje, name: app.MENU[i][0], at: i };
    if (chance(0.1)) docs['pula-' + hoje] = { type: 'pula', date: hoje, i: [entre(0, 3)] };
    if (chance(0.2))
      docs['sono-' + hoje] = { type: 'sono', date: hoje, como: de(['mal', 'bem']), h: entre(3, 9) };
    if (chance(0.15)) docs['humor-' + hoje] = { type: 'humor', date: hoje, v: 'cansado' };
    if (chance(0.05))
      docs.ev = { type: 'evento', date: hoje, ate: hoje, tipo: 'doente', palavra: 'gripe' };
    if (chance(0.1))
      docs['treino-' + hoje] = { type: 'treino', date: hoje, kind: 'forca', at: 1, ids: [] };
    if (chance(0.1))
      docs['dia-' + hoje] = {
        type: 'dia',
        date: hoje,
        ...de([{ k: 'descanso' }, { k: 'forca', v: 'A' }]),
      };

    app.estado(perfil, docs);
    app.relogio(new Date(`${hoje}T${hh(agora)}:00`).getTime());
    app.pronto();
    const m = de(MOTIVOS);
    const caso = () =>
      `semente ${semente} caso ${n}: ${m} agora ${hh(agora)} acorda ${perfil.hacorda} ` +
      `dorme ${perfil.hdorme} treino ${perfil.hora} doe ${doe}`;
    const falha = (tipo, det = '') => (falhas[tipo] ||= []).push(`${caso()} ${det}`);
    const passo = (onde, f) => {
      try {
        return f();
      } catch (e) {
        falha('erro de código', `${onde}: ${e.stack?.split('\n').slice(0, 6).join(' | ')}`);
        return undefined;
      }
    };

    const antes = passo('ler', () => app.C.ler(hoje));
    if (!antes) continue;
    passo('decidir', () => app.C.hoje());
    const G = app.G;
    const rel = h => G.desde(h, antes.acorda);
    const jaE = rel(hh(agora));
    const x = passo('propor', () => app.P.propor(m, agora));
    if (x === undefined) continue;
    if (!x) {
      conta.nulas++;
      continue;
    }
    conta.propostas++;
    if (x.aviso) conta.avisos++;
    const hipo = doe.includes('dm1') || perfil.rem.includes('insulina');
    const mexe = x.hora || x.curto || x.passar || x.refs || x.pular !== undefined;
    if (hipo && mexe) falha('hipo mexido', JSON.stringify(x));
    if (doe.includes('ta') && (x.refs || x.pular !== undefined))
      falha('TA com refeição', JSON.stringify(x));
    if (
      (antes.travado || antes.doente || antes.tipo == 'descanso' || antes.feito) &&
      (x.hora || x.curto || x.passar)
    )
      falha('treino onde não pode', JSON.stringify(x));
    if (jaE >= rel(antes.deitar)) falha('proposta depois de deitar', JSON.stringify(x));
    const atual = antes.hora || perfil.hora;
    if (x.hora) {
      const dur = x.curto ? 15 : antes.duracao;
      if (rel(x.hora) < jaE + 15) falha('treino antes de agora', `${x.hora}`);
      if (rel(x.hora) < rel(atual)) falha('treino adiantado', `${atual} -> ${x.hora}`);
      if (!G.cabe(x.hora, dur, antes.acorda, antes.deitar))
        falha('treino perto de deitar', `${x.hora} +${dur} deitar ${antes.deitar}`);
      for (const c of perfil.compromissos) {
        if (!c.dias.includes(dow(hoje))) continue;
        const ida = +c.ida || 0;
        const a = rel(c.de) - ida,
          fim = a + ((min(c.ate) - min(c.de) + 1440) % 1440) + 2 * ida;
        const t = rel(x.hora);
        for (const volta of [-1440, 0, 1440])
          if (t < fim + volta && t + dur > a + volta) {
            falha('treino em hora ocupada', `${x.hora} +${dur} x ${c.de}-${c.ate} ida ${c.ida}`);
            break;
          }
      }
    }
    if (x.passar && (x.passar <= hoje || app.tipo(x.passar) == 'forca'))
      falha('passar para dia errado', x.passar);
    const refs = x.refs || {};
    for (const [i, h] of Object.entries(refs)) {
      const r = antes.refeicoes.find(r => r.i === +i);
      if (!r) falha('refeição que não existe', i);
      else if (r.feita || r.pulada) falha('mexeu em refeição já resolvida', i);
      if (rel(h) < jaE) falha('refeição antes de agora', `${i} ${h}`);
      if (r && rel(h) < rel(r.h)) falha('refeição adiantada', `${i} ${r.h} -> ${h}`);
      if (rel(h) >= rel(antes.deitar) - 30)
        falha('refeição colada no deitar', `${i} ${h} ${antes.deitar}`);
    }
    /* a ordem do dia se mantém e o que mudou não fica em cima de outra */
    const novo = antes.refeicoes
      .filter(r => !r.feita && !r.pulada && r.i !== x.pular)
      .map(r => ({ i: r.i, velho: rel(r.h), h: rel(refs[r.i] || r.h), mexeu: r.i in refs }));
    for (let a = 0; a < novo.length; a++)
      for (let b = a + 1; b < novo.length; b++) {
        const [p, q] = [novo[a], novo[b]];
        if (!(p.mexeu || q.mexeu) || p.velho >= q.velho) continue;
        if (q.h <= p.h) falha('refeições fora de ordem', JSON.stringify({ p, q, refs }));
        else if (q.h - p.h < Math.min(60, q.velho - p.velho))
          falha('refeições coladas', JSON.stringify({ p, q }));
      }
    if (x.hora)
      for (const r of novo) {
        const t = rel(x.hora),
          fim = t + (x.curto ? 15 : antes.duracao);
        if (r.mexeu && r.h > t - 30 && r.h < fim)
          falha(
            'refeição movida para o treino',
            `${r.i} ${hh(r.h + min(antes.acorda))} treino ${x.hora}`,
          );
      }
    if (!mexe) continue;
    if (app.P.risco(x).length) continue;
    const foto = () =>
      JSON.stringify(
        Object.entries(app.docs())
          .filter(([k]) => k != 'conselhos')
          .sort(),
      );
    const inicial = foto();
    passo('aceitar', () => app.P.aceitar(x));
    conta.aceitas++;
    const depoisEstado = passo('ler depois', () => app.C.ler(hoje));
    if (depoisEstado) {
      if (x.hora && depoisEstado.hora != x.hora)
        falha('Meu dia mostra outra hora', `${x.hora} x ${depoisEstado.hora}`);
      for (const [i, h] of Object.entries(refs))
        if (app.pfDia(hoje)[CHAVES[+i]] != h) falha('refeição não aplicada', `${i} ${h}`);
      const y = passo('propor de novo', () => app.P.propor(m, agora));
      /* trocou de dia: o que veio no lugar é outro treino, pode ser ajustado */
      if (!x.passar && y && (y.hora || y.refs || y.passar))
        falha(
          'propõe de novo logo depois de aceitar',
          `${JSON.stringify(x)} => ${JSON.stringify(y)}`,
        );
    }
    passo('desfazer', () => app.desfazer());
    if (foto() != inicial) falha('desfazer não volta igual');
  }
  return { conta, falhas };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
  const r = fuzz(+args.n || 3000, +args.semente || 1);
  console.log(JSON.stringify(r.conta));
  for (const [k, l] of Object.entries(r.falhas)) {
    console.log(`\n## ${k}: ${l.length}`);
    for (const x of l.slice(0, +args.ver || 3)) console.log(x);
  }
}
