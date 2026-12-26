// Compara as telas com imagens de referência e avisa quando o visual muda.
// Uso: node tests/imagens.cjs --salvar   grava as referências (depois de conferir as telas)
//      node tests/imagens.cjs            compara; a diferença vai para tests/imagens-saida/
// Grave e compare no mesmo sistema: outra máquina desenha as letras um pouco diferente.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const { abrir, rodar } = require('./navegador/lib.cjs');

const REF = path.join(__dirname, 'imagens-ref');
const SAIDA = path.join(__dirname, 'imagens-saida');
const SALVAR = process.argv.includes('--salvar');
const AGORA = '2026-12-23T10:00';
const FOLGA_COR = 16; // diferença por canal que ainda conta como igual
const FOLGA_AREA = 0.001; // parte da tela que pode mudar

const TELAS = ['exercicio', 'dieta', 'agenda', 'dormir', 'perfil'].map(aba => ({ nome: aba, aba }));
TELAS.push({ nome: 'sem-perfil', aba: 'exercicio', prof: null });

// sorteios sempre iguais, para a tela não mudar de uma rodada para outra
const semente = () => {
  let s = 1;
  Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
};

async function fotografar({ aba, prof }, largura) {
  const p = await abrir({ aba, prof, largura, agora: AGORA });
  try {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.addInitScript(semente);
    await p.reload({ timeout: 30000 });
    await p.waitForTimeout(500);
    // para o relógio num instante fixo, depois que os avisos de abertura passaram
    await p.clock.pauseAt(new Date(AGORA + ':10-03:00'));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    assert.deepEqual(p.erros, []);
    return await p.screenshot({ fullPage: true, animations: 'disabled' });
  } finally {
    await p.context().close();
  }
}

// devolve a parte diferente (0 a 1) e uma imagem com as diferenças em vermelho
async function comparar(antes, depois) {
  const p = await abrir({ prof: null });
  try {
    return await p.evaluate(
      async ({ a, b, folga }) => {
        const ler = async dados => {
          const img = new Image();
          img.src = 'data:image/png;base64,' + dados;
          await img.decode();
          return img;
        };
        const [x, y] = [await ler(a), await ler(b)];
        if (x.width !== y.width || x.height !== y.height)
          return { parte: 1, motivo: `tamanho ${x.width}x${x.height} -> ${y.width}x${y.height}` };
        const tela = document.createElement('canvas');
        tela.width = x.width;
        tela.height = x.height;
        const c = tela.getContext('2d', { willReadFrequently: true });
        const pontos = img => {
          c.drawImage(img, 0, 0);
          return c.getImageData(0, 0, tela.width, tela.height);
        };
        const um = pontos(x);
        const dois = pontos(y);
        let n = 0;
        for (let i = 0; i < um.data.length; i += 4) {
          if ([0, 1, 2].every(k => Math.abs(um.data[i + k] - dois.data[i + k]) <= folga)) continue;
          dois.data.set([255, 0, 0, 255], i);
          n++;
        }
        c.putImageData(dois, 0, 0);
        const parte = n / (um.data.length / 4);
        return { parte, motivo: `${(parte * 100).toFixed(2)}% da tela`, png: tela.toDataURL() };
      },
      { a: antes.toString('base64'), b: depois.toString('base64'), folga: FOLGA_COR },
    );
  } finally {
    await p.context().close();
  }
}

const testes = {};
for (const tela of TELAS)
  for (const largura of [360, 412]) {
    const nome = `${tela.nome}-${largura}`;
    testes[nome] = async () => {
      const ref = path.join(REF, nome + '.png');
      const foto = await fotografar(tela, largura);
      if (SALVAR) {
        fs.mkdirSync(REF, { recursive: true });
        return fs.writeFileSync(ref, foto);
      }
      assert.ok(fs.existsSync(ref), 'sem referência: rode com --salvar');
      const r = await comparar(fs.readFileSync(ref), foto);
      if (r.parte <= FOLGA_AREA) return;
      fs.mkdirSync(SAIDA, { recursive: true });
      fs.writeFileSync(path.join(SAIDA, nome + '.png'), foto);
      if (r.png) {
        const marcada = Buffer.from(r.png.split(',')[1], 'base64');
        fs.writeFileSync(path.join(SAIDA, nome + '-diferenca.png'), marcada);
      }
      assert.fail('mudou: ' + r.motivo);
    };
  }
rodar(testes);
