// Treino em tela cheia, cor e capa por playlist, respiração no descanso, vibração e deslize.
(() => {
  const dlg = $('dlg'),
    play = $('play');
  const LISTAS: Record<string, string[]> = {
    ignicao: [
      'Ignição',
      '#ff6a00',
      '#0d0f14',
      '<path d="M50 8c4 22 30 30 24 56a26 26 0 0 1-50 0c-2-12 6-18 10-24 2 ' +
        '8 6 10 8 10-4-14 0-30 8-42Z"/>',
    ],
    raiz: [
      'Raiz',
      '#1f8a4c',
      '#ffffff',
      '<path d="M46 8h8v34l26 46h-10L54 58v34h-8V58L30 88H20l26-46Z"/>',
    ],
    mare: [
      'Contra a Maré',
      '#5b2bd1',
      '#ffffff',
      '<path d="M6 34q11-16 22 0t22 0 22 0 22 0v14q-11 16-22 0t-22 0-22 ' +
        '0-22 0ZM6 64q11-16 22 0t22 0 22 0 22 0v14q-11 16-22 0t-22 0-22 0-22 ' +
        '0Z"/>',
    ],
    ultima: [
      'Última Série',
      '#d8123c',
      '#ffffff',
      '<path d="M12 82 38 18h14L26 82ZM40 82 66 18h14L54 82ZM68 82 80 52h14L82 82Z"/>',
    ],
    folego: [
      'Fôlego',
      '#ffc21a',
      '#0d0f14',
      '<path d="M8 36h52a14 14 0 1 0-14-14h-9a23 23 0 1 1 23 23H8ZM8 ' +
        '55h68a19 19 0 1 1-19 19h9a10 10 0 1 0 10-10H8Z"/>',
    ],
    calmaria: [
      'Calmaria',
      '#1c6fd6',
      '#ffffff',
      '<path d="M50 14a36 36 0 1 1 0 72 36 36 0 0 1 0-72Zm0 10a26 26 0 1 0 ' +
        '0 52 26 26 0 0 0 0-52Zm0 14a12 12 0 1 1 0 24 12 12 0 0 1 0-24Z"/>',
    ],
  };
  const capa = (k: string) =>
    `<svg class="capa" viewBox="0 0 100 100" aria-hidden="true" ` +
    `style="background:${LISTAS[k][1]};fill:${LISTAS[k][2]}">` +
    `${LISTAS[k][3]}</svg>`;
  // As seis capas aparecem na seção de música
  const vitrine = document.createElement('ul');
  vitrine.className = 'capas';
  vitrine.innerHTML = Object.keys(LISTAS)
    .map(k => `<li>${capa(k)}<span>${LISTAS[k][0]}</span></li>`)
    .join('');
  $('musS')?.querySelector('h2')!.after(vitrine);

  const listaAtual = (texto: string) => {
    const nome = play.querySelector('#faixa b')?.textContent;
    const achada = Object.keys(LISTAS).find(k => LISTAS[k][0] == nome);
    if (achada) return achada;
    if (/^Aqueça/.test(texto)) return 'ignicao';
    if (/^Feche/.test(texto)) return 'calmaria';
    return planOf(today()).v == 'B' ? 'mare' : 'raiz';
  };
  let respiro = 0;
  const parar = () => {
    clearInterval(respiro);
    respiro = 0;
  };
  function vestir() {
    const titulo = play.querySelector('.in h2'),
      texto = play.querySelector('.in p')?.textContent || '';
    const guiado = !!(titulo && play.querySelector('#pf'));
    dlg.classList.toggle('cheio', guiado);
    if (!guiado) {
      parar();
      dlg.style.removeProperty('--field');
      dlg.style.removeProperty('--fon');
      return;
    }
    if (play.querySelector('.capa')) return; // este passo já está vestido
    const k = listaAtual(texto),
      descanso = titulo.textContent == 'Descanse';
    dlg.style.setProperty('--field', LISTAS[k][1]);
    dlg.style.setProperty('--fon', LISTAS[k][2]);
    dlg.classList.toggle('descanso', descanso);
    dlg.classList.toggle('pulsa', !descanso && k != 'calmaria');
    dlg.style.setProperty('--batida', `${((4 * 60) / 160).toFixed(2)}s`); // um pulso a cada compasso
    titulo.insertAdjacentHTML(
      'beforebegin',
      `<div class="lista">${capa(k)}<span>${LISTAS[k][0]}</span></div>`,
    );
    const reps = texto.match(/: (.+?) repetições/);
    if (reps && !play.querySelector('#clk')) {
      play
        .querySelector('.in p')!
        .insertAdjacentHTML(
          'afterend',
          `<div class="clock reps" aria-hidden="true">${reps[1]}<small>repetições</small></div>`,
        );
    }
    parar();
    if (descanso) respirar();
  }
  // Círculo que cresce (4 s, puxar o ar) e encolhe (6 s, soltar)
  function respirar() {
    const c = document.createElement('div');
    c.className = 'respira';
    c.innerHTML = '<i></i><b>Puxe o ar</b>';
    play.querySelector('#pf')!.after(c);
    let t = 0;
    const pintar = () => {
      const dentro = t % 10 < 4;
      c.classList.toggle('cheio-ar', dentro);
      c.querySelector('b')!.textContent = dentro ? 'Puxe o ar' : 'Solte devagar';
    };
    /* o primeiro quadro só dá a partida: sem contar como segundo, o ar entra por 4 s */
    requestAnimationFrame(pintar);
    respiro = setInterval(() => {
      t += 1;
      pintar();
    }, 1000);
  }
  new MutationObserver(vestir).observe(play, { childList: true });
  dlg.addEventListener('close', () => {
    if (!dlg.open) {
      parar();
      dlg.classList.remove('cheio');
    }
  });

  // Vibra ao concluir a série (o fim do cronômetro já vibra). No iPhone o navegador não vibra.
  play.addEventListener(
    'click',
    e => {
      if (e.target!.id == 'nx') window.Vibrar?.(80);
    },
    true,
  );
  // Deslizar no treino: para a esquerda avança um passo, para a direita volta
  let ini: number[] | null = null;
  play.addEventListener(
    'touchstart',
    e => {
      const t = e.touches[0];
      ini = e.target!.closest('svg,input,select,button') ? null : [t.clientX, t.clientY];
    },
    { passive: true },
  );
  play.addEventListener(
    'touchend',
    e => {
      if (!ini) return;
      const t = e.changedTouches[0],
        dx = t.clientX - ini[0],
        dy = t.clientY - ini[1];
      ini = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(dy)) return;
      play.querySelector(dx < 0 ? '#nx' : '#bk')?.click();
    },
    { passive: true },
  );
})();
