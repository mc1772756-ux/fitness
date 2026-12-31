// Aba Sono: o sono que faltou na semana e o gráfico do mês.
(() => {
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const curta = (dia: string) => dia.slice(8) + '/' + dia.slice(5, 7);
  const vazio = (t: string) => `<p class="dim" style="margin-top:6px">${t}</p>`;

  function semana(docs: Record<string, Registro>, hoje: string, minimo: number, deitar: string) {
    const A = window.SonoAnalise;
    const f = A.falta(docs, hoje, minimo);
    if (f.noites < 3) return vazio('Anote as horas de 3 noites para ver quanto faltou.');
    if (!f.horas) return vazio('Nada em falta nas noites anotadas. Continue assim.');
    const ate = DIAS[new Date(A.somaDia(hoje, f.dias - 1) + 'T12:00Z').getUTCDay()];
    const cedo = f.cedo === 60 ? '1 hora' : '30 minutos';
    const quando = f.dias >= 7 ? 'nos próximos 7 dias' : f.dias > 1 ? `até ${ate}` : 'hoje';
    return (
      `<p style="margin-top:6px">${f.horas === 1 ? 'Falta 1 hora' : `Faltam ${f.horas} horas`} ` +
      `nas ${f.noites} noites anotadas. <b>Deite ${cedo} mais cedo ${quando}</b>, ` +
      `por volta das ${A.hhmm(A.minutos(deitar) - f.cedo)}.</p>`
    );
  }

  function grafico(
    docs: Record<string, Registro>,
    hoje: string,
    ruim: (r?: NoiteAnotada) => boolean,
  ) {
    const mes = window.SonoAnalise.mes(docs, hoje);
    const anotadas = mes.filter(x => x.r?.como || x.r?.h);
    if (!anotadas.length) return vazio('Nada anotado ainda.');
    const ruins = anotadas.filter(x => ruim(x.r)).length;
    const texto =
      `${anotadas.length} ${anotadas.length > 1 ? 'noites anotadas' : 'noite anotada'}, ` +
      `${ruins} ${ruins === 1 ? 'ruim' : 'ruins'}`;
    const barras = mes
      .map(({ r }) => {
        if (!r?.como && !r?.h) return '<i></i>';
        // sem as horas, a noite aparece só como um toco
        const alto = r.h! >= 4 && r.h! <= 9 ? r.h! * 10 : 8;
        return `<i class="${ruim(r) ? 'ruim' : 'boa'}" style="height:${alto}%"></i>`;
      })
      .join('');
    return (
      `<div class="sn-mes" role="img" aria-label="Horas por noite: ${texto}">${barras}</div>` +
      `<div class="sn-eixo small dim"><span>${curta(mes[0].dia)}</span>` +
      `<span>${curta(hoje)}</span></div>` +
      `<p class="small dim" style="margin-top:6px">${texto}. Altura: horas dormidas. ` +
      `<b class="sn-ruim">Destaque: noite ruim.</b></p>`
    );
  }

  /* os últimos 7 dias, com a média das noites que têm horas */
  function sete(docs: Record<string, Registro>, hoje: string, ruim: (r?: NoiteAnotada) => boolean) {
    const dias = window.SonoAnalise.mes(docs, hoje).slice(-7);
    const com = dias.filter(x => x.r?.h);
    const media = com.length ? com.reduce((s, x) => s + x.r!.h!, 0) / com.length : 0;
    const h = Math.floor(media),
      m = Math.round((media - h) * 60);
    const barras = dias
      .map(({ r }) => {
        const alto = r?.h ? Math.min(100, r.h * 11) : r?.como ? 12 : 4;
        return `<i class="${ruim(r) ? 'ruim' : 'boa'}" style="height:${alto}%"></i>`;
      })
      .join('');
    const letras = dias
      .map(({ dia }) => `<span>${'DSTQQSS'[new Date(dia + 'T12:00Z').getUTCDay()]}</span>`)
      .join('');
    return (
      `<div class="sn-titulo"><h2>Semana</h2>` +
      `<b>${media ? `média ${h}h${String(m).padStart(2, '0')}` : ''}</b></div>` +
      `<div class="sn-sete" aria-hidden="true">${barras}</div>` +
      `<div class="sn-letras" aria-hidden="true">${letras}</div>`
    );
  }

  function pintar(
    aba: HTMLElement,
    { docs, hoje }: PedidoSono,
    { minimo, deitar }: { minimo: number; deitar: string },
    trocar: (el: Element | null, html: string) => void,
  ) {
    trocar(aba.querySelector('#snSete'), sete(docs, hoje, window.Sono!.ruim));
    trocar(
      aba.querySelector('#snFalta'),
      `<h2>Sono em falta na semana</h2>` + semana(docs, hoje, minimo, deitar),
    );
    trocar(
      aba.querySelector('#snMes'),
      `<h2>Últimos 30 dias</h2>` + grafico(docs, hoje, window.Sono!.ruim),
    );
  }

  globalThis.SonoGraficos = { pintar };
})();
