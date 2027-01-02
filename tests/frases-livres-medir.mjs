// Mede a frase livre numa lista [frase, "tipo:detalhe;..."]. Uso direto: node ... lista.json
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const chave = s =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function medir(lista) {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)), {
    extras:
      /^(tabela\/(dados|extras|almoco|ibge|alergia-taco)|fala\/interpretar|memoria\/(datas|imprevistos|perguntas)|voz\/conversa)\.js$/,
    ponte: `Object.assign(globalThis.__app, { ler: (t, d) => window.FraseLivre.ler(t, d),
      nome: t => window.Fala.interpretar(t).itens[0]?.alimento[0] || t });`,
  });
  let certos = 0,
    dados = 0,
    pedidos = 0,
    indevidos = 0;
  const erros = [];
  for (const [frase, esperado] of lista) {
    const quer = [];
    for (const p of esperado.split(';').filter(Boolean)) {
      const [tipo, d] = p.split(':');
      if (tipo == 'comida') quer.push(...d.split(',').map(x => 'comida:' + chave(app.nome(x))));
      else quer.push(p);
    }
    const veio = app.ler(frase, new Date('2026-01-05T12:00:00')).fatos.map(f => {
      if (f.tipo == 'comida') return 'comida:' + chave(f.item.alimento[0]);
      if (f.tipo == 'sono') return 'sono:' + (f.h ? f.h + 'h' : f.como);
      if (f.tipo == 'agua') return 'agua:' + f.n;
      if (f.tipo == 'pulou') return 'pulou:' + f.i;
      if (f.tipo == 'dor') return 'dor:' + f.parte;
      return f.tipo;
    });
    const falta = [...quer];
    const sobra = [];
    for (const v of veio) {
      /* comida: basta o nome pedido aparecer no nome da tabela */
      const i = falta.findIndex(q =>
        q.startsWith('comida:')
          ? v.startsWith('comida:') && (v == q || v.includes(q.slice(7)))
          : q == v,
      );
      if (i < 0) sobra.push(v);
      else {
        falta.splice(i, 1);
        certos++;
      }
    }
    dados += veio.length;
    pedidos += quer.length;
    if (!quer.length && veio.length) indevidos++;
    if (falta.length || sobra.length) erros.push({ frase, falta, sobra });
  }
  return { precisao: certos / (dados || 1), achados: certos / (pedidos || 1), indevidos, erros };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = medir(JSON.parse(readFileSync(process.argv[2])));
  console.log(r);
}
