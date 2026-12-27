// Rock instrumental do treino guiado: liga/desliga, calmo no descanso, pausa, saída, persistência, amostras e playlists
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Espião: troca o AudioContext por uma subclasse que guarda cada oscilador criado e cada
// AudioBufferSource iniciado (o banda.mp3 tem mais de 20 s; os sons do sintetizador são osciladores).
// Conta agendadores de 250 ms ativos (o do rock é o único com esse intervalo).
// Desliga os sons de "som" (localStorage passo-prato-som=0) para só contar o rock.
function espiao() {
  localStorage.setItem('passo-prato-som', '0');
  // estes testes conferem as amostras do rock
  if (!localStorage.getItem('passo-prato-musica-cfg'))
    localStorage.setItem('passo-prato-musica-cfg', JSON.stringify({ genero: 'rock' }));
  window.__osc = [];
  window.__not = [];
  window.__iv = new Set();
  const O = window.AudioContext || window.webkitAudioContext;
  class E extends O {
    createOscillator() {
      const o = super.createOscillator();
      window.__osc.push(o);
      return o;
    }
    createBufferSource() {
      const s = super.createBufferSource(),
        start = s.start.bind(s);
      s.start = (...a) => {
        const b = s.buffer;
        window.__not.push({
          longo: !!b && b.duration > 20,
          ini: a[1],
          dur: a[2],
          taxa: s.playbackRate.value,
        });
        return start(...a);
      };
      return s;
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

// sons = osciladores + amostras longas (banda) iniciados até agora
const nSons = p => p.evaluate(() => window.__osc.length + window.__not.filter(n => n.longo).length);
const nOsc = p => p.evaluate(() => window.__osc.length);
const nAmostras = p => p.evaluate(() => window.__not.filter(n => n.longo).length);
// nota da banda: a chave de Banda.MAPA cujo offset é o mais próximo do início tocado
const notas = p =>
  p.evaluate(() => {
    const M = Banda.MAPA;
    return window.__not
      .filter(n => n.longo)
      .map(n => {
        let k = null,
          bd = 1e9;
        for (const x in M) {
          const d = Math.abs(M[x][0] - n.ini);
          if (d < bd) {
            bd = d;
            k = x;
          }
        }
        return { k, taxa: n.taxa, dur: n.dur };
      });
  });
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
const faixa = p =>
  p.evaluate(() => {
    const f = document.getElementById('faixa');
    return f.hidden ? '' : f.textContent.replace(/\s+/g, ' ');
  });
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
// janela de silêncio: nenhum som novo durante ms
const silencio = async (p, ms, msg) => {
  const a = await nSons(p);
  await espera(p, ms);
  A.equal(await nSons(p), a, msg + ' (criou ' + ((await nSons(p)) - a) + ' sons)');
};

rodar({
  '01 música começa no aquecimento com amostras (não osciladores)': caso({}, async p => {
    A.equal(await nSons(p), 0, 'havia sons antes do treino');
    await abreTreino(p);
    await espera(p, 600);
    A.equal(await p.evaluate(() => Banda.pronta()), true, 'banda.mp3 não carregou');
    A.equal(await nOsc(p), 0, 'banda carregada ainda usou osciladores');
    const n = await notas(p);
    A.ok(n.length > 20, 'poucas amostras no aquecimento: ' + n.length);
    A.ok(
      n.every(x => x.k),
      'nota fora do Banda.MAPA',
    );
    A.ok(
      n.some(x => x.k[0] === 'g'),
      'aquecimento sem guitarra distorcida',
    );
    A.equal(await agendadores(p), 1, 'agendadores ativos no aquecimento');
  }),
  '02 descanso usa parte calma e movimento a agitada': caso({}, async p => {
    await abreTreino(p);
    // compassos do descanso duram 3 s e os do movimento 1,5 s: a janela é de 4 s em cada caso
    // a primeira série é só baixo e bateria: a guitarra entra na segunda
    await p.click('#nx'); // aquecimento -> série leve
    await p.click('#nx'); // série leve -> descanso de 30 s
    await p.click('#nx'); // descanso -> primeira série
    await p.click('#nx'); // série -> descanso
    await p.click('#nx'); // descanso -> segunda série
    await p.waitForSelector('text=Concluí a série');
    await p.click('#pre'); // pula o "Prepare-se": a música da série começa já
    await espera(p, 2000);
    const m0 = (await notas(p)).length;
    await espera(p, 4000);
    const mov = (await notas(p)).slice(m0),
      taxaMov = mov.length / 4;
    A.ok(
      mov.some(x => x.k[0] === 'g'),
      'movimento sem guitarra distorcida (g*)',
    );
    const d0 = (await notas(p)).length;
    await p.click('#nx'); // série -> descanso
    await p.waitForSelector('text=Descanse');
    await espera(p, 4000);
    const des = (await notas(p)).slice(d0),
      taxaDes = des.length / 4;
    A.ok(des.length > 0, 'descanso ficou sem música');
    const ks = [...new Set(des.map(x => x.k))];
    A.ok(
      !des.some(x => x.k[0] === 'g' || x.k[0] === 's'),
      'descanso com guitarra distorcida ou solo: ' + ks.join(','),
    );
    A.ok(
      des.some(x => x.k[0] === 'c'),
      'descanso sem guitarra limpa (c*): ' + ks.join(','),
    );
    A.ok(
      taxaMov > 2 * taxaDes,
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
    A.ok((await nSons(p)) > 0, 'não voltou a tocar após ligar');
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
    A.ok((await nSons(p)) > 0, 'ligado após recarregar não toca');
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
    A.ok((await nSons(p)) > 0, 'Continuar não retomou a música');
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
  '08 com o app em segundo plano a música continua': caso({}, async p => {
    await abreTreino(p);
    await espera(p, 300);
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const a0 = (await notas(p)).length;
    await espera(p, 4000);
    A.ok((await notas(p)).length > a0, 'a música parou com o app em segundo plano');
    A.equal(await agendadores(p), 1, 'agendadores com a aba oculta');
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await espera(p, 300);
    A.equal(await agendadores(p), 1, 'voltar não cria um segundo agendador');
  }),
  '09 sem banda.mp3 (404) cai no sintetizador': caso({}, async p => {
    await p.route('**/banda.mp3', r => r.fulfill({ status: 404, body: '' }));
    await abreTreino(p);
    await espera(p, 600);
    A.equal(await p.evaluate(() => Banda.pronta()), false, 'banda carregou mesmo com 404');
    A.ok((await nOsc(p)) > 20, 'sem banda não tocou o sintetizador: ' + (await nOsc(p)));
    A.equal(await nAmostras(p), 0, 'sem banda usou amostras');
    A.ok(
      (await p.evaluate(() => [...window.__osc.map(o => o.type)])).includes('sawtooth'),
      'sintetizador sem a parte agitada',
    );
    A.equal(await agendadores(p), 1, 'agendadores ativos no sintetizador');
  }),
  '10 #faixa mostra a playlist certa (aquecimento, série, alongamento, treino curto)': caso(
    {},
    async p => {
      await abreTreino(p);
      await espera(p, 200);
      A.match(await faixa(p), /Ignição/, 'aquecimento sem a playlist Ignição');
      await p.click('#nx');
      await p.waitForSelector('text=Concluí a série');
      A.match(await faixa(p), /Raiz|Contra a Maré/, 'série sem Raiz nem Contra a Maré');
      for (let k = 0; k < 200 && !(await p.textContent('#nx')).includes('Concluir treino'); k++) {
        await p.click('#nx');
        await espera(p, 20);
      }
      A.match(await faixa(p), /Calmaria/, 'alongamento sem a playlist Calmaria');
      await p.click('#quit').then(() =>
        p
          .locator('#quit[data-confirma]')
          .click({ timeout: 500 })
          .catch(() => {}),
      );
      await espera(p, 200);
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#rapido');
      await p.waitForSelector('#nx');
      await espera(p, 150);
      A.match(await faixa(p), /Ignição/, 'treino curto: aquecimento sem Ignição');
      await p.click('#nx');
      await p.waitForSelector('text=Concluí a série');
      A.match(await faixa(p), /Última Série/, 'treino curto sem Última Série');
    },
  ),
  '11 botão Desligar esconde a playlist': caso({}, async p => {
    await abreTreino(p);
    await espera(p, 200);
    await p.click('#rk');
    A.equal(
      await p.evaluate(() => document.getElementById('faixa').hidden),
      true,
      'playlist visível com música desligada',
    );
    await p.click('#rk');
    A.equal(
      await p.evaluate(() => document.getElementById('faixa').hidden),
      false,
      'playlist não voltou ao ligar',
    );
  }),
});
