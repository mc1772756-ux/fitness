/* ---------- Treino em dupla: os dois revezam as séries no mesmo celular ---------- */
const Dupla = {
  nome: '',
  /* vale só para o próximo play() */
  pegar() {
    const n = Dupla.nome;
    Dupla.nome = '';
    return n;
  },
  salvo() {
    return Guardado.ler('passo-prato-dupla') || '';
  },
  botoes: () =>
    '<button class="ghost" id="dupla" aria-expanded="false">Treinar em dupla</button>' +
    '<div id="duplaOp" hidden><label>Nome de quem treina junto' +
    '<input id="duplaNome" maxlength="20" autocomplete="off"></label>' +
    '<p class="small dim" style="margin:8px 0">O treino segue o seu perfil e só as suas séries são anotadas. ' +
    'A outra pessoa respeita os próprios limites e para se sentir dor.</p>' +
    '<button class="ghost" id="duplaIr">Começar em dupla</button></div>',
  ligar(comecar: (armar: () => void) => void) {
    if (!$('dupla')) return;
    $('dupla').onclick = () => {
      const op = $('duplaOp');
      op.hidden = !op.hidden;
      $('dupla').setAttribute('aria-expanded', !op.hidden);
      $('duplaNome').value ||= Dupla.salvo();
    };
    $('duplaIr').onclick = () => {
      const nome = $('duplaNome').value.trim() || 'Parceiro';
      Guardado.gravar('passo-prato-dupla', nome);
      comecar(() => (Dupla.nome = nome));
    };
  },
  /* passos de uma série: você, troca, a outra pessoa e o descanso já descontado */
  serie(id: string, s: number, sec: number, descanso: number): Passo[] {
    return [
      { id, s, sec },
      { rest: 1, troca: 1, sec: 10 },
      { id, s, sec, par: 1 },
      /* desconta a troca (10 s) e a série da outra pessoa; série curta desconta menos */
      { rest: 1, sec: Math.max(15, descanso - 10 - Math.min(sec || 30, 30)) },
    ];
  },
};
window.Dupla = Dupla;
