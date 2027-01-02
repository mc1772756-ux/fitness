// Falhas achadas na simulação de 20 pessoas por 1 ano.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './simulador/app.mjs';
import { PESSOAS } from './simulador/pessoas.mjs';

process.env.TZ = 'America/Sao_Paulo';

const PONTE = `Object.assign(globalThis.__app, {
  pronto() { loaded = true; },
  semana(dt) { sel = new Date(dt + 'T12:00').getDay(); return weekPlan().o[sel].v; },
  series(dt) { const v = this.semana(dt);
    return session(v, sel).map(i => doseDe(i, evo(), dt).sets); },
  treino(dt, fb) { const v = this.semana(dt);
    sessao = { series: {}, rir: {}, peso: {} };
    finish(dt, 'forca', 30, session(v, sel));
    if (fb) Resposta.aplicar(dt, { fb, ids: [] }); },
  comer() { const q = 'o que eu como agora?', e = Perguntas.entender(q);
    const r = Respostas.responder(e.ids[0], q); return r.t + ' ' + r.linhas.join(' '); },
  anota(nome) { addMeal(nome, [{ n: 'x', kcal: 100, p: 5, q: 1 }], true); },
  domingo: () => ajusteDaSemana([], 3, 0, 150).txt,
  recado: (dt) => window.RecadoDia.escolher(dt),
  dormiu: (dt) => save('sono-' + dt, { type: 'sono', date: dt, como: 'mal', h: 4, at: Date.now() }),
  diaKcal(wd) { sel = wd; const h = planoHoje(); let k = 0;
    MENU.forEach((_, j) => { const o = pickOf(j)[2]; if (!o) return;
      k += o.x[1] * h.f[j] + (bebidaDe(j, o)?.kcal || 0); });
    h.extras.forEach(o => (k += o.x[1]));
    return k / goals().kcal; },
});`;

const EXTRAS = /^memoria\/(validade)\.js$/;
const quando = (app, dt, h = '19:00') => app.relogio(new Date(`${dt}T${h}`).getTime());
function abrir(i, mais = {}) {
  const app = carregar(undefined, { ponte: PONTE, extras: EXTRAS });
  quando(app, '2027-01-04', '12:00');
  app.estado(null, {});
  const r = app.enviarPerfil({ ...app.DEF, ...PESSOAS[i].PERFIL, ...mais });
  assert.equal(r.erro, '');
  app.pronto();
  app.estado(r.salvo, {});
  return app;
}
const soma = l => l.reduce((a, b) => a + b, 0);

test('"difícil" alivia só o próximo treino quando não há nova resposta', () => {
  const app = abrir(14, { lim: [] });
  const antes = soma(app.series('2027-01-04'));
  app.treino('2027-01-04', 'dificil');
  /* 08/01 é o mesmo treino de 04/01: vem aliviado, e é feito sem responder */
  quando(app, '2027-01-08');
  assert.ok(soma(app.series('2027-01-08')) < antes);
  app.treino('2027-01-08');
  quando(app, '2027-01-13');
  assert.equal(soma(app.series('2027-01-13')), antes);
});

test('quem trabalha à noite recebe a próxima refeição, mesmo depois da meia-noite', () => {
  const app = abrir(3);
  quando(app, '2027-01-04', '15:10');
  assert.match(app.comer(), /café da manhã de hoje, às 15:00/);
  app.anota('Café da manhã');
  quando(app, '2027-01-04', '18:40');
  app.anota('Almoço');
  quando(app, '2027-01-04', '21:30');
  assert.match(app.comer(), /lanche de hoje, às 01:00/);
  quando(app, '2027-01-05', '00:30');
  assert.match(app.comer(), /lanche de hoje, às 01:00/);
  app.anota('Lanche');
  quando(app, '2027-01-05', '03:50');
  assert.match(app.comer(), /jantar de hoje, às 04:00/);
  quando(app, '2027-01-05', '21:30');
  assert.match(app.comer(), /lanche/, 'o lanche da madrugada passada não vale para a próxima');
});

test('quem trabalha de dia continua ouvindo que as refeições passaram', () => {
  const app = abrir(3, { hcafe: '07:00', halm: '12:30', hlan: '16:00', hjan: '19:30' });
  quando(app, '2027-01-04', '23:00');
  assert.match(app.comer(), /já passaram/);
});

test('sem liberação médica, nada cobra mais treino nem fala em treino curto', () => {
  const app = abrir(12);
  assert.match(app.domingo(), /liberação/);
  app.dormiu('2027-01-04');
  assert.notEqual(app.recado('2027-01-04')?.id, 'sono');
});

test('abaixo do peso: o dia sugerido fica perto da meta', () => {
  const app = abrir(15);
  const dias = Array.from({ length: 7 }, (_, n) => {
    quando(app, `2027-01-${String(4 + n).padStart(2, '0')}`, '12:00');
    return app.diaKcal(new Date(`2027-01-${String(4 + n).padStart(2, '0')}T12:00`).getDay());
  });
  const media = soma(dias) / dias.length;
  assert.ok(media >= 0.9 && media <= 1.15, `média ${media.toFixed(2)}: ${dias}`);
});
