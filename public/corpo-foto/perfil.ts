// No Perfil: a entrada do "Medir pela foto" e a pergunta de treinar mais a panturrilha.
(() => {
  const caixa = document.createElement('section');
  caixa.className = 'b';
  caixa.id = 'corpoS';
  $('medS').before(caixa);

  function pintar() {
    const p = pf(),
      C = window.CorpoContas!,
      g = window.CorpoGuardar!.ler();
    caixa.hidden = C.esconder(p);
    if (caixa.hidden) return;
    const panturrilha =
      window.Musculos?.panturrilhaBaixa(p) &&
      !g.sim.includes('calf') &&
      !g.nao.includes('calf') &&
      C.podeOferecer(p, 'calf');
    const html =
      '<h2>Meu corpo</h2><p class="dim">Meça pela foto ou pela fita. As fotos não saem do celular ' +
      'e não são guardadas.</p><div class="row"><button type="button" class="btn" data-cfa="foto">' +
      'Medir pela foto</button><button type="button" class="link" data-cfa="fita">Usar a fita' +
      '</button>' +
      (g.data
        ? '<button type="button" class="link" data-cfa="resultado">Ver o que deu</button>'
        : '') +
      '</div>' +
      (panturrilha
        ? '<p>Sua panturrilha ficou abaixo da referência. Quer treinar mais?</p><div class="row">' +
          '<button type="button" class="btn" data-cfk="1">Treinar mais</button>' +
          '<button type="button" class="link" data-cfk="0">Não</button></div>'
        : '');
    if (caixa.dataset.sig === html) return;
    caixa.dataset.sig = html;
    caixa.innerHTML = html;
  }
  caixa.onclick = e => {
    const alvo = e.target as HTMLElement;
    const a = alvo.closest<HTMLElement>('[data-cfa]')?.dataset.cfa;
    if (a) window.CorpoFoto!.abrir(a as 'foto' | 'fita' | 'resultado');
    const k = alvo.closest<HTMLElement>('[data-cfk]')?.dataset.cfk;
    if (k) {
      window.CorpoGuardar!.escolher('calf', k === '1');
      pintar();
      dispatchEvent(new Event('corpo-mudou'));
    }
  };
  addEventListener('hashchange', pintar);
  addEventListener('corpo-mudou', () => {
    pintar();
  });
  Design.aoPintar(pintar);
})();
