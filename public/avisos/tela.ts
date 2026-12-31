// Ajustes > Notificações: uma chave para cada tipo de aviso.
(() => {
  const caixa = document.getElementById('avisosS');
  if (!caixa) return;
  const iPhone = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const instalado = matchMedia('(display-mode: standalone)').matches;

  caixa.innerHTML =
    '<h2>Notificações</h2>' +
    '<p class="small dim">Avisos mesmo com o app fechado, poucos por dia. ' +
    'Só os horários saem do aparelho.</p>' +
    '<div class="chips" id="avisosC" style="margin-top: 6px">' +
    Notificacoes.tipos
      .map(([k, t]) => `<label><input type="checkbox" value="${k}"><span>${t}</span></label>`)
      .join('') +
    '</div><p class="small" id="avisosT" role="status"></p>';

  const texto = (t: string) => ($('avisosT').textContent = t);
  const caixas = [...caixa.querySelectorAll<HTMLInputElement>('input')];
  const pintar = () => {
    const e = AvisosDados.escolha();
    const ta = !!pf().care.d.ta;
    for (const c of caixas) {
      c.checked =
        !!e[c.value as keyof EscolhaAvisos] && Notificacoes.ligado(c.value as keyof EscolhaAvisos);
      c.closest('label')!.hidden = ta && c.value == 'refeicao';
    }
  };

  if (!Notificacoes.suporta()) {
    $('avisosC').hidden = true;
    texto(
      iPhone && !instalado
        ? 'No iPhone, adicione o app à Tela de Início e abra por lá.'
        : 'Este aparelho não recebe notificações pelo app.',
    );
    return;
  }

  caixa.addEventListener('change', async e => {
    const c = e.target as HTMLInputElement;
    texto('');
    if (c.checked && (await Notification.requestPermission()) != 'granted') {
      c.checked = false;
      return texto('Permita as notificações nas configurações do celular.');
    }
    const antes = AvisosDados.escolha();
    Guardado.gravarJson('passo-prato-avisos', { ...antes, [c.value]: c.checked });
    await Notificacoes.sincronizar();
    if (c.checked && !navigator.onLine) texto('Sem internet: ligo quando ela voltar.');
  });

  pintar();
  addEventListener('hashchange', pintar);
})();
