// QA de "Falar o que comi" e "Comer fora" (aba DIETA). Uso: node tests/navegador/comida.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const fora = async (p, lugar) => {
  await p.click('#foraSec summary');
  await p.click(`[data-lugar="${lugar}"]`);
  await p.evaluate(() => document.querySelector('#foraLista details')?.setAttribute('open', ''));
  return p.innerText('#foraLista');
};

rodar({
  'escreve a frase, confere os itens e salva': () =>
    com({}, async p => {
      await p.click('#abreFala');
      await p.fill('#falaTexto', 'dois ovos e arroz');
      await p.click('#falaOk');
      A.match(await p.innerText('#tabPrato'), /Ovo[\s\S]*100 g[\s\S]*Arroz/);
      A.doesNotMatch(await p.innerText('#meals'), /Arroz/);
      await p.click('#tabSalvar');
      A.match(await p.innerText('#meals'), /Arroz/);
    }),
  'a voz preenche o texto e fecha o microfone depois de uma frase': () =>
    com({}, async p => {
      await p.evaluate(() => {
        window.Microfone = window.Microfone || {};
      });
      await p.addInitScript(() => {
        window.SpeechRecognition = class {
          start() {
            window.rec = this;
          }
          abort() {
            window.abortou = true;
          }
        };
      });
      await p.reload();
      await p.click('[data-tab="dieta"]').catch(() => {});
      await p.click('#abreFala');
      await p.evaluate(() => window.rec.onresult({ results: [[{ transcript: 'um bife' }]] }));
      A.match(await p.innerText('#tabPrato'), /contra-filé/);
      A.equal(await p.evaluate(() => window.abortou), true);
      A.equal(await p.textContent('#falaMic'), 'Falar');
    }),
  'café com leite e macarrão usam os valores do cardápio': () =>
    com({}, async p => {
      await p.click('#abreFala');
      await p.fill('#falaTexto', 'café com leite e macarrão');
      await p.click('#falaOk');
      A.match(await p.innerText('#tabPrato'), /Café[\s\S]*Leite[\s\S]*Macarrão/);
    }),
  'quem escreveu glúten em "não como" não vê trigo': () =>
    com({ prof: { evitar: 'glúten' } }, async p => {
      await fora(p, 'festa');
      const nomes = (await p.locator('#foraLista .item p').allInnerTexts()).join();
      A.doesNotMatch(nomes, /Coxinha|Pastel|Bolo/);
    }),
  'comer fora mostra pratos e registra': () =>
    com({}, async p => {
      A.match(await fora(p, 'japones'), /Sashimi de salmão[\s\S]*kcal/);
      await p.click('[data-comi="Temaki de salmão"]');
      A.match(await p.innerText('#meals'), /Temaki de salmão/);
    }),
  'grávida não vê peixe cru e vegetariano não vê carne': () =>
    com({ prof: { sexo: 'f', doe: ['gest'] } }, async p => {
      const t = await fora(p, 'japones');
      A.doesNotMatch(t, /Sashimi|Niguiri|Temaki|Uramaki/);
      A.match(t, /peixe cru/);
    }),
  'vegano, sem glúten: árabe só com o que pode': () =>
    com({ prof: { dieta: ['e', 'g'] } }, async p => {
      const t = await fora(p, 'arabe');
      A.match(t, /Homus/);
      const nomes = (await p.locator('#foraLista .item p').allInnerTexts()).join();
      A.doesNotMatch(nomes, /Kafta|Quibe|Esfiha|Shawarma|Tabule|Pão sírio/);
    }),
});
