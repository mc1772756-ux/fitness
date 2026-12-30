// O que a memória do app guarda: docs.memoria. Só neste aparelho.
(() => {
  const ler = () => (docs.memoria || {}) as MemoriaApp;
  function gravar(campos: Partial<MemoriaApp>) {
    if (!ready()) return false;
    save('memoria', { ...ler(), ...campos, type: 'memoria' });
    return true;
  }
  /* grava e oferece voltar ao que era */
  function comDesfazer(msg: string, campos: Partial<MemoriaApp>) {
    const antes = docs.memoria ? { ...docs.memoria } : null;
    if (gravar(campos)) toast(msg, 'Desfazer', () => save('memoria', antes));
  }
  const daquiA = (dias: number) => somaD(today(), dias);
  const visto = (id: string) => gravar({ visto: { ...ler().visto, [id]: today() } });
  const adiar = (id: string, dias: number) =>
    comDesfazer('Combinado.', { nao: { ...ler().nao, [id]: daquiA(dias) } });
  const nunca = (id: string) =>
    comDesfazer('Não falo mais disso.', { nunca: [...(ler().nunca || []), id] });
  const recusado = (id: string) => !!ler().nunca?.includes(id) || (ler().nao?.[id] || '') > today();

  function mudarHora(h: string) {
    if (!ready()) return;
    const antes = prof!.hora;
    save('perfil', { ...prof!, hora: h });
    toast('Horário do treino: ' + h + '.', 'Desfazer', () =>
      save('perfil', { ...prof!, hora: antes }),
    );
  }

  /* abre uma aba e, se pedido, um elemento dela */
  function ir(aba: string, alvo?: string) {
    if (aba == 'exercicio') {
      sel = new Date().getDay();
      lugar = null;
    }
    if (location.hash != '#' + aba) location.hash = aba;
    else render();
    if (!alvo) return;
    setTimeout(() => {
      const el = document.getElementById(alvo);
      if (!el) return;
      Design.mostrar?.(el);
      if (el instanceof HTMLDetailsElement) el.open = true;
      el.scrollIntoView({ block: 'center' });
    }, 80);
  }
  window.Memoria = { ler, gravar, visto, adiar, nunca, recusado, mudarHora, ir };
})();
