// Rock instrumental do treino guiado: liga/desliga, calmo no descanso, pausa, saída e persistência
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Espião: troca o AudioContext por uma subclasse que guarda cada oscilador criado e
// conta agendadores de 250 ms ativos (o do rock é o único com esse intervalo).
// Desliga os sons de "som" (localStorage passo-prato-som=0) para só contar o rock.
function espiao() {
  localStorage.setItem('passo-prato-som', '0');
  window.__osc = [];
  window.__iv = new Set();
  const O = window.AudioContext || window.webkitAudioContext;
  class E extends O {
    createOscillator() {
      const o = super.createOscillator();
      window.__osc.push(o);
      return o;
    }
  }
  window.AudioContext = E;
  window.webkitAudioContext = E;
  const si = window.setInterval,
    ci = window.clearInterval;
  window.setInterval = function (f, d, ...a) {
    const id = si.call(this, f, d, ...a);
    if (d === 250) window.__iv.add(id);
    return id;
  };
  window.clearInterval = function (id) {
    window.__iv.delete(id);
    return ci.call(this, id);
  };
}

const nOsc = p => p.evaluate(() => window.__osc.length);
const tipos = (p, desde) => p.evaluate(d => window.__osc.slice(d).map(o => o.type), desde);
const agendadores = p => p.evaluate(() => window.__iv.size);
const espera = (p, ms) => p.waitForTimeout(ms);
const rk = p =>
  p.evaluate(() => ({
    txt: document.getElementById('rk').textContent,
    pressed: document.getElementById('rk').getAttribute('aria-pressed'),
    arm: localStorage.getItem('passo-prato-rock'),
  }));
const abreTreino = async p => {
  await p.click('#go');
  await p.waitForSelector('#nx');
  await espera(p, 150);
};
// roda fn com uma página nova com o espião; fecha o contexto e confere erros JS
const caso = (opts, fn) => async () => {
  const p = await abrir({ claude: espiao, ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
// janela de silêncio: nenhum oscilador novo durante ms
const silencio = async (p, ms, msg) => {
  const a = await nOsc(p);
  await espera(p, ms);
  A.equal(await nOsc(p), a, msg + ' (criou ' + ((await nOsc(p)) - a) + ' osciladores)');
};

rodar({
  '01 música começa no aquecimento (agitada)': caso({}, async p => {
    A.equal(await nOsc(p), 0, 'havia osciladores antes do treino');
    await abreTreino(p);
    await espera(p, 600);
    const t = await tipos(p, 0);
    A.ok(t.length > 20, 'poucos osciladores no aquecimento: ' + t.length);
    A.ok(t.includes('sawtooth'), 'aquecimento sem a parte agitada');
    A.equal(await agendadores(p), 1, 'agendadores ativos no aquecimento');
  }),
  '02 descanso usa parte calma e movimento a agitada': caso({}, async p => {
    await abreTreino(p);
    // compassos do descanso duram 3 s e os do movimento 1,5 s: a janela é de 4 s em cada caso
    const a0 = await nOsc(p);
    await p.click('#nx'); // aquecimento -> primeira série
    await p.waitForSelector('text=Concluí a série');
    await espera(p, 4000);
    const mov = await tipos(p, a0),
      taxaMov = mov.length / 4;
    A.ok(mov.includes('sawtooth'), 'movimento sem parte agitada');
    const d0 = await nOsc(p);
    await p.click('#nx'); // série -> descanso
    await p.waitForSelector('text=Descanse');
    await espera(p, 4000);
    const des = await tipos(p, d0),
      taxaDes = des.length / 4;
    A.ok(des.length > 0, 'descanso ficou sem música');
    A.ok(
      !des.includes('sawtooth') && !des.includes('square'),
      'descanso com timbres agitados: ' + [...new Set(des)].join(','),
    );
    A.ok(
      taxaMov > 3 * taxaDes,
      `descanso não é mais calmo (movimento ${taxaMov.toFixed(1)}/s, descanso ${taxaDes.toFixed(1)}/s)`,
    );
    A.equal(await agendadores(p), 1, 'agendadores ativos após trocar de passo');
  }),
  '03 botão Desligar música silencia e Ligar volta': caso({}, async p => {
    await abreTreino(p);
    await espera(p, 300);
    A.match((await rk(p)).txt, /Desligar/, 'texto inicial do botão');
    await p.click('#rk');
    A.equal((await rk(p)).arm, '0', 'não gravou desligado');
    A.match((await rk(p)).txt, /Ligar música/, 'texto após desligar');
    await espera(p, 300);
    await silencio(p, 1200, 'música continuou após desligar');
    A.equal(await agendadores(p), 0, 'agendador ainda ativo com música desligada');
    await p.click('#rk');
    A.equal((await rk(p)).arm, '1', 'não gravou ligado');
    await espera(p, 600);
    A.ok((await nOsc(p)) > 0, 'não voltou a tocar após ligar');
    A.equal(await agendadores(p), 1, 'agendadores após ligar de novo');
  }),
  '04 desligado persiste após recarregar (http)': caso({ http: true }, async p => {
    await abreTreino(p);
    await p.click('#rk');
    await p.reload();
    await espera(p, 250);
    A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-rock')), '0', 'não persistiu');
    await abreTreino(p);
    A.match((await rk(p)).txt, /Ligar música/, 'após recarregar o botão deveria mostrar Ligar');
    await silencio(p, 1000, 'tocou após recarregar com música desligada');
    await p.click('#rk');
    await p.reload();
    await espera(p, 250);
    await abreTreino(p);
    A.match((await rk(p)).txt, /Desligar/, 'ligado não persistiu');
    await espera(p, 500);
    A.ok((await nOsc(p)) > 0, 'ligado após recarregar não toca');
  }),
  '05 Pausar para a música e Continuar retoma': caso({}, async p => {
    await abreTreino(p);
    await espera(p, 400);
    await p.click('#ps');
    A.equal((await p.textContent('#ps')).trim(), 'Continuar', 'botão não virou Continuar');
    await espera(p, 300);
    await silencio(p, 1200, 'música continuou pausada');
    await p.click('#ps');
    A.equal((await p.textContent('#ps')).trim(), 'Pausar', 'botão não voltou a Pausar');
    await espera(p, 600);
    A.ok((await nOsc(p)) > 0, 'Continuar não retomou a música');
    A.equal(await agendadores(p), 1, 'agendadores após Continuar');
  }),
  '06 Sair fecha a música (botão e Esc)': caso({}, async p => {
    await abreTreino(p);
    await espera(p, 300);
    await p.click('#quit');
    await espera(p, 200);
    A.equal(
      await p.evaluate(() => document.getElementById('dlg').open),
      false,
      'diálogo continuou aberto',
    );
    await silencio(p, 1200, 'música continuou após Sair');
    A.equal(await agendadores(p), 0, 'agendador vivo após Sair');
    await abreTreino(p);
    await espera(p, 300);
    await p.keyboard.press('Escape');
    await espera(p, 200);
    await silencio(p, 1000, 'música continuou após fechar com Esc');
    A.equal(await agendadores(p), 0, 'agendador vivo após Esc');
  }),
  '07 Voltar não deixa dois agendadores': caso({}, async p => {
    await abreTreino(p);
    await p.click('#nx');
    await espera(p, 300);
    await p.click('#bk'); // volta ao aquecimento
    await espera(p, 300);
    A.equal(await agendadores(p), 1, 'dois agendadores após Voltar');
    await p.click('#nx');
    await espera(p, 200);
    await p.click('#bk');
    await espera(p, 200);
    A.equal(await agendadores(p), 1, 'dois agendadores após Voltar repetido');
    await p.click('#nx');
    await espera(p, 200);
    await p.click('#nx');
    await espera(p, 200); // série -> descanso -> série
    A.equal(await agendadores(p), 1, 'agendadores após avançar');
  }),
  '08 aba oculta para a música e não a retoma sozinha': caso({}, async p => {
    await abreTreino(p);
    await espera(p, 300);
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await espera(p, 200);
    await silencio(p, 1000, 'música continuou com a aba oculta');
    A.equal(await agendadores(p), 0, 'agendador vivo com a aba oculta');
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
  }),
});
