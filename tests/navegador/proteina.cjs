const A = require('node:assert/strict');
const { abrir, rodar } = require('./lib.cjs');

/* abre a aba Dieta com o perfil ajustado e devolve o texto do aviso de proteína */
async function aviso(ajuste) {
  const p = await abrir({ aba: 'dieta', prof: ajuste });
  const texto = await p.evaluate(() => ($('protPrato').hidden ? '' : $('protPrato').textContent));
  await p.context().close();
  return texto;
}

const CLAUDE = () => {
  window.claude = {
    use: async n =>
      n == 'sample'
        ? {
            json: async () => ({
              comida: true,
              itens: [{ nome: 'Arroz', gramas: 100, kcal: 128, proteina: 3 }],
            }),
          }
        : null,
  };
};

rodar({
  'foto: avisa que é estimativa e aceita os gramas digitados': async () => {
    const p = await abrir({ aba: 'dieta', claude: CLAUDE });
    await p.setInputFiles('#gal', __dirname + '/foto.png');
    await p.click('#scanGo:not([disabled])');
    A.match(await p.textContent('#scan'), /estimativa pela foto/);
    await p.fill('[data-g="0"]', '250');
    await p.click('#scanSave');
    await p.waitForSelector('#meals h3');
    A.match(await p.textContent('#meals'), /320/);
    await p.context().close();
  },
  'quem quer emagrecer vê quanto falta em comida': async () => {
    const t = await aviso({ obj: 'emagrecer', doe: [], dieta: [], evitar: '' });
    A.match(t, /1\/4 do prato pode não bastar/);
    A.match(t, /Frango grelhado/);
    A.match(t, /Feijão/);
    A.match(t, /2,0 g\/kg/);
  },
  'vegano e "não como" tiram opções': async () => {
    const t = await aviso({ obj: 'musculo', doe: [], dieta: ['e'], evitar: 'lentilha' });
    A.doesNotMatch(t, /Frango|Ovo cozido|Iogurte|Lentilha:/);
    A.match(t, /Tofu/);
  },
  'com doença renal não aparece': async () => {
    A.equal(await aviso({ obj: 'emagrecer', doe: ['renal'] }), '');
  },
  'sem números ou só saúde não aparece': async () => {
    A.equal(await aviso({ obj: 'emagrecer', nums: 'nao' }), '');
    A.equal(await aviso({ obj: 'saude', nums: 'sim' }), '');
  },
});
