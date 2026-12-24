// Amostra curta do simulador: nenhuma quebra de tela nem violação das regras que o app promete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('pessoas fictícias não encontram quebras nem violações', () => {
  const script = fileURLToPath(new URL('./simulador/simular.mjs', import.meta.url));
  assert.doesNotThrow(() =>
    execFileSync(process.execPath, [script, '--pessoas=60', '--dias=60', '--estrito=1'], {
      stdio: 'pipe',
    }),
  );
});
