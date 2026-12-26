// QA: aba Perfil e regras de saúde. Uso: node tests/navegador/perfil.cjs
// O script do app é um bloco {} (funções internas não são globais), então tudo é testado pelo DOM.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const CLIP = () => {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: async t => {
        window.__clip = t;
      },
    },
  });
};
const sem = p => {
  if (p.erros.length) throw new Error('erro JS: ' + p.erros.join(' | '));
};
const ev = (p, f, ...a) => p.evaluate(f, ...a);
const txt = (p, id) => ev(p, i => document.getElementById(i)?.textContent || '', id);
const visivel = (p, id) =>
  ev(
    p,
    i => {
      const e = document.getElementById(i);
      return !!e && !e.hidden && e.offsetParent !== null;
    },
    id,
  );
const figHtml = p => ev(p, () => document.getElementById('heroFig').innerHTML);
const existe = (p, sel) => ev(p, s => !!document.querySelector(s), sel);
// Recarrega. Mitigação de harness: o init script de lib.js às vezes regrava o localStorage no reload;
// nesse caso restaura o valor anterior e recarrega de novo (se persistir, falha como HARNESS, não como app).
const reabrir = async p => {
  const antes = await p.evaluate(() => localStorage.getItem('passo-prato-v1'));
  for (let k = 0; k < 4; k++) {
    await p.reload();
    await p.waitForTimeout(250);
    const d = await p.evaluate(() => localStorage.getItem('passo-prato-v1'));
    if (d === antes) return;
    await p.evaluate(s => localStorage.setItem('passo-prato-v1', s), antes);
  }
  throw new Error('HARNESS: localStorage reescrito pela inicialização de teste');
};
const abrirTudo = async p => {
  await ev(p, () => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
};
const enviar = p => p.click('#f button[type=submit]');
const libera = p =>
  ev(p, () => document.getElementById('play').innerHTML.includes('Aqueça por 3 minutos'));
const setLS = async (p, v) => {
  await p.evaluate(s => localStorage.setItem('passo-prato-v1', s), v);
  await reabrir(p);
};
const perfil = (prof = {}, extra = {}) => abrir({ http: true, aba: 'perfil', ...extra, prof });
const saude = (doe, extra = {}) => ({
  doe,
  ok: ['1'],
  ...(doe.includes('gest') ? { sexo: 'f' } : {}),
  ...extra,
});

const T = {
  'trocar o sexo para Masculino com meta própria de 1300 kcal salva 1500 e avisa': async () => {
    const p = await perfil({ sexo: 'f', meta: 'eu', mkcal: '1300', mprot: '80' });
    try {
      await abrirTudo(p);
      await p.click('label:has(#sexo-m)');
      await p.waitForTimeout(120);
      const d = await p.dados();
      A.equal(d.prof.sexo, 'm');
      A.equal(d.prof.meta, 'eu');
      A.equal(d.prof.mkcal, '1500', 'mkcal salva');
      A.equal(
        await ev(p, () => document.getElementById('mkcal').value),
        '1500',
        'campo do formulário',
      );
      A.equal(
        await txt(p, 'toast'),
        'Boneco atualizado. Sua meta subiu para 1500 kcal, o mínimo seguro.',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'trocar o sexo para Feminino com meta própria de 1300 kcal mantém a meta': async () => {
    const p = await perfil({ sexo: 'm', meta: 'eu', mkcal: '1300', mprot: '80' });
    try {
      await abrirTudo(p);
      await p.click('label:has(#sexo-f)');
      await p.waitForTimeout(120);
      const d = await p.dados();
      A.equal(d.prof.sexo, 'f');
      A.equal(d.prof.mkcal, '1300', '1300 é válido para mulher');
      A.equal(await txt(p, 'toast'), 'Boneco e calorias atualizados.');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'trocar o sexo para Feminino com meta de 1300 kcal, mas meta do app, não altera mkcal':
    async () => {
      const p = await perfil({ sexo: 'm', meta: 'app', mkcal: '', mprot: '' });
      try {
        await abrirTudo(p);
        await p.click('label:has(#sexo-f)');
        await p.waitForTimeout(120);
        const d = await p.dados();
        A.equal(d.prof.sexo, 'f');
        A.equal(d.prof.meta, 'app');
        A.equal(d.prof.mkcal, '', 'meta do app não recebe mínimo');
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  'idade inválida (5) mostra erro e não salva': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.fill('#idade', '5');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /Confira sua idade: use um valor entre 12 e 110/);
      A.equal((await p.dados()).prof.idade, '35');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'peso com vírgula "80,5" é salvo como 80.5': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.fill('#peso', '80,5');
      await enviar(p);
      A.equal((await p.dados()).prof.peso, '80.5');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'altura em metros "1,75" é salva como 175 cm': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.fill('#altura', '1,75');
      await enviar(p);
      A.equal((await p.dados()).prof.altura, '175');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'altura "0,5" (50 cm) é recusada': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.fill('#altura', '0,5');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /altura em centímetros[\s\S]*entre 100 e 230/);
      A.equal((await p.dados()).prof.altura, '175');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'peso "24,9" é recusado (mínimo 25)': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.fill('#peso', '24,9');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /peso em quilos[\s\S]*entre 25 e 350/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'meta própria de calorias abaixo de 1500 (homem) é recusada': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#meta-eu)');
      await p.fill('#mkcal', '1400');
      await p.fill('#mprot', '100');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /entre 1500 e 6000/);
      A.notEqual((await p.dados()).prof.meta, 'eu');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'meta própria de proteína fora de 20–350 g é recusada': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#meta-eu)');
      await p.fill('#mkcal', '2000');
      await p.fill('#mprot', '10');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /proteína entre 20 e 350/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'meta própria de água com vírgula "2,5" copos é recusada': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#meta-eu)');
      await p.fill('#mkcal', '2000');
      await p.fill('#mprot', '100');
      await p.fill('#magua', '2,5');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /de 1 a 16 copos/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'meta própria válida é salva e aparece na aba Dieta': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#meta-eu)');
      await p.fill('#mkcal', '1800');
      await p.fill('#mprot', '120');
      await p.fill('#magua', '9');
      await enviar(p);
      const d = await p.dados();
      A.equal(d.prof.meta, 'eu');
      A.equal(d.prof.mkcal, '1800');
      await p.click('nav a[href="#dieta"]');
      await p.waitForTimeout(100);
      A.match(await txt(p, 'nut'), /de 1\.800 kcal/);
      A.match(await txt(p, 'nut'), /de 120 g/);
      A.match(await txt(p, 'waterTxt'), /de uma meta de 9/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'consentimento de saúde é obrigatório quando há condição': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#doe-dm2)');
      A.equal(await visivel(p, 'okBox'), true);
      await enviar(p);
      A.match(await txt(p, 'fErr'), /marque a autorização/);
      A.ok(!((await p.dados()).prof.doe || []).length, 'não deveria salvar sem consentimento');
      await p.click('label:has(#ok-1)');
      await enviar(p);
      const d = await p.dados();
      A.deepEqual(d.prof.doe, ['dm2']);
      A.deepEqual(d.prof.ok, ['1']);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'dias de treino fora de 2 a 5 são recusados': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#dias-3)');
      await p.click('label:has(#dias-5)');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /de 2 a 5 dias/);
      A.deepEqual((await p.dados()).prof.dias, [1, 3, 5]);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'horário do treino vazio é recusado': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.fill('#hora', '');
      await enviar(p);
      A.match(await txt(p, 'fErr'), /horário para treinar/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'salvar tudo e recarregar mantém dias, horários, condições, remédios e limites': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      await p.click('label:has(#dias-2)');
      await p.click('label:has(#dias-5)');
      await p.fill('#hora', '06:45');
      await p.fill('#hcafe', '06:30');
      await p.fill('#halm', '12:00');
      await p.fill('#hlan', '');
      await p.fill('#hjan', '19:00');
      await p.fill('#hdorme', '22:30');
      await p.click('label:has(#doe-dm2)');
      await p.click('label:has(#doe-has)');
      await p.click('label:has(#ok-1)');
      await p.click('label:has(#rem-metf)');
      await p.click('label:has(#rem-antih)');
      await p.click('label:has(#lim-joelho)');
      await p.fill('#lesao', 'Cirurgia no joelho');
      await enviar(p);
      await reabrir(p);
      await abrirTudo(p);
      const v = id => document.getElementById(id).value;
      const f = await ev(p, () => ({
        dias: [...document.querySelectorAll('[name=dias]:checked')].map(e => +e.value).sort(),
        hora: document.getElementById('hora').value,
        hcafe: document.getElementById('hcafe').value,
        halm: document.getElementById('halm').value,
        hlan: document.getElementById('hlan').value,
        hjan: document.getElementById('hjan').value,
        hdorme: document.getElementById('hdorme').value,
        doe: [...document.querySelectorAll('[name=doe]:checked')].map(e => e.value).sort(),
        rem: [...document.querySelectorAll('[name=rem]:checked')].map(e => e.value).sort(),
        lim: [...document.querySelectorAll('[name=lim]:checked')].map(e => e.value),
        lesao: document.getElementById('lesao').value,
        ok: !!document.querySelector('#ok-1')?.checked,
      }));
      A.deepEqual(f.dias, [1, 2, 3], 'dias');
      A.equal(f.hora, '06:45');
      A.equal(f.hcafe, '06:30');
      A.equal(f.halm, '12:00');
      A.equal(f.hlan, '');
      A.equal(f.hjan, '19:00');
      A.equal(f.hdorme, '22:30');
      A.deepEqual(f.doe, ['dm2', 'has']);
      A.deepEqual(f.rem, ['antih', 'metf']);
      A.deepEqual(f.lim, ['joelho']);
      A.equal(f.lesao, 'Cirurgia no joelho');
      A.equal(f.ok, true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'gostos e não gostos: toque alterna gosto, não gosto, neutro e persiste': async () => {
    const p = await perfil();
    try {
      await abrirTudo(p);
      const q = '#fpref [data-k="arroz"]';
      const dv = () => ev(p, s => document.querySelector(s).dataset.v, q);
      await p.click(q);
      A.equal(await dv(), '1');
      await p.click(q);
      A.equal(await dv(), '-1');
      await p.click(q);
      A.equal(await dv(), '0');
      await p.click(q);
      await p.click('#fpref [data-k="feijao"]');
      await p.click('#fpref [data-k="feijao"]');
      await enviar(p);
      const d = await p.dados();
      A.deepEqual(d.prof.food, { arroz: 1, feijao: -1 });
      await reabrir(p);
      await abrirTudo(p);
      A.equal(
        await ev(p, () =>
          document.querySelector('#fpref [data-k="arroz"]').getAttribute('aria-label'),
        ),
        'Arroz branco: gosto',
      );
      A.equal(
        await ev(p, () =>
          document.querySelector('#fpref [data-k="feijao"]').getAttribute('aria-label'),
        ),
        'Feijão: não como',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'campos condicionais: GLP-1 mostra efeitos, condição mostra liberação, meta própria mostra metas':
    async () => {
      const p = await perfil();
      try {
        await abrirTudo(p);
        A.equal(await visivel(p, 'giBox'), false);
        A.equal(await visivel(p, 'libBox'), false);
        A.equal(await visivel(p, 'mBox'), false);
        A.equal(await visivel(p, 'okBox'), false);
        await p.click('label:has(#rem-glp1)');
        A.equal(await visivel(p, 'giBox'), true);
        await p.click('label:has(#rem-glp1)');
        A.equal(await visivel(p, 'giBox'), false);
        await p.click('label:has(#doe-dm1)');
        A.equal(await visivel(p, 'libBox'), true);
        A.equal(await visivel(p, 'okBox'), true);
        await p.click('label:has(#doe-dm1)');
        A.equal(await visivel(p, 'libBox'), false);
        A.equal(await visivel(p, 'okBox'), false);
        await p.click('label:has(#meta-eu)');
        A.equal(await visivel(p, 'mBox'), true);
        await p.click('label:has(#meta-app)');
        A.equal(await visivel(p, 'mBox'), false);
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  'medida de peso "81,2" é registrada e aparece na lista': async () => {
    const p = await perfil();
    try {
      await p.click('#mAdd');
      A.match(await txt(p, 'mMsg'), /Use um valor entre 25 e 350/);
      await p.fill('#ma', '81,2');
      await p.click('#mAdd');
      A.equal(await txt(p, 'mMsg'), 'Medida registrada.');
      A.match(await txt(p, 'mList'), /81,2 kg/);
      A.equal((await p.dados()).prof.peso, '81.2');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão 130/80 é registrada como "130 por 80 mmHg"': async () => {
    const p = await perfil({ doe: ['dm2'] });
    try {
      await p.selectOption('#mk', 'pa');
      A.equal(await visivel(p, 'mbL'), true);
      await p.fill('#ma', '130');
      await p.fill('#mb', '80');
      await p.click('#mAdd');
      A.match(await txt(p, 'mList'), /130 por 80 mmHg/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão com mínima não menor que a máxima é recusada': async () => {
    const p = await perfil({ doe: ['dm2'] });
    try {
      await p.selectOption('#mk', 'pa');
      await p.fill('#ma', '120');
      await p.fill('#mb', '120');
      await p.click('#mAdd');
      A.match(await txt(p, 'mMsg'), /máxima e a mínima/);
      A.equal(await txt(p, 'mList'), '');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'glicemia 15 é recusada e 65 mostra alerta de hipoglicemia': async () => {
    const p = await perfil({ doe: ['dm2'] });
    try {
      await p.selectOption('#mk', 'gli');
      await p.fill('#ma', '15');
      await p.click('#mAdd');
      A.match(await txt(p, 'mMsg'), /entre 20 e 700/);
      await p.fill('#ma', '65');
      await p.click('#mAdd');
      A.match(await txt(p, 'mMsg'), /Glicemia baixa. Tome 15 g/);
      A.match(await txt(p, 'mList'), /65 mg\/dL/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão 185/125 mostra alerta de pressão muito alta': async () => {
    const p = await perfil({ doe: ['dm2'] });
    try {
      await p.selectOption('#mk', 'pa');
      await p.fill('#ma', '185');
      await p.fill('#mb', '125');
      await p.click('#mAdd');
      A.match(await txt(p, 'mMsg'), /Pressão muito alta/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'apagar medida mostra "Desfazer" e restaura': async () => {
    const p = await perfil();
    try {
      await p.fill('#ma', '79');
      await p.click('#mAdd');
      await p.click('#mList [data-md]');
      A.equal((await txt(p, 'mList')).includes('79 kg'), false);
      await p.click('#toast button');
      A.match(await txt(p, 'mList'), /79 kg/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'resumo para o médico inclui condições, remédios, medidas e idade': async () => {
    const p = await abrir({
      http: true,
      aba: 'perfil',
      claude: CLIP,
      prof: { doe: ['dm2'], rem: ['metf'], ok: ['1'] },
    });
    try {
      await p.fill('#ma', '82');
      await p.click('#mAdd');
      await p.click('#copyR');
      await p.waitForTimeout(100);
      const t = await ev(p, () => window.__clip || '');
      A.match(t, /Idade: 35; peso: 82 kg; altura: 175 cm/);
      A.match(t, /Condições: Diabetes tipo 2/);
      A.match(t, /Remédios: Metformina/);
      A.match(t, /Medidas recentes:[\s\S]*Peso: 82 kg/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'apagar tudo: um toque não apaga, dois toques apagam': async () => {
    const p = await abrir({
      http: true,
      aba: 'perfil',
      docs: { 'med-1': { type: 'med', date: '2026-12-20', at: 1, k: 'peso', a: 80 } },
    });
    try {
      await p.click('#wipe');
      A.equal(await txt(p, 'wipe'), 'Toque de novo para apagar tudo');
      let d = await p.dados();
      A.ok(d.prof && Object.keys(d.docs).length === 1, 'não deveria apagar com um toque');
      await p.click('#wipe');
      d = await p.dados();
      A.equal(d.prof, null);
      A.deepEqual(d.docs, {});
      A.equal(await txt(p, 'wipe'), 'Apagar todos os meus dados');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'DM1 sem liberação bloqueia o treino; com liberação "sim" libera': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { lib: 'nao' }) });
    try {
      A.equal(await existe(p, '#go'), false);
      A.equal(await visivel(p, 'blk'), true);
      await p.evaluate(() => {
        const d = JSON.parse(localStorage.getItem('passo-prato-v1'));
        d.prof.lib = 'sim';
        localStorage.setItem('passo-prato-v1', JSON.stringify(d));
      });
      await reabrir(p);
      A.equal(await existe(p, '#go'), true);
      A.equal(await visivel(p, 'blk'), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'cardiopatia bloqueia treino sem liberação': async () => {
    const p = await abrir({ http: true, prof: saude(['cardio']) });
    try {
      A.equal(await existe(p, '#go'), false);
      A.equal(await visivel(p, 'blk'), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'DM2 sem remédio não bloqueia treino nem pede checagem': async () => {
    const p = await abrir({ http: true, prof: saude(['dm2']) });
    try {
      A.equal(await visivel(p, 'blk'), false);
      A.equal(await existe(p, '#go'), true);
      await p.click('#go');
      A.equal(await libera(p), true);
      A.equal(
        await ev(p, () => document.getElementById('play').innerHTML.includes('Antes de começar')),
        false,
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'hipertensão com insulina exige pressão e glicemia antes do treino (sem "Não medi hoje")':
    async () => {
      const p = await abrir({ http: true, prof: saude(['has'], { rem: ['insulina'] }) });
      try {
        await p.click('#go');
        A.equal(await ev(p, () => document.getElementById('dlg').open), true);
        A.equal(await existe(p, '#pcS'), true);
        A.equal(await existe(p, '#pcG'), true);
        A.equal(await existe(p, '#pcN'), false);
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  'hipertensão + insulina: só glicemia preenchida não deve iniciar o treino': async () => {
    const p = await abrir({ http: true, prof: saude(['has', 'dm2'], { rem: ['insulina'] }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '120');
      await p.click('#pc .btn');
      await p.waitForTimeout(150);
      A.equal(await libera(p), false, 'treino iniciou sem pressão');
      A.match(await txt(p, 'pcM'), /dois valores da pressão/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'hipertensão sem remédio: "Não medi hoje" libera o treino': async () => {
    const p = await abrir({ http: true, prof: saude(['has']) });
    try {
      await p.click('#go');
      A.equal(await existe(p, '#pcN'), true);
      await p.click('#pcN');
      await p.waitForTimeout(150);
      A.equal(await libera(p), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão 161/100 bloqueia treino (acima de 160 por 100)': async () => {
    const p = await abrir({ http: true, prof: saude(['has']) });
    try {
      await p.click('#go');
      await p.fill('#pcS', '161');
      await p.fill('#pcD', '100');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Não treine com a pressão acima de 160 por 100/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão 160/101 bloqueia treino pela mínima': async () => {
    const p = await abrir({ http: true, prof: saude(['has']) });
    try {
      await p.click('#go');
      await p.fill('#pcS', '160');
      await p.fill('#pcD', '101');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Não treine com a pressão acima de 160 por 100/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão 160/100 libera o treino (limite inclusivo)': async () => {
    const p = await abrir({ http: true, prof: saude(['has']) });
    try {
      await p.click('#go');
      await p.fill('#pcS', '160');
      await p.fill('#pcD', '100');
      await p.click('#pc .btn');
      await p.waitForTimeout(150);
      A.equal(await libera(p), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão 180/110 é "muito alta"': async () => {
    const p = await abrir({ http: true, prof: saude(['has']) });
    try {
      await p.click('#go');
      await p.fill('#pcS', '180');
      await p.fill('#pcD', '110');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Pressão muito alta/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão mínima igual à máxima é recusada na checagem': async () => {
    const p = await abrir({ http: true, prof: saude(['has']) });
    try {
      await p.click('#go');
      await p.fill('#pcS', '120');
      await p.fill('#pcD', '120');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /dois valores da pressão/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'glicemia 69 bloqueia treino com aviso de açúcar rápido': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { lib: 'sim' }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '69');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /15 g de açúcar rápido/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'glicemia 89 bloqueia; 90 libera o treino': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { lib: 'sim' }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '89');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Glicemia baixa para treinar/);
      await p.fill('#pcG', '90');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /toque de novo/);
      await p.click('#pc .btn');
      await p.waitForTimeout(150);
      A.equal(await libera(p), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'glicemia 271 bloqueia e 270 libera (limite de 270)': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { lib: 'sim' }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '271');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /acima de 270/);
      await p.fill('#pcG', '270');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /toque de novo/);
      await p.click('#pc .btn');
      await p.waitForTimeout(150);
      A.equal(await libera(p), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'glicemia fora de 20–700 é recusada': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { lib: 'sim' }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '800');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Meça a glicemia/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'sintoma marcado na checagem impede treino': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { lib: 'sim' }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '120');
      await p.click('#pcX');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Não treine agora/);
      A.equal(await libera(p), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'gravidez: sem meta de calorias e aviso de treino deitada': async () => {
    const p = await abrir({ http: true, prof: saude(['gest']), aba: 'dieta' });
    try {
      A.match(await txt(p, 'goalNote'), /pré-natal/);
      A.doesNotMatch(await txt(p, 'nut'), /de [\d.]+ kcal/);
      await p.ir('exercicio');
      A.match(await txt(p, 'careT'), /deitada/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'transtorno alimentar: sem números nem metas de calorias': async () => {
    const p = await abrir({ http: true, prof: saude(['ta']), aba: 'dieta' });
    try {
      A.match(await txt(p, 'goalNote'), /sem números/);
      A.equal(await visivel(p, 'nut'), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'doença renal: sem meta de calorias e bloqueio sem liberação': async () => {
    const p = await abrir({ http: true, prof: saude(['renal']), aba: 'dieta' });
    try {
      A.match(await txt(p, 'goalNote'), /médico ou nutricionista/);
      A.doesNotMatch(await txt(p, 'nut'), /de [\d.]+ kcal/);
      await p.click('nav a[href="#exercicio"]');
      await p.waitForTimeout(150);
      A.equal(await visivel(p, 'blk'), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'dislipidemia: sem bloqueio, aviso de 150 minutos de caminhada': async () => {
    const p = await abrir({ http: true, prof: saude(['dislip']) });
    try {
      A.equal(await visivel(p, 'blk'), false);
      A.match(await txt(p, 'careT'), /150 minutos/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pressão alta: aviso de sódio e DASH na aba Dieta, sem bloqueio': async () => {
    const p = await abrir({ http: true, prof: saude(['has']), aba: 'dieta' });
    try {
      A.match(await txt(p, 'careF'), /2 g de sódio/);
      A.match(await txt(p, 'careF'), /DASH/);
      await p.click('nav a[href="#exercicio"]');
      await p.waitForTimeout(150);
      A.equal(await visivel(p, 'blk'), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'insulina ou sulfonilureia: aviso de não pular refeições e meta de manutenção': async () => {
    const p = await abrir({
      http: true,
      prof: saude(['dm2'], { rem: ['sulf'], obj: 'emagrecer', peso: '95', altura: '170' }),
      aba: 'dieta',
    });
    try {
      A.match(await txt(p, 'careF'), /Não pule refeições/);
      A.match(await txt(p, 'goalNote'), /manutenção/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'GLP-1 com insulina: sem kcal fixas, orientação de combinar com o médico': async () => {
    const p = await abrir({
      http: true,
      prof: saude(['dm2'], {
        rem: ['glp1', 'insulina'],
        peso: '95',
        altura: '170',
        obj: 'emagrecer',
      }),
      aba: 'dieta',
    });
    try {
      A.match(await txt(p, 'goalNote'), /combine as calorias com seu médico/);
      A.doesNotMatch(await txt(p, 'nut'), /de [\d.]+ kcal/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'betabloqueador com DM1: aviso de hipoglicemia mascarada': async () => {
    const p = await abrir({ http: true, prof: saude(['dm1'], { rem: ['betab'], lib: 'sim' }) });
    try {
      const t = await txt(p, 'careT');
      A.match(t, /conversar, mas não cantar/);
      A.match(t, /esconder a tremedeira/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'nenhum texto de saúde sugere mudar dose ou suspender remédio (todas as condições e remédios)':
    async () => {
      const p = await abrir({ http: true, prof: null });
      try {
        const conds = [
            'predm',
            'dm1',
            'dm2',
            'has',
            'dislip',
            'renal',
            'cardio',
            'gest',
            'ta',
            'outra',
          ],
          rems = [
            'glp1',
            'insulina',
            'sulf',
            'metf',
            'sglt2',
            'antih',
            'betab',
            'diur',
            'estatina',
          ];
        const combos = [
          ...conds.map(c => ({ doe: [c], rem: [] })),
          ...rems.map(r => ({ doe: ['dm1', 'has', 'cardio', 'renal'], rem: [r] })),
          { doe: conds, rem: rems },
        ];
        const re =
          /\b(reduz\w*|diminu\w*|suspend\w*|troque\w*|aument\w*|interrompa\w*|pare de tomar|tome mais|tome menos)\b[^.]*\b(dose|remédio|medicamento|insulina|sulfonilureia|metformina)|\b(dose|remédio)\b[^.]*\b(reduza|diminua|suspenda|troque|aumente|pare)\b/i;
        const ruins = [];
        for (const c of combos) {
          await setLS(
            p,
            JSON.stringify({
              prof: {
                ...c,
                ok: ['1'],
                sexo: 'm',
                idade: '50',
                peso: '90',
                altura: '170',
                obj: 'emagrecer',
                lib: 'sim',
                dias: [1, 3, 5],
                hora: '18:30',
                local: 'casa',
              },
              docs: {},
            }),
          );
          const s = await ev(p, () => [
            document.getElementById('careT').textContent,
            document.getElementById('careF').textContent,
            document.getElementById('goalNote').textContent,
          ]);
          for (const t of s) if (re.test(t)) ruins.push(JSON.stringify(c) + ': ' + t.slice(0, 160));
        }
        A.deepEqual(ruins, []);
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  'perfil antigo com campos faltando carrega com padrões': async () => {
    const p = await abrir({ http: true, prof: null, aba: 'perfil' });
    try {
      await setLS(
        p,
        JSON.stringify({ prof: { idade: '50', peso: '90', altura: '170' }, docs: {} }),
      );
      await abrirTudo(p);
      A.equal(await ev(p, () => document.getElementById('idade').value), '50');
      A.equal(await ev(p, () => document.getElementById('hcafe').value), '07:00');
      A.equal(await ev(p, () => document.getElementById('sexo-f').checked), false);
      A.equal(await visivel(p, 'okBox'), false);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'perfil antigo com dias em texto e horário carrega sem erro': async () => {
    const p = await abrir({ http: true, prof: null, aba: 'perfil' });
    try {
      await setLS(
        p,
        JSON.stringify({
          prof: {
            idade: '40',
            peso: '70',
            altura: '165',
            sexo: 'f',
            obj: 'saude',
            dias: ['2', '4'],
            hora: '07:30',
            doe: ['has'],
            rem: ['metf'],
            ok: ['1'],
          },
          docs: {},
        }),
      );
      await abrirTudo(p);
      A.deepEqual(
        await ev(p, () =>
          [...document.querySelectorAll('[name=dias]:checked')].map(e => +e.value).sort(),
        ),
        [2, 4],
      );
      A.equal(await ev(p, () => document.getElementById('hora').value), '07:30');
      A.equal(await ev(p, () => document.getElementById('doe-has').checked), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'localStorage corrompido (texto inválido) não quebra o app e permite salvar': async () => {
    const p = await abrir({ http: true, prof: null, aba: 'perfil' });
    try {
      await setLS(p, '{isto nao é json');
      A.equal(await existe(p, 'nav'), true);
      await abrirTudo(p);
      A.equal(await ev(p, () => document.getElementById('idade').value), '');
      await p.fill('#idade', '33');
      await p.fill('#peso', '70');
      await p.fill('#altura', '168');
      await enviar(p);
      A.equal((await p.dados()).prof.idade, '33');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'localStorage com docs inválido não quebra a aba Perfil': async () => {
    const p = await abrir({ http: true, prof: null, aba: 'perfil' });
    try {
      await setLS(p, '{"prof":null,"docs":"xxx"}');
      A.equal(await existe(p, '#f'), true);
      await abrirTudo(p);
      await p.click('#mAdd');
      A.match(await txt(p, 'mMsg'), /Use um valor/);
      sem(p);
    } finally {
      await p.context().close();
    }
  },
  'escolher Masculino sem salvar muda o boneco da tela e da lista de exercícios': async () => {
    const p = await abrir({ http: true, prof: { sexo: 'f' } });
    try {
      const lista = () => ev(p, () => document.querySelector('#exList svg').innerHTML);
      const antes = await lista();
      const femHero = await figHtml(p);
      A.equal(await ev(p, () => document.getElementById('heroFig').dataset.c), 'f');
      await p.click('nav a[href="#perfil"]');
      await p.click('label:has(#sexo-m)');
      await p.ir('exercicio');
      A.equal(await ev(p, () => document.getElementById('heroFig').dataset.c), 'm');
      A.notEqual(await lista(), antes, 'a primeira figura da lista não mudou');
      const masHero = await figHtml(p);
      A.ok(masHero.length > 500, 'boneco masculino vazio');
      A.notEqual(masHero, femHero, 'boneco masculino igual ao feminino');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'pessoa nova (sem perfil): Masculino muda o boneco e não cria perfil': async () => {
    const p = await abrir({ http: true, prof: null, aba: 'perfil' });
    try {
      await p.ir('exercicio');
      const femHero = await figHtml(p);
      await p.ir('perfil');
      await p.click('label:has(#sexo-m)');
      await p.ir('exercicio');
      A.equal(await ev(p, () => document.getElementById('heroFig').dataset.c), 'm');
      A.notEqual(await figHtml(p), femHero, 'boneco não mudou para masculino');
      A.equal((await p.dados()).prof, null, 'não deveria criar perfil');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'voltar para Feminino volta o boneco e salva a escolha': async () => {
    const p = await abrir({ http: true, prof: { sexo: 'm' } });
    try {
      await p.emulateMedia({ reducedMotion: 'reduce' }); // sem animação, para comparar o boneco parado
      await p.click('nav a[href="#perfil"]');
      await p.click('label:has(#sexo-f)');
      await p.ir('exercicio');
      A.equal(await ev(p, () => document.getElementById('heroFig').dataset.c), 'f');
      const femDepois = await figHtml(p);
      await p.ir('perfil');
      await p.click('label:has(#sexo-m)');
      await p.ir('exercicio');
      const masc = await figHtml(p);
      await p.ir('perfil');
      await p.click('label:has(#sexo-f)');
      await p.ir('exercicio');
      A.equal(await figHtml(p), femDepois, 'voltar para Feminino não redesenhou o boneco feminino');
      A.notEqual(femDepois, masc, 'o boneco feminino é igual ao masculino');
      A.equal((await p.dados()).prof.sexo, 'f');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'a escolha de sexo persiste ao recarregar': async () => {
    const p = await abrir({ prof: { sexo: 'f' }, aba: 'perfil', http: true });
    try {
      await p.click('label:has(#sexo-m)');
      A.equal((await p.dados()).prof.sexo, 'm');
      await reabrir(p);
      await p.ir('exercicio');
      A.equal(await ev(p, () => document.getElementById('heroFig').dataset.c), 'm');
      A.equal(await ev(p, () => document.getElementById('sexo-m').checked), true);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'peso digitado e não salvo não se perde ao escolher o sexo': async () => {
    const p = await perfil();
    try {
      await p.fill('#peso', '77,5');
      await p.click('label:has(#sexo-f)');
      A.equal(await ev(p, () => document.getElementById('peso').value), '77,5');
      A.equal((await p.dados()).prof.peso, '80', 'o peso não salvo foi gravado');
      A.equal((await p.dados()).prof.sexo, 'f');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'meta de calorias na aba Dieta muda com o sexo': async () => {
    const p = await abrir({ http: true, prof: { sexo: 'f', meta: 'app' } });
    try {
      await p.click('nav a[href="#dieta"]');
      await p.waitForTimeout(100);
      const fem = await txt(p, 'nut');
      A.match(fem, /de [\d.]+ kcal/);
      await p.click('nav a[href="#perfil"]');
      await p.click('label:has(#sexo-m)');
      await p.click('nav a[href="#dieta"]');
      await p.waitForTimeout(100);
      const masc = await txt(p, 'nut');
      A.match(masc, /de [\d.]+ kcal/);
      A.notEqual(masc, fem, 'a meta de calorias não mudou: ' + masc);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'treino guiado usa o boneco masculino': async () => {
    const abreTreino = async sexo => {
      const p = await abrir({ http: true, prof: { sexo: 'f' } });
      if (sexo === 'm') {
        await p.click('nav a[href="#perfil"]');
        await p.click('label:has(#sexo-m)');
        await p.click('nav a[href="#exercicio"]');
      }
      await p.click('#go');
      await p.waitForTimeout(150);
      A.equal(await libera(p), true, 'treino não abriu (' + sexo + ')');
      const fig = await ev(p, () => document.getElementById('pf').innerHTML);
      sem(p);
      return { p, fig };
    };
    const f = await abreTreino('f');
    await f.p.context().close();
    const m = await abreTreino('m');
    try {
      A.ok(m.fig.length > 500, 'figura do treino guiado vazia');
      A.notEqual(m.fig, f.fig, 'figura do treino guiado igual à feminina');
      sem(m.p);
    } finally {
      await m.p.context().close();
    }
  },
  'boneco masculino difere do feminino em todos os exercícios da lista': async () => {
    const vistos = new Set();
    for (const prof of [
      { nivel: 'ini', local: 'casa' },
      { nivel: 'adv', local: 'academia', acad: ['1', '3', '5'] },
    ]) {
      const p = await abrir({ http: true, prof, aba: 'perfil' });
      try {
        const cole = async sexo => {
          await p.ir('perfil');
          await p.click(`label:has(#sexo-${sexo})`);
          await p.ir('exercicio');
          const out = {};
          for (const d of [1, 2, 3, 4, 5, 6, 0]) {
            await ev(p, d => document.querySelector(`[data-wd="${d}"]`).click(), d);
            Object.assign(
              out,
              await ev(p, () =>
                Object.fromEntries(
                  [...document.querySelectorAll('#exList svg[data-id]')].map(s => [
                    s.dataset.id,
                    s.innerHTML,
                  ]),
                ),
              ),
            );
          }
          return out;
        };
        const M = await cole('m'),
          F = await cole('f');
        for (const id of Object.keys(M)) {
          vistos.add(id);
          A.ok(id in F, 'falta feminino de ' + id);
          A.notEqual(M[id], F[id], 'boneco igual ao feminino em ' + id);
        }
        sem(p);
      } finally {
        await p.context().close();
      }
    }
    A.ok(vistos.size >= 12, 'poucos exercícios testados: ' + vistos.size);
    console.log('  exercícios comparados: ' + vistos.size);
  },
  'fontes dos cuidados ficam no Perfil, não nas outras abas': async () => {
    const p = await abrir({ prof: saude(['has']), aba: 'perfil' });
    try {
      const conta = sel => p.$$eval(sel + ' a[href*="doi.org"]', l => l.length);
      A.ok((await conta('#refS')) > 20, 'sem fontes no Perfil');
      for (const s of ['#exercicio', '#dieta', '#agenda'])
        A.equal(await conta(s), 0, 'link de fonte em ' + s);
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  'glicemia 95 (aviso) não registra a medição de novo no segundo toque': async () => {
    const p = await abrir({ prof: saude(['dm1'], { lib: 'sim' }) });
    try {
      await p.click('#go');
      await p.fill('#pcG', '95');
      await p.click('#pc .btn');
      A.match(await txt(p, 'pcM'), /Glicemia em 95 mg\/dL, perto do limite/);
      await p.click('#pc .btn');
      await p.waitForTimeout(150);
      A.equal(await libera(p), true);
      const meds = Object.keys((await p.dados()).docs).filter(k => k.startsWith('med-'));
      A.equal(meds.length, 1, 'medição registrada ' + meds.length + ' vezes');
      sem(p);
    } finally {
      await p.context().close();
    }
  },
};

rodar(T);
