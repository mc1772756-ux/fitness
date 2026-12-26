/* Recados de erro do microfone: diz o que houve e o que fazer em cada caso. */
(() => {
  const ios = () => /iPhone|iPad/.test(navigator.userAgent);
  // Navegador de dentro de outro app (WhatsApp, Instagram): a voz não funciona neles.
  const embutido = () => /; wv\)|FBAN|FBAV|Instagram|WhatsApp/.test(navigator.userAgent);

  const BLOQUEADO =
    'O microfone está bloqueado. No Chrome, abra ⋮ > Configurações > ' +
    'Configurações do site > Microfone e permita este site. Nas configurações ' +
    'do Android, em Apps > Chrome > Permissões, permita o Microfone.';
  const BLOQUEADO_IOS =
    'O microfone está bloqueado. Em Ajustes > Safari > Microfone, escolha Permitir.';
  const SERVICO =
    'O reconhecimento de voz do celular não respondeu. Nas configurações do ' +
    'Android, em Apps > Google > Permissões, permita o Microfone. Depois tente de novo.';
  const SERVICO_IOS =
    'O reconhecimento de voz não respondeu. Ative o Ditado em Ajustes > Geral > Teclado.';

  function recado(codigo: string) {
    if (embutido()) return 'Este navegador não entende voz. Abra o app no Chrome.';
    if (codigo === 'bloqueado' || codigo === 'not-allowed')
      return ios() ? BLOQUEADO_IOS : BLOQUEADO;
    if (codigo === 'service-not-allowed') return ios() ? SERVICO_IOS : SERVICO;
    if (codigo === 'servico') return ios() ? SERVICO_IOS : SERVICO;
    if (codigo === 'sem-mic') return 'Nenhum microfone foi encontrado neste aparelho.';
    if (codigo === 'audio-capture' || codigo === 'ocupado') {
      return 'O microfone está em uso. Feche ligações, gravador ou outro app e tente de novo.';
    }
    if (codigo === 'network')
      return 'A voz precisa de internet. Confira a conexão e tente de novo.';
    if (codigo === 'language-not-supported') {
      return 'O celular não tem voz em português. Adicione em Idiomas e entrada de voz.';
    }
    return 'Não consegui usar o microfone. Tente de novo.';
  }

  // Pede o microfone direto, para saber se o problema é a permissão ou o serviço de voz.
  async function testar() {
    if (!navigator.mediaDevices?.getUserMedia) return '';
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
      fluxo.getTracks().forEach(t => t.stop());
      return 'servico';
    } catch (e: any) {
      if (e.name === 'NotAllowedError' || e.name === 'SecurityError') return 'bloqueado';
      if (e.name === 'NotFoundError') return 'sem-mic';
      return 'ocupado';
    }
  }

  // Mostra já um recado e, se der para saber mais, troca por um mais certo.
  function explicar(codigo: string, mostrar: (texto: string) => void) {
    mostrar(recado(codigo));
    if (codigo !== 'not-allowed' && codigo !== 'audio-capture') return;
    testar().then(achado => {
      if (achado) mostrar(recado(achado));
    });
  }

  window.Microfone = { recado, explicar };
})();
