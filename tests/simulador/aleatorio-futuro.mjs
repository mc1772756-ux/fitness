// "E se...?" acerta? Milhares de histórias inventadas com hábito que muda; a faixa devia
// conter o que aconteceu em uns 8 de cada 10 casos. Uso: node tools/gerar.mjs &&
// node tests/simulador/aleatorio-futuro.mjs [--n=1500]
process.env.TZ = 'America/Sao_Paulo';
import { fileURLToPath } from 'node:url';
import { carregar } from './app.mjs';

const HOJE = '2027-06-07';
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const dow = d => new Date(d + 'T12:00Z').getUTCDay();

export function medir(total, semente = 1) {
  const app = carregar(fileURLToPath(new URL('../../gerado/index.html', import.meta.url)), {
    ponte: 'Object.assign(globalThis.__app, { F: window.Futuro });',
  });
  let s = semente;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const normal = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  const logit = p => Math.log(p / (1 - p));
  const inv = x => 1 / (1 + Math.exp(-x));
  const r = { casos: 0, dentro: 0, abaixo: 0, acima: 0, largura: 0, erro: 0 };
  while (r.casos < total) {
    const dias = [0, 1, 2, 3, 4, 5, 6].filter(() => rnd() < 0.5);
    if (dias.length < 2) continue;
    const semanas = 8 + Math.floor(rnd() * 14);
    const base = 0.25 + rnd() * 0.7;
    const doDia = dias.map(() => logit(base) + normal() * 0.6);
    /* o ânimo anda devagar de uma semana para outra, e às vezes vem uma fase ruim */
    let animo = 0,
      ruim = 0;
    const docs = {};
    let aconteceu = 0;
    const balanco = 0.2 + rnd() * 0.5;
    for (let w = -semanas; w < 4; w++) {
      animo = animo * 0.7 + normal() * balanco;
      if (ruim > 0) ruim--;
      else if (rnd() < 0.05) ruim = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < 7; i++) {
        const d = soma(HOJE, w * 7 + i),
          k = dias.indexOf(dow(d));
        if (k < 0 || rnd() >= inv(doDia[k] + animo - (ruim ? 2 : 0))) continue;
        if (w < 0)
          docs['treino-' + d] = {
            type: 'treino',
            kind: 'forca',
            date: d,
            ids: ['remada'],
            fb: 'bom',
          };
        else aconteceu++;
      }
    }
    const x = app.F.simular({ docs, hoje: HOJE, dias, semanas: 4, lento: false, zera: {} });
    if (x.falta) continue;
    r.casos++;
    const [a, b] = x.feitos;
    if (aconteceu < a) r.abaixo++;
    else if (aconteceu > b) r.acima++;
    else r.dentro++;
    r.largura += b - a;
    r.erro += Math.abs((a + b) / 2 - aconteceu);
  }
  const pct = v => Math.round((100 * v) / r.casos);
  return {
    casos: r.casos,
    dentro: pct(r.dentro),
    abaixo: pct(r.abaixo),
    acima: pct(r.acima),
    largura: +(r.largura / r.casos).toFixed(2),
    erroDoMeio: +(r.erro / r.casos).toFixed(2),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
  console.log(medir(+args.n || 1500, +args.semente || 1));
}
