// Uma vez por mês, um aviso discreto pergunta se peso, remédios ou rotina mudaram.
(() => {
  const CHAVE = 'passo-prato-conferido';
  const caixa = $('emDia');
  if (!caixa) return;
  const anotar = () => {
    Guardado.gravar(CHAVE, today());
    caixa.hidden = true;
  };
  Design.aoPintar(() => {
    if (pf().pend) return void (caixa.hidden = true);
    const ultimo = Guardado.ler(CHAVE) || '';
    // a contagem começa na primeira vez que o perfil aparece preenchido
    if (!Date.parse(ultimo)) return anotar();
    caixa.hidden = (Date.parse(today()) - Date.parse(ultimo)) / 864e5 < 30;
    if (caixa.hidden || caixa.childElementCount) return;
    caixa.innerHTML =
      '<p><b>Faz um mês.</b> Seu peso, remédios ou rotina mudaram?</p>' +
      '<div class="row"><button class="btn" type="button" id="emDiaAbrir">Atualizar perfil' +
      '</button><button class="link" type="button" id="emDiaIgual">Continua igual</button></div>';
    $('emDiaAbrir').onclick = () => {
      location.hash = 'perfil';
    };
    $('emDiaIgual').onclick = anotar;
  });
})();
