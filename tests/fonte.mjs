// O código principal do app fica em public/app/*.js. Os testes leem os arquivos na ordem em que
// o index.html os carrega, como o navegador faz.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = fileURLToPath(new URL('../gerado/', import.meta.url));

// o que lê e grava no aparelho e anota os erros: quase todo arquivo usa
export const nucleo = () =>
  ['erros', 'guardado'].map(f => readFileSync(join(PUBLIC, `nucleo/${f}.js`), 'utf8')).join('\n');

// os scripts da página cujo endereço começa com o prefixo, na ordem (um assunto em pedaços)
export const doIndex = prefixo =>
  [...readFileSync(join(PUBLIC, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)]
    .filter(m => m[1].startsWith(prefixo))
    .map(m => readFileSync(join(PUBLIC, m[1]), 'utf8'))
    .join('\n;\n');

export function codigoDoApp(index = join(PUBLIC, 'index.html')) {
  const html = readFileSync(index, 'utf8');
  return [
    ...html.matchAll(
      /<script src="(plano\/(?:duracao|energia|rotina|viagem)\.js|app\/[^"]+)"><\/script>/g,
    ),
  ]
    .map(m => readFileSync(join(dirname(index), m[1]), 'utf8'))
    .join('\n');
}
