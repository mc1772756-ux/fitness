// Aba Sono, topo: a hora de deitar, a noite curta de amanhã e o fim de semana fora do horário.
(() => {
  const campo = (id: string) =>
    `<div class="row" style="margin-top:10px;align-items:center">` +
    `<input type="time" id="${id}" aria-label="Hora de acordar" style="width:130px">` +
    `<button type="button" class="btn" data-curta="salvar">Salvar</button></div>`;

  // Para quem pode ter a glicose baixa ou não quer ver números, o app não mexe no jantar.
  const mexeNoJantar = (p: Perfil) => p.nums !== 'nao' && !care(p).hipo;

  function pintar(
    aba: HTMLElement,
    c: PedidoSono,
    h: { p: Partial<Perfil>; deitar: string; acordar: string; min: number; max: number },
    trocar: (el: Element | null, html: string) => void,
  ) {
    const A = window.SonoAnalise,
      P = window.SonoPlanos;
    const { docs, hoje } = c,
      d = new Date(),
      agora = d.getHours() * 60 + d.getMinutes();
    const dia = P.alvo(agora, hoje, h.acordar);
    const resposta = docs['acordar-' + dia];
    const curta = !!resposta?.curta;
    const acordar = (resposta?.h as string) || h.acordar;
    const falta = A.falta(docs, hoje, h.min);
    const x = P.deitar({
      acordar,
      min: h.min,
      max: h.max,
      cedo: falta.cedo,
      horasFalta: falta.horas,
      treino: planOf(dia).k !== 'descanso',
      ideal: P.meuSono(docs, hoje).melhor?.h,
    });
    // noite curta: a mesma hora de deitar que o resto do app usa no dia
    const vespera = A.somaDia(dia, -1);
    const cama = curta ? pfDia(vespera).hdorme || x.hora : x.hora;
    const quando = dia === hoje ? 'hoje' : 'amanhã';

    const cochilo = A.minutos((docs['acordar-' + hoje]?.h as string) || h.acordar) + 420;
    const limite = Math.min(
      cochilo,
      A.minutos(cama) + (cochilo > A.minutos(cama) ? 1440 : 0) - 360,
    );
    const linhas = curta
      ? [
          ...(dia !== hoje && mexeNoJantar(c.prof)
            ? [`Jante até ${A.hhmm(A.minutos(cama) - 150)}.`]
            : []),
          ...(dia !== hoje && agora < limite
            ? [`Se puder, cochile 20 minutos por volta das ${A.hhmm(limite)}.`]
            : []),
          `O treino de ${quando} fica mais leve.`,
        ]
      : [];
    trocar(
      aba.querySelector('#snIdeal'),
      `<h2>Deite às ${cama}</h2>` +
        (curta
          ? `<div class="note" style="margin-top:10px"><h3>Noite curta: acordar às ${acordar}` +
            `</h3>${linhas.map(l => `<p>${l}</p>`).join('')}` +
            `<button type="button" class="link" data-curta="desfazer">Desfazer</button></div>`
          : `<details class="note" style="margin-top:10px"><summary>Por quê</summary>` +
            x.motivos.map(l => `<p>${l}</p>`).join('') +
            `</details>` +
            `<details class="note" style="margin-top:10px"><summary>Vou acordar mais cedo ` +
            `${quando}</summary>${campo('snCurta')}</details>`) +
        fimDeSemana(docs, hoje, h),
    );
    aba.querySelector<HTMLElement>('#snIdeal')!.onclick = e => {
      const acao = e.target!.closest('[data-curta]')?.dataset.curta;
      if (!acao || !c.ready()) return;
      if (acao === 'desfazer') return c.save('acordar-' + dia, null);
      const v = aba.querySelector<HTMLInputElement>('#snCurta')!.value;
      if (!A.valida(v)) return toast('Escolha um horário.');
      const dif = (((A.minutos(v) - A.minutos(h.acordar) + 720) % 1440) + 1440) % 1440;
      const cedo = dif - 720 <= -60;
      c.save('acordar-' + dia, {
        type: 'acordar',
        date: dia,
        h: v,
        ...(cedo ? { curta: 1 } : {}),
        at: Date.now(),
      });
      toast(
        cedo ? 'Ajustei o dia para a noite curta.' : 'É quase o de sempre: só o horário mudou.',
      );
    };
  }

  // 100: sexta a domingo, quando o último fim de semana saiu uma hora ou mais do horário
  function fimDeSemana(
    docs: Record<string, Registro>,
    hoje: string,
    h: { acordar: string; deitar: string },
  ) {
    const P = window.SonoPlanos,
      A = window.SonoAnalise;
    const dow = P.diaDaSemana(hoje);
    if (![5, 6, 0].includes(dow)) return '';
    const f = P.fimDeSemana(docs, hoje, h.acordar);
    if (f.atraso < 60) return '';
    const ate = A.hhmm(A.minutos(f.usual) + 60);
    const dica =
      dow === 0
        ? `Hoje deite às ${h.deitar} e amanhã levante às ${f.usual}.`
        : dow === 6
          ? `Amanhã levante até ${ate}, e na segunda às ${f.usual}.`
          : `Neste, tente levantar até ${ate}.`;
    return (
      `<div class="note" style="margin-top:10px"><h3>Fim de semana</h3>` +
      `<p>Você chegou a levantar ${P.texto(f.atraso)} depois do costume. ${dica}</p></div>`
    );
  }

  globalThis.SonoDeitar = { pintar };
})();
