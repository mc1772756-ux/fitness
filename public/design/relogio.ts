/* Relógio do app: substitui o relógio do celular em todo campo de horário.
   O campo continua sendo type="time" (valor, formulário e eventos iguais);
   só o toque abre esta janela, com botões grandes. */
(() => {
  const PADRAO = '08:00';
  const dois = (n: number) => String(n).padStart(2, '0');

  const caixa = document.createElement('dialog');
  caixa.id = 'relogio';
  caixa.innerHTML =
    `<p class="rel-nome" id="relNome"></p>` +
    `<div class="rel-visor">` +
    `<button type="button" data-ver="h" aria-label="Escolher hora"></button><b>:</b>` +
    `<button type="button" data-ver="m" aria-label="Escolher minutos"></button></div>` +
    `<div class="rel-grade" data-grade="h"></div>` +
    `<div class="rel-grade" data-grade="m"></div>` +
    `<div class="rel-fino"><button type="button" data-soma="-1">−1 min</button>` +
    `<button type="button" data-soma="1">+1 min</button></div>` +
    `<div class="rel-fim">` +
    `<button type="button" class="link" data-fim="limpar">Limpar</button>` +
    `<button type="button" class="ghost" data-fim="sair">Cancelar</button>` +
    `<button type="button" class="btn" data-fim="ok">Definir</button></div>`;
  caixa.setAttribute('aria-labelledby', 'relNome');
  document.body.append(caixa);

  const um = <T extends Element = HTMLElement>(s: string) => caixa.querySelector<T>(s)!;
  const opcoes = (parte: string, quantos: number, passo: number) =>
    Array.from({ length: quantos }, (_, i) => {
      const v = dois(i * passo);
      return `<button type="button" data-${parte}="${v}">${v}</button>`;
    }).join('');
  um('[data-grade="h"]').innerHTML = opcoes('h', 24, 1);
  um('[data-grade="m"]').innerHTML = opcoes('m', 12, 5);

  let campo: HTMLInputElement | null = null,
    h = '08',
    m = '00';

  function pintar(ver: 'h' | 'm') {
    for (const [parte, valor] of [
      ['h', h],
      ['m', m],
    ]) {
      const visor = um(`[data-ver="${parte}"]`);
      visor.textContent = valor!;
      visor.setAttribute('aria-label', `${parte === 'h' ? 'Hora' : 'Minutos'}: ${valor}`);
      visor.setAttribute('aria-pressed', String(parte === ver));
      um(`[data-grade="${parte}"]`).hidden = parte !== ver;
      for (const b of caixa.querySelectorAll<HTMLElement>(`[data-${parte}]`))
        b.setAttribute('aria-pressed', String(b.dataset[parte!] === valor));
    }
    um('.rel-fino').hidden = ver !== 'm';
  }

  const nomeDe = (el: HTMLInputElement) =>
    el.getAttribute('aria-label') || el.labels?.[0]?.textContent?.trim() || 'Horário';

  function abrir(el: HTMLInputElement) {
    campo = el;
    [h, m] = (el.value || PADRAO).split(':') as [string, string];
    um('#relNome').textContent = nomeDe(el);
    um('[data-fim="limpar"]').hidden = el.required;
    pintar('h');
    if (!caixa.open) caixa.showModal();
  }

  /* o campo volta ao normal na hora: o aviso de "fechou" do navegador chega depois */
  function fechar() {
    if (campo) campo.readOnly = false;
    caixa.close();
  }

  function gravar(valor: string) {
    const el = campo;
    fechar();
    if (!el || el.value === valor) return;
    el.value = valor;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  caixa.onclick = (e: MouseEvent) => {
    /* toque fora da janela fecha; na margem de dentro, não */
    if (e.target === caixa) {
      const r = caixa.getBoundingClientRect();
      const dentro =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!dentro) fechar();
      return;
    }
    const b = e.target!.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.ver) return pintar(d.ver as 'h' | 'm');
    if (d.h) {
      h = d.h;
      return pintar('m');
    }
    if (d.m) m = d.m;
    if (d.soma) m = dois((+m + +d.soma + 60) % 60);
    if (d.m || d.soma) return pintar('m');
    if (d.fim === 'ok') return gravar(`${h}:${m}`);
    if (d.fim === 'limpar') return gravar('');
    fechar();
  };
  caixa.onclose = () => {
    if (campo) campo.readOnly = false;
    campo = null;
  };

  const horario = (alvo: EventTarget | null) =>
    alvo instanceof HTMLInputElement && alvo.type === 'time' && !alvo.disabled ? alvo : null;

  let tocado: HTMLInputElement | null = null;

  /* só leitura enquanto o dedo está no campo: é o que segura o relógio do celular */
  document.addEventListener(
    'pointerdown',
    e => {
      const el = horario(e.target);
      if (!el) return;
      el.readOnly = true;
      tocado = el;
    },
    true,
  );
  /* o dedo arrastou para rolar a tela: o campo volta ao normal */
  document.addEventListener(
    'pointercancel',
    e => {
      const el = horario(e.target);
      if (el) el.readOnly = false;
    },
    true,
  );
  /* o dedo saiu do campo sem clicar: devolve o campo depois que o clique teria chegado */
  document.addEventListener(
    'pointerup',
    () => {
      const el = tocado;
      tocado = null;
      if (el)
        setTimeout(() => {
          if (el !== campo) el.readOnly = false;
        }, 50);
    },
    true,
  );
  document.addEventListener(
    'click',
    e => {
      const el = horario(e.target);
      if (!el) return;
      e.preventDefault();
      el.readOnly = true;
      el.blur();
      abrir(el);
    },
    true,
  );
  document.addEventListener(
    'keydown',
    e => {
      const el = horario(e.target);
      if (!el || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      abrir(el);
    },
    true,
  );
})();
