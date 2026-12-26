// A tela é montada com innerHTML: o app busca o campo pelo id ou seletor e usa direto,
// sem dizer antes se é botão, caixa de texto ou janela. Aqui ficam os nomes aceitos.
interface EventTarget {
  closest(seletor: string): any;
  value: any;
  name: any;
  checked: any;
  dataset: any;
  matches: any;
  id: any;
  error: any;
  result: any;
}
interface Element {
  onclick: any;
  onchange: any;
  oninput: any;
  onsubmit: any;
  onkeydown: any;
  onpointerdown: any;
  style: any;
  hidden: any;
  disabled: any;
  open: any;
  files: any;
  returnValue: any;
  innerText: any;
  offsetTop: any;
  offsetWidth: any;
  offsetHeight: any;
  offsetParent: any;
  currentTime: any;
  src: any;
  href: any;
  download: any;
  accept: any;
  type: any;
  placeholder: any;
  elements: any;
  options: any;
  pause: any;
  play: any;
  focus(o?: FocusOptions): void;
  blur(): void;
  click(): void;
  showModal(): void;
  close(v?: string): void;
  select(): void;
  reset(): void;
  requestSubmit(): void;
  setCustomValidity(texto: string): void;
  reportValidity(): boolean;
  showPicker(): void;
}
interface Event {
  detail: any;
  key: any;
  data: any;
}
