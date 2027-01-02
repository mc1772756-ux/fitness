// Conversa com o motor.js, que roda a rede fora da tela.
(() => {
  const BASE = new URL('corpo-foto/', location.href).href;
  let motor: Worker | null = null,
    proximo = 0;

  function medir(pares: Float32Array[], dados: number[]) {
    motor ||= new Worker(BASE + 'motor.js');
    const id = ++proximo;
    const m = motor;
    return new Promise<SaidaCorpo[]>((ok, falha) => {
      const cair = (erro: unknown) => {
        m.terminate();
        motor = null;
        falha(erro);
      };
      m.onerror = cair;
      m.onmessage = e => {
        if (e.data.id !== id) return;
        if (e.data.erro) cair(e.data.erro);
        else ok(e.data.saidas);
      };
      m.postMessage({ id, pares, dados });
    });
  }
  const config = async () => {
    const r = await fetch(BASE + 'modelo-1/config.json');
    if (!r.ok) throw new Error('config ' + r.status);
    return (await r.json()) as CfgCorpo;
  };
  window.CorpoRede = { medir, config };
})();
