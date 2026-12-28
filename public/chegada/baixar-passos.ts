/* Instruções para instalar o app, por aparelho e navegador. Cada passo tem o desenho do botão. */
window.BaixarPassos = (() => {
  const desenho = (d: string) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" ` +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const D = {
    enviar: desenho('M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2'),
    pontos: desenho('M5 12h.01M12 12h.01M19 12h.01'),
    menu: desenho('M12 5h.01M12 12h.01M12 19h.01'),
    mais: desenho('M5 4h14a1 1 0 0 1 1 1v14H4V5a1 1 0 0 1 1-1zM12 8v8M8 12h8'),
    instalar: desenho('M4 5h16v11H4zM9 20h6M12 8v5M9.500 11l2.500 2.500 2.500-2.500'),
    certo: desenho('M5 12l5 5 9-10'),
    icone: desenho('M7 3h10v18H7zM10 17h4'),
  };
  const passo = (icone: keyof typeof D, texto: string): PassoBaixar => ({ svg: D[icone], texto });

  const ABRIR = passo(
    'icone',
    'Feche o navegador, toque no ícone <b>Passo e Prato</b> e faça o cadastro por lá.',
  );
  const CONFIRMAR = passo('certo', 'Toque em <b>Adicionar</b>, no canto de cima.');
  const NA_LISTA = passo('mais', 'Role a lista e toque em <b>Adicionar à Tela de Início</b>.');

  /* navegador de dentro de outro app (Instagram, Facebook…) não instala */
  const embutido = (ua: string) => /FBAN|FBAV|Instagram|; wv\)/.test(ua);

  function para(ua: string, ios: boolean): GuiaBaixar {
    if (embutido(ua))
      return {
        onde: 'Primeiro saia deste aplicativo',
        passos: [
          passo('menu', 'Toque nos <b>três pontinhos</b>, no canto da tela.'),
          passo('enviar', 'Toque em <b>Abrir no navegador</b>.'),
          passo('certo', 'No navegador, toque de novo em <b>Sim, baixar</b>.'),
        ],
        ajuda: [`Não achou? Digite este endereço no Chrome ou Safari: <b>${location.host}</b>`],
      };
    if (ios) {
      const safari = !/CriOS|FxiOS|EdgiOS/.test(ua);
      return {
        onde: safari ? 'No iPhone, pelo Safari' : 'No iPhone',
        passos: [
          safari
            ? passo('pontos', 'Toque nos <b>três pontinhos</b> (•••), embaixo, à direita.')
            : passo('enviar', 'Ache o botão de compartilhar, ao lado do endereço.'),
          passo('enviar', 'Toque em <b>Compartilhar</b> (quadrado com seta para cima).'),
          NA_LISTA,
          CONFIRMAR,
          ABRIR,
        ],
        ajuda: [
          'Sem os três pontinhos? Toque direto no quadrado com a seta, embaixo da tela.',
          'Não vê "Adicionar à Tela de Início"? Role até o fim e toque em "Ver mais".',
          `Ainda não? Abra o Safari e digite <b>${location.host}</b>`,
        ],
      };
    }
    if (/Android/.test(ua))
      return {
        onde: 'No Android',
        passos: [
          passo('menu', 'Toque nos <b>três pontinhos</b> (⋮), no canto de cima.'),
          passo('mais', 'Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.'),
          passo('certo', 'Confirme em <b>Instalar</b>.'),
          ABRIR,
        ],
        ajuda: [
          'No Samsung Internet, o menu são três risquinhos (≡), embaixo.',
          'Já instalou antes? Procure "Passo e Prato" na lista de aplicativos.',
          `Ainda não? Abra o Chrome e digite <b>${location.host}</b>`,
        ],
      };
    if (/Firefox/.test(ua))
      return {
        onde: 'No computador',
        passos: [
          passo('instalar', 'O Firefox não instala aplicativos.'),
          passo('certo', `Abra o <b>Chrome</b> ou o <b>Edge</b> e digite <b>${location.host}</b>`),
        ],
        ajuda: [],
      };
    if (/Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua))
      return {
        onde: 'No Mac, pelo Safari',
        passos: [
          passo('menu', 'No alto da tela, clique em <b>Arquivo</b>.'),
          passo('mais', 'Clique em <b>Adicionar ao Dock</b>.'),
          passo('certo', 'Clique em <b>Adicionar</b>.'),
        ],
        ajuda: [],
      };
    return {
      onde: 'No computador',
      passos: [
        passo('instalar', 'Clique no ícone de <b>instalar</b>, no fim da barra de endereço.'),
        passo('certo', 'Clique em <b>Instalar</b>.'),
      ],
      ajuda: [
        'Sem o ícone no Chrome: menu ⋮, "Transmitir, salvar e compartilhar", "Instalar".',
        'No Edge: menu ⋯, "Aplicativos", "Instalar este site como um aplicativo".',
        'Já instalou antes? Procure "Passo e Prato" no menu Iniciar.',
      ],
    };
  }
  return { para };
})();
