// Primeira tela da entrada (ideia 122): o perfil, com o boneco, e o sexo.
(() => {
  /* sem WebGL2: o desenho simples do app no lugar, com as mesmas perguntas */
  function simples(tela: HTMLCanvasElement, p: PerfilEntrada) {
    let svg = tela.nextElementSibling;
    if (!svg?.classList.contains('en-2d')) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'fig en-2d');
      svg.setAttribute('viewBox', '40 0 120 150');
      svg.setAttribute('aria-hidden', 'true');
      tela.after(svg);
    }
    tela.hidden = true;
    svg.innerHTML = draw(EX[p.figura] ? p.figura : 'marcha', 0, p.giro);
  }
  function boneco(tela: HTMLCanvasElement, p: PerfilEntrada, o: Omit<PedidoPalco, 'perfil'>) {
    return window.EntradaPalco.mostrar(tela, { ...o, perfil: p }).then(ok => {
      if (!ok && tela.isConnected) simples(tela, p);
      else {
        tela.hidden = false;
        if (tela.nextElementSibling?.classList.contains('en-2d')) tela.nextElementSibling.remove();
      }
    });
  }

  function montar(onde: HTMLElement, c: CtxEntrada) {
    const { LISTA, achar } = window.EntradaPerfis;
    const atual = () => achar(c.ver)!;
    onde.innerHTML =
      `<div class="en-topo"><h2>O que você quer primeiro?</h2>` +
      `<div class="en-sexo" role="group" aria-label="Sexo, define as calorias e o boneco">` +
      [
        ['m', 'Masculino'],
        ['f', 'Feminino'],
      ]
        .map(
          ([v, t]) =>
            `<label><input type="radio" name="sexo" value="${v}"` +
            `${c.d.sexo == v ? ' checked' : ''}><span>${t}</span></label>`,
        )
        .join('') +
      `</div></div>` +
      `<canvas class="en-palco" tabindex="0" role="img" ` +
      `aria-label="Boneco do perfil. Arraste ou use as setas para girar."></canvas>` +
      `<div class="en-fila">` +
      LISTA.map(
        p =>
          `<button type="button" data-perfil="${p.id}" aria-pressed="${p.id == c.ver}">` +
          `<canvas aria-hidden="true"></canvas>${p.curto}</button>`,
      ).join('') +
      `</div><h3 class="en-nome" aria-live="polite"></h3><p class="en-linha"></p>` +
      `<details><summary>O que muda no app</summary><dl></dl></details>`;
    const palco = onde.querySelector<HTMLCanvasElement>('.en-palco')!;
    /* o boneco balança devagar até a pessoa girar; sem movimento, fica parado */
    let giro = 62,
      solto = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    const desde = performance.now();
    const angulo = () => (solto ? 68 + 24 * Math.sin((performance.now() - desde) / 3000) : giro);
    const pegar = () => {
      giro = angulo();
      solto = false;
    };
    const sexo = () => (c.d.sexo == 'm' ? 'm' : 'f');

    function textos() {
      const p = atual();
      onde.style.setProperty('--en', p.cor);
      onde.style.setProperty('--en-on', p.on);
      onde.closest('dialog')!.style.setProperty('--en', p.cor);
      onde.closest('dialog')!.style.setProperty('--en-on', p.on);
      onde.querySelector('.en-nome')!.textContent = p.nome;
      onde.querySelector('.en-linha')!.textContent = p.linha;
      onde.querySelector('dl')!.innerHTML =
        `<div><dt>Treino</dt><dd>${p.treino}</dd></div>` +
        `<div><dt>Comida</dt><dd>${p.comida}</dd></div>`;
    }
    /* troca suave: some, carrega o outro boneco e volta */
    let troca = 0;
    function grande() {
      const n = ++troca;
      palco.style.opacity = '0';
      const o = { sexo: sexo(), giro: angulo, vivo: true, caixa: caixaDe(c.ver) };
      boneco(palco, atual(), o).then(() => {
        if (n == troca) palco.style.opacity = '';
      });
    }
    const caixaDe = (id: IdPerfil) => (id == 'forca' ? [42, -34, 116, 179] : undefined);
    function fila() {
      window.EntradaPalco.parar();
      grande();
      for (const b of onde.querySelectorAll<HTMLElement>('[data-perfil]')) {
        const p = achar(b.dataset.perfil!)!;
        boneco(b.querySelector('canvas')!, p, {
          sexo: sexo(),
          giro: () => 65,
          t: p.id == 'forca' ? 3200 : 0,
          caixa: [64, -4, 72, 62],
        });
      }
    }

    onde.onclick = e => {
      const b = (e.target as Element).closest<HTMLElement>('[data-perfil]');
      if (!b) return;
      c.ver = b.dataset.perfil as IdPerfil;
      onde
        .querySelectorAll('[data-perfil]')
        .forEach(o => o.setAttribute('aria-pressed', String(o == b)));
      textos();
      grande();
    };
    onde.onchange = (e: Event) => {
      const i = e.target as HTMLInputElement;
      if (i.name != 'sexo') return;
      c.d.sexo = i.value;
      fila();
    };
    let x0: number[] | null = null;
    palco.onpointerdown = e => {
      pegar();
      x0 = [e.clientX, giro];
      palco.setPointerCapture(e.pointerId);
    };
    palco.onpointermove = e => {
      if (x0) giro = x0[1]! + (e.clientX - x0[0]!) * 1.1;
    };
    palco.onpointerup = palco.onpointercancel = () => (x0 = null);
    palco.onkeydown = e => {
      const k = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
      if (!k) return;
      pegar();
      giro += k;
      e.preventDefault();
    };
    textos();
    fila();
  }

  window.EntradaEscolha = { montar, boneco };
})();
