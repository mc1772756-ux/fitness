// QA do código de barras. Uso: node tests/navegador/leitor.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    await p.click('#abreLeitor');
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
/* finge o Open Food Facts e guarda os endereços pedidos */
const base = async (p, corpo, status = 200) => {
  const pedidos = [];
  await p.context().route('https://world.openfoodfacts.org/**', r => {
    pedidos.push(r.request().url());
    return r.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(corpo),
    });
  });
  return pedidos;
};
const PRODUTO = {
  status: 1,
  product: {
    product_name: 'Iogurte <b>x</b>',
    brands: 'Marca',
    serving_quantity: 170,
    nutriments: { 'energy-kcal_100g': 60, proteins_100g: 4 },
  },
};
const refeicoes = async p => Object.values((await p.dados()).docs).filter(v => v.type == 'meal');
const buscar = async (p, n) => {
  await p.fill('#leNumero', n);
  await p.click('#leBuscar');
  await p.waitForSelector('#leSalvar');
};
/* desenha um EAN-13 de verdade para o leitor decodificar */
const desenho = (p, codigo) =>
  p.evaluate(c => {
    const L =
      '0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' ');
    const inv = s => [...s].map(b => (b == '1' ? '0' : '1')).join('');
    const R = L.map(inv),
      G = R.map(s => [...s].reverse().join(''));
    const par = 'LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split(' ')[
      c[0]
    ];
    const bits =
      '101' +
      [...c.slice(1, 7)].map((d, i) => (par[i] == 'L' ? L : G)[d]).join('') +
      '01010' +
      [...c.slice(7)].map(d => R[d]).join('') +
      '101';
    const t = document.createElement('canvas');
    t.width = bits.length * 4 + 80;
    t.height = 200;
    const x = t.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, t.width, t.height);
    x.fillStyle = '#000';
    [...bits].forEach((b, i) => b == '1' && x.fillRect(40 + i * 4, 20, 4, 160));
    return t.toDataURL('image/png').split(',')[1];
  }, codigo);
rodar({
  'foto do código de barras é lida e busca o produto': () =>
    com({}, async p => {
      const pedidos = await base(p, PRODUTO);
      const png = await desenho(p, '7891000100103');
      await p.setInputFiles('#leFoto', {
        name: 'c.png',
        mimeType: 'image/png',
        buffer: Buffer.from(png, 'base64'),
      });
      await p.waitForSelector('#leSalvar');
      A.equal(await p.inputValue('#leNumero'), '7891000100103');
      A.ok(pedidos[0].includes('/product/7891000100103?fields='), pedidos[0]);
    }),
  'câmera ao vivo lê o código e desliga': () =>
    com({}, async p => {
      await base(p, PRODUTO);
      const png = await desenho(p, '7891000100103');
      /* a câmera de mentira transmite o desenho do código */
      await p.evaluate(async b => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + b;
        await img.decode();
        const t = document.createElement('canvas');
        t.width = img.width;
        t.height = img.height;
        const x = t.getContext('2d');
        setInterval(() => x.drawImage(img, 0, 0), 50);
        x.drawImage(img, 0, 0);
        navigator.mediaDevices.getUserMedia = async () => (window.fluxo = t.captureStream(20));
      }, png);
      await p.click('#leCamera');
      for (let i = 0; i < 40 && !(await p.$('#leSalvar')); i++) {
        await p.clock.runFor(300);
        await new Promise(r => setTimeout(r, 100));
      }
      A.ok(await p.$('#leSalvar'), await p.textContent('#leAviso'));
      A.equal(await p.evaluate(() => window.fluxo.getTracks()[0].readyState), 'ended');
    }),
  'produto encontrado salva a porção comida, sem interpretar HTML': () =>
    com({}, async p => {
      await base(p, PRODUTO);
      await buscar(p, '7891000100103');
      A.equal(await p.inputValue('#leNome'), 'Iogurte <b>x</b>, Marca');
      A.equal(await p.inputValue('#leQtd'), '170');
      await p.click('#leSalvar');
      const [m] = await refeicoes(p);
      A.equal(Math.round(m.items[0].kcal * m.items[0].q), 102);
      A.equal(await p.locator('#meals b b').count(), 0);
    }),
  'não cadastrado: digita o rótulo': () =>
    com({}, async p => {
      await base(p, { status: 0 }, 404);
      await buscar(p, '00000000');
      A.match(await p.textContent('#leAviso'), /não cadastrado/);
      await p.click('#leSalvar');
      A.equal((await refeicoes(p)).length, 0);
      await p.fill('#leKcal', '250,5');
      await p.fill('#leProt', '10');
      await p.click('#leSalvar');
      A.equal((await refeicoes(p)).length, 1);
    }),
  'base fora do ar: ainda dá para registrar': () =>
    com({}, async p => {
      await base(p, {}, 503);
      await buscar(p, '12345678');
      A.match(await p.textContent('#leAviso'), /Sem resposta/);
    }),
  'número curto não vai para a internet': () =>
    com({}, async p => {
      const pedidos = await base(p, PRODUTO);
      await p.fill('#leNumero', '123');
      await p.click('#leBuscar');
      A.equal(pedidos.length, 0);
    }),
  'largura 320 sem rolagem horizontal': () =>
    com({ largura: 320 }, async p => {
      await base(p, PRODUTO);
      await buscar(p, '7891000100103');
      A.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      );
    }),
});
