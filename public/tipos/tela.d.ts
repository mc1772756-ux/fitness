// A tela é montada com innerHTML: o app busca o campo pelo id ou seletor e usa direto,
// sem dizer antes se é botão, caixa de texto ou janela. Aqui ficam os nomes aceitos.
interface EventTarget {
  closest(seletor: string): any;
  value: any;
  name: string;
  checked: boolean;
  files: FileList | null;
  dataset: any;
  matches: (seletor: string) => boolean;
  id: string;
  error: DOMException | null;
  result: any;
}
interface Element {
  onclick: ((e: MouseEvent) => any) | null;
  onchange: any;
  oninput: ((e: Event) => any) | null;
  onsubmit: ((e: SubmitEvent) => any) | null;
  onkeydown: ((e: KeyboardEvent) => any) | null;
  onpointerdown: ((e: PointerEvent) => any) | null;
  style: any;
  hidden: boolean;
  tabIndex: number;
  /** o navegador guarda como texto */
  setAttribute(nome: string, valor: string | number | boolean): void;
  disabled: boolean;
  open: boolean;
  files: FileList | null;
  returnValue: string;
  innerText: string;
  offsetTop: number;
  offsetWidth: number;
  offsetHeight: number;
  offsetParent: Element | null;
  currentTime: number;
  src: string;
  href: string;
  download: string;
  accept: string;
  type: string;
  placeholder: string;
  elements: HTMLFormControlsCollection;
  options: HTMLOptionsCollection;
  pause: () => void;
  play: () => Promise<void>;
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
  key: string;
  data: string;
}
