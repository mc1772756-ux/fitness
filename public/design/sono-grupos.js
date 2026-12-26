// Aba Sono em quatro grupos: Meu sono, Meu horário, Sons e música, e Ajuda.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const secao = id => $(id)?.closest('section');
  const GRUPOS = [
    ['gSono', 'Meu sono', ['snSemana', 'snReg', 'snPadrao', 'snTreino']],
    ['gHora', 'Meu horário', ['snHora', 'snPlano', 'snCoc']],
    ['gSom', 'Sons e música', ['snRuido', 'snSom']],
    ['gAjuda', 'Ajuda', ['snDicas']],
  ];
  Design.aoPintar(() => {
    if (!$('snHoje') || $('gSono')) return;
    let depois = secao('snHoje');
    for (const [id, nome, ids] of GRUPOS) {
      const g = document.createElement('details');
      g.id = id;
      g.className = 'grupo';
      g.innerHTML = `<summary>${nome}</summary>`;
      g.append(...ids.map(secao));
      depois.after(g);
      depois = g;
    }
    const medico = $('snMedico').querySelector('summary b');
    medico.textContent = '⚕\uFE0E ' + medico.textContent;
  });
})();
