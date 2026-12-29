// Aba Sono: anotar com um toque. "Vou dormir" e "Acordei" guardam a hora, e um toque conta
// quantas vezes a pessoa acordou à noite.
(() => {
  // acordou 4 vezes ou mais: fonte em Sono.FONTES
  const VEZES: [number, string][] = [
    [0, 'Não'],
    [1, '1'],
    [2, '2 ou 3'],
    [4, '4+'],
  ];
  const agora = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };

  function pintar(
    aba: HTMLElement,
    { docs, hoje }: PedidoSono,
    gravar: (dia: string, campos: Partial<NoiteAnotada>) => void,
    trocar: (el: Element | null, html: string) => void,
  ) {
    const A = window.SonoAnalise;
    // depois do meio-dia (ou com a noite de hoje já fechada), é a noite de amanhã
    const proxima = () =>
      agora() < 720 && !docs['sono-' + hoje]?.levantou ? hoje : A.somaDia(hoje, 1);
    const noite = docs['sono-' + proxima()];
    const toque = aba.querySelector<HTMLElement>('#snToque');
    trocar(
      toque,
      `<div class="row"><button type="button" class="ghost" data-toque="deitar">Vou dormir` +
        `</button><button type="button" class="ghost" data-toque="acordar">Acordei</button></div>` +
        `<p class="small dim" style="margin-top:6px" aria-live="polite">` +
        (A.valida(noite?.deitou) && !A.valida(noite?.levantou)
          ? `Anotado: deitou às ${noite!.deitou}. Ao levantar, toque em Acordei.`
          : 'Um toque guarda a hora.') +
        `</p>`,
    );
    toque!.onclick = e => {
      const acao = e.target!.closest('[data-toque]')?.dataset.toque;
      if (!acao) return;
      const deitar = acao === 'deitar';
      const dia = deitar ? proxima() : hoje;
      const antes = docs['sono-' + dia] as NoiteAnotada | undefined;
      const hora = A.hhmm(agora());
      if (deitar) gravar(dia, { deitou: hora, levantou: undefined });
      else {
        const h = A.horas(antes?.deitou, hora);
        gravar(dia, { levantou: hora, ...(h ? { h } : {}) });
      }
      // desfaz só o que o toque mudou; o que foi respondido depois fica
      toast(`${deitar ? 'Boa noite' : 'Bom dia'}: ${hora} anotado.`, 'Desfazer', () =>
        gravar(dia, { deitou: antes?.deitou, levantou: antes?.levantou, h: antes?.h }),
      );
    };

    const vezes = docs['sono-' + hoje]?.acordou;
    const caixa = aba.querySelector<HTMLElement>('#snAcordou');
    trocar(
      caixa,
      `<p class="lab">Acordou à noite (mais de 5 min)? Quantas vezes</p><div class="row">` +
        VEZES.map(
          ([v, l]) =>
            `<button type="button" class="${vezes === v ? 'btn' : 'ghost'}" ` +
            `data-acordou="${v}" aria-pressed="${vezes === v}">${l}</button>`,
        ).join('') +
        `</div>`,
    );
    caixa!.onclick = e => {
      const v = e.target!.closest('[data-acordou]')?.dataset.acordou;
      if (v === undefined) return;
      gravar(hoje, { acordou: +v === vezes ? undefined : +v });
    };
  }

  globalThis.SonoToque = { pintar };
})();
