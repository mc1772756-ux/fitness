// Aba Sono em quatro grupos: Meu sono, Meu horário, Sons e música, e Ajuda.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const secao = (id: string) => $(id)?.closest('section');
  const GRUPOS: [string, string, string[]][] = [
    [
      'gSono',
      'Meu sono',
      ['snMeu', 'snSemana', 'snFalta', 'snMes', 'snReg', 'snPadrao', 'snTreino'],
    ],
    ['gHora', 'Meu horário', ['snHora', 'snPlano', 'snTeste', 'snCoc']],
    ['gSom', 'Sons e música', ['snRuido', 'snSom']],
    ['gAjuda', 'Ajuda', ['snQuarto', 'snDicas']],
  ];
  Design.aoPintar(() => {
    if (!$('snHoje') || $('gSono')) return;
    let depois: Element = secao('snHoje')!;
    for (const [id, nome, ids] of GRUPOS) {
      const g = document.createElement('details');
      g.id = id;
      g.className = 'grupo';
      g.innerHTML = `<summary>${nome}</summary>`;
      g.append(...ids.map(i => secao(i)!));
      depois.after(g);
      depois = g;
    }
    const medico = $('snMedico').querySelector('summary b')!;
    medico.textContent = '⚕\uFE0E ' + medico.textContent;
  });
})();
