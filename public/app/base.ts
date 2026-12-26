// o campo existe no index.html ou acabou de ser desenhado
const $ = (i: string) => document.getElementById(i) as HTMLElement,
  esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  lerp = (a: number, b: number, t: number) => a + (b - a) * t,
  clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/* Ação que perde dados pede um segundo toque no mesmo botão, em até 4 s */
const confirmar = (b: HTMLElement, texto: string, fazer: () => void) => {
  if (b!.dataset.confirma) return fazer();
  const antes = b!.textContent;
  b!.dataset.confirma = 1;
  b!.textContent = texto;
  setTimeout(() => {
    delete b!.dataset.confirma;
    b!.textContent = antes;
  }, 4000);
};
/* Dois toques rápidos num botão (ou um duplo clique) contam como um só */
const tocoUnico = (botao: HTMLElement, fazer: (e: MouseEvent) => void) => {
  let tipo = '',
    ultimo = 0;
  botao.addEventListener('pointerdown', e => (tipo = e.pointerType));
  botao.addEventListener('click', e => {
    const agora = Date.now();
    if (e.detail > 1 || (tipo == 'touch' && agora - ultimo < 350)) return;
    ultimo = agora;
    fazer(e);
  });
};
const still = matchMedia('(prefers-reduced-motion:reduce)');
const iso = (d: Date) =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date()),
  DN = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'],
  DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
