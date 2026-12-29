/* Receber um treino: mostrar o que veio e escolher os dias e por quanto tempo. */
const CHEGOU = 'passo-prato-treino-chegou';
const PRAZOS: [number, string][] = [
  [2, '2 semanas'],
  [4, '4 semanas'],
  [8, '8 semanas'],
  [12, '12 semanas'],
  [0, 'Sem data para acabar'],
];

function esquecerChegada() {
  Guardado.gravar(CHEGOU, '');
}

function receberTreino(lido: TreinoLido, voltar: () => void, doCatalogo = false) {
  const titulo = lido.nome ? esc(lido.nome) : 'Treino recebido';
  const p = pf();
  if (p.pend) {
    telaTreino(
      titulo,
      listaTreino(lido.itens) +
        '<p>Para usar, responda antes as perguntas de saúde no Perfil.</p>' +
        '<button class="btn" id="ctPerfil">Ir para o Perfil</button>' +
        (doCatalogo
          ? ''
          : '<p class="small">O treino fica esperando aqui. Já usa o app instalado? Copie o ' +
            'link e cole lá, em Compartilhar treino.</p>' +
            '<button class="ghost" id="ctCopiar">Copiar o link</button>' +
            '<p id="ctAviso" role="status" class="small"></p>'),
      voltar,
    );
    $('ctPerfil').onclick = () => {
      $('dlg').close();
      location.hash = 'perfil';
    };
    if (!doCatalogo)
      $('ctCopiar').onclick = () => {
        const link = CodigoTreino.link(CodigoTreino.escrever(lido.nome, lido.itens));
        navigator.clipboard.writeText(link).then(
          () => ($('ctAviso').textContent = 'Link copiado.'),
          () => ($('ctAviso').textContent = link),
        );
      };
    return;
  }
  const algum = lido.itens.some(x => Recebidos.cabe(x.id));
  const nota = (x: ItemManual) =>
    Recebidos.cabe(x.id) ? '' : '<br><span class="tip">Fica de fora para você</span>';
  telaTreino(
    titulo,
    listaTreino(lido.itens, nota) +
      (lido.ignorados
        ? '<p class="small">Parte do treino não foi reconhecida e ficou de fora.</p>'
        : '') +
      (p.care.block ? '<p class="tip">Peça a liberação do seu médico antes de treinar.</p>' : '') +
      (algum
        ? '<fieldset id="ctDias"><legend>Em que dias?</legend><div class="chips">' +
          [1, 2, 3, 4, 5, 6, 0]
            .map(d => `<label><input type="checkbox" value="${d}"><span>${DS[d]}</span></label>`)
            .join('') +
          '</div></fieldset>' +
          '<label style="display:flex;gap:12px;align-items:center">' +
          '<input type="checkbox" id="ctRepete" checked style="width:24px;height:24px">' +
          'Repetir toda semana</label>' +
          '<label id="ctPrazoL">Por quanto tempo<select id="ctPrazo">' +
          PRAZOS.map(([n, t]) => `<option value="${n}">${t}</option>`).join('') +
          '</select></label>' +
          '<p class="small">Nos dias marcados, ele entra no lugar do treino do app.</p>' +
          '<p id="ctAviso" role="alert" style="font-weight:600"></p>' +
          '<button class="btn" id="ctPor">Colocar na minha semana</button>'
        : '<p>Nenhum exercício deste treino combina com o que você informou.</p>') +
      (doCatalogo ? '' : '<button class="link" id="ctNao">Não quero</button>'),
    voltar,
  );
  if (!doCatalogo)
    $('ctNao').onclick = () => {
      esquecerChegada();
      voltar();
    };
  if (!algum) return;
  ($('ctPrazo') as unknown as HTMLSelectElement).value = '4';
  $('ctRepete').onchange = () => ($('ctPrazoL').hidden = !$('ctRepete').checked);
  $('ctPor').onclick = () => {
    if (!ready()) return;
    const dias = [...$('ctDias').querySelectorAll('input:checked')].map(x => +x.value);
    if (!dias.length) {
      $('ctAviso').textContent = 'Marque pelo menos um dia.';
      return;
    }
    const semanas = $('ctRepete').checked ? +$('ctPrazo').value : 1;
    const novo = Recebidos.guardar(lido, dias, semanas);
    if (!Recebidos.achar(novo.id)) return;
    if (!doCatalogo) esquecerChegada();
    $('dlg').close();
    toast('Treino colocado na semana.', 'Desfazer', () => Recebidos.tirar(novo.id));
  };
}
