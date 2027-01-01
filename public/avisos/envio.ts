// Liga as notificações. Os textos ficam no aparelho, num cache que o sw.js lê.
// O servidor recebe só o endereço de aviso do aparelho e os horários.
(() => {
  const CHAVE = 'passo-prato-avisos';
  const ENVIADO = 'passo-prato-avisos-enviado';
  const CACHE = 'passo-prato-avisos';
  const ARQUIVO = 'avisos.json';

  const tipos = [
    ['treino', 'Treino'],
    ['refeicao', 'Refeições'],
    ['agua', 'Água'],
    ['deitar', 'Hora de dormir'],
  ] as const;

  const ligado = (tipo: keyof EscolhaAvisos) =>
    !!AvisosDados.escolha()[tipo] &&
    'Notification' in window &&
    Notification.permission == 'granted';
  const algum = () => tipos.some(([k]) => ligado(k));
  const suporta = () =>
    'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  const bytes = (s: string) =>
    Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

  async function inscricao(criar: boolean) {
    const reg = await navigator.serviceWorker.ready;
    const atual = await reg.pushManager.getSubscription();
    if (atual || !criar) return atual;
    const r = await fetch('api/avisos/chave');
    if (!r.ok) throw new Error('chave ' + r.status);
    const { chave } = await r.json();
    return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(chave) });
  }

  async function enviar(endpoint: string, horas: number[]) {
    const assinatura = JSON.stringify([endpoint, horas]);
    if (Guardado.ler(ENVIADO) === assinatura) return;
    const r = await fetch('api/avisos', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ endpoint, horas }),
    });
    if (!r.ok) throw new Error('avisos ' + r.status);
    Guardado.gravar(ENVIADO, assinatura);
  }

  /* uma vez por vez: duas mudanças seguidas não podem chegar trocadas ao servidor */
  let fila: Promise<void> = Promise.resolve();
  async function agora() {
    if (!suporta() || !loaded) return;
    const sub = await inscricao(algum());
    if (!sub) return;
    const lista = algum() ? AvisosPlano.montar(AvisosDados.contexto()) : [];
    const c = await caches.open(CACHE);
    await c.put(ARQUIVO, new Response(JSON.stringify(lista)));
    await enviar(
      sub.endpoint,
      lista.map(a => a.quando),
    );
    if (!algum()) {
      await sub.unsubscribe();
      Guardado.apagar(ENVIADO);
    }
  }
  const sincronizar = () =>
    (fila = fila.then(agora).catch(e => Erros.anotar('avisos.envio.sincronizar', e)));

  let espera = 0;
  /* sem nada ligado, nem mexe: quem não usa avisos não paga nada */
  function depois() {
    if (!algum()) return;
    clearTimeout(espera);
    espera = window.setTimeout(sincronizar, 2000);
  }

  async function apagar() {
    Guardado.apagar(CHAVE);
    await sincronizar();
    Guardado.apagar(ENVIADO);
    if ('caches' in window) await caches.delete(CACHE);
  }

  window.Notificacoes = { ligado, depois, sincronizar, apagar, suporta, tipos };

  addEventListener('online', depois);
  document.addEventListener('visibilitychange', depois);
  setTimeout(depois, 3000);
})();
