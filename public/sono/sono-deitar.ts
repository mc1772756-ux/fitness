// Aba Sono, topo: a hora de deitar, a noite curta de amanhã e o fim de semana fora do horário.
(() => {
  const campo = (id: string) =>
    `<div class="row" style="margin-top:10px;align-items:center">` +
    `<input type="time" id="${id}" aria-label="Hora de acordar" style="width:130px">` +
    `<button type="button" class="btn" data-curta="salvar">Salvar</button></div>`;

  // a hora de deitar de um dia que acaba em `dia` (o do próximo acordar)
  function conta(
    docs: Record<string, Registro>,
    hoje: string,
    dia: string,
    h: { acordar: string; min: number; max: number },
  ) {
    const A = window.SonoAnalise,
      P = window.SonoPlanos;
    const resposta = docs['acordar-' + dia]?.h as string | undefined;
    const acordar = A.valida(resposta!) ? resposta! : h.acordar;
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
    return { acordar, x };
  }

  // a mesma hora de deitar que a aba Sono mostra; `dt` é o dia que está acabando
  function cama(dt: string): string {
    const p = pf(),
      A = window.SonoAnalise,
      amanha = A.somaDia(dt, 1);
    const plano = A.planoDia(p.planoSono, dt);
    const acordar = plano && !plano.fim ? plano.acordar : p.hacorda || p.hcafe || '07:00';
    const [min, max] = window.Sono!.faixa(+p.idade);
    const { x } = conta(docs, dt, amanha, { acordar, min, max });
    return (docs['acordar-' + amanha]?.curta && pfDia(dt).hdorme) || x.hora;
  }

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
    const curta = !!docs['acordar-' + dia]?.curta;
    const { acordar, x } = conta(docs, hoje, dia, h);
    // noite curta: a mesma hora de deitar que o resto do app usa no dia
    const vespera = A.somaDia(dia, -1);
    const cama = curta ? pfDia(vespera).hdorme || x.hora : x.hora;
    const quando = dia === hoje ? 'hoje' : 'amanhã';

    const cochilo = A.minutos((docs['acordar-' + hoje]?.h as string) || h.acordar) + 420;
    // o cochilo termina de ser útil 6h antes de deitar
    const antes = (A.minutos(cama) - cochilo + 2880) % 1440;
    const limite = ((antes < 360 ? A.minutos(cama) - 360 : cochilo) + 1440) % 1440;
    // só aparece o jantar que o app mudou
    const jantar = curta && dia !== hoje ? pfDia(vespera).hjan : undefined;
    const linhas = curta
      ? [
          ...(jantar && jantar !== c.prof.hjan ? [`Jante até ${jantar}.`] : []),
          ...(dia !== hoje && agora < limite
            ? [`Se puder, cochile 20 minutos por volta das ${A.hhmm(limite)}.`]
            : []),
          `O treino de ${quando} fica mais leve.`,
        ]
      : [];
    /* o horário vai enorme no alto; o título fica só para o leitor de tela */
    const grande = aba.querySelector('#snGrande')!;
    if (grande.textContent != cama) grande.textContent = cama;
    trocar(
      aba.querySelector('#snIdeal'),
      `<h2 class="sr">Deite às ${cama}</h2>` +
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

  globalThis.SonoDeitar = { pintar, cama };
})();
