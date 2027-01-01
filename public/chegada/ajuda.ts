/* Guia do app, dentro do app: botão no Perfil que abre uma janela com as instruções.
   Ao mudar uma função, atualize o texto aqui. */
(() => {
  // Cada tema: [título, lista de frases]. Só texto fixo, sem dados da pessoa.
  const TEMAS: [string, string[]][] = [
    [
      'Instalar no celular',
      [
        '<b>iPhone:</b> no Safari, toque em Compartilhar e em Adicionar à Tela de Início.',
        '<b>Android:</b> no Chrome, toque em Instalar app. Ou use o menu ⋮.',
        'No iPhone, o app instalado pode abrir vazio. Para levar seus dados, use ' +
          '<b>Salvar backup</b> no Safari e <b>Restaurar</b> no app.',
      ],
    ],
    [
      'Exercício',
      [
        '<b>Começar treino</b> guia um exercício por vez, com boneco e cronômetro.',
        'Com pouco tempo: <b>Treino de 15 min</b> ou <b>Sem aparelho</b>, 5 ou 10 min.',
        'Em alguns exercícios dá para <b>contar com a câmera</b>.',
        'No treino guiado, <b>Ligar voz</b> fala os passos. A música pode ser desligada.',
        'No fim, diga se foi fácil ou difícil. O próximo treino se ajusta.',
        'Há planos para um objetivo e o botão <b>Por que esse treino?</b>',
      ],
    ],
    [
      'Dieta',
      [
        '<b>Tirar foto</b> estima calorias e proteínas. Confira e corrija as porções.',
        'Sem foto, descreva em texto ou fale o que comeu.',
        'Há água, cardápio, lista de compras e <b>Repetir com um toque</b>.',
      ],
    ],
    [
      'Agenda e Sono',
      [
        'Na Agenda: plano de 12 semanas, evolução e linha do tempo.',
        '<b>Adicionar ao calendário</b> cria lembretes no celular.',
        'Em Ajustes, <b>Notificações</b> avisa treino, refeições, água e a hora de dormir.',
        'Na aba Sono, responda como dormiu. Após uma noite ruim, o treino fica mais leve.',
      ],
    ],
    [
      'Perfil',
      [
        'Suas respostas definem o treino e a meta de comida.',
        '<b>Letras grandes</b> e <b>Modo simples</b> deixam a tela mais fácil.',
        'Anote medidas e gere o <b>Relatório do mês</b> para o médico.',
        'Cores, tema, boneco, sons e modo jogo são do seu gosto.',
        'Fotos de progresso ficam só no seu aparelho.',
      ],
    ],
    [
      'O que o app não faz',
      [
        '<b>Não substitui</b> médico, nutricionista ou profissional de educação física.',
        '<b>Não muda remédio nem dose.</b> Isso é só com seu médico.',
        'Não é para emergências. Dor no peito que não passa: ligue <a href="tel:192">192</a>.',
        'A foto do prato é uma estimativa e pode errar.',
        'Não passa dados entre aparelhos sozinho. Se apagar o app, limpar o navegador ' +
          'ou trocar de celular sem backup, os dados se perdem.',
      ],
    ],
    [
      'Seus dados',
      [
        'Perfil, saúde e registros ficam no seu aparelho.',
        'A foto ou o texto do prato vai pela internet para uma IA analisar. ' +
          'Vão junto o objetivo e as restrições alimentares. Doenças e remédios não vão.',
        'A foto só é guardada se você marcar que quer doar, com a lista de alimentos, ' +
          'por até 1 ano. Dá para apagar no Perfil.',
        'Para limitar o uso por dia, o servidor conta as análises por um código ' +
          'embaralhado, sem guardar seu endereço de internet.',
        'No código de barras, só o número vai para o Open Food Facts.',
        'Os comandos de voz podem enviar o áudio ao Google ou à Apple.',
        'A imagem da câmera do treino não sai do aparelho.',
      ],
    ],
  ];

  const ESTILO = `
#ajuda{width:min(94vw,560px);max-height:88dvh;padding:0 18px 18px;
  border:2px solid var(--act);border-radius:12px;
  background:var(--pbg);color:var(--pink)}
#ajuda::backdrop{background:rgb(0 0 0 / .45)}
#ajuda header{position:sticky;top:0;display:flex;justify-content:space-between;
  align-items:center;gap:12px;padding:14px 0 8px;background:var(--pbg)}
#ajuda h2{margin:0}
#ajuda header button{flex:none}
#ajuda details{border-bottom:1px solid var(--pline)}
#ajuda summary{cursor:pointer;padding:13px 0;font-weight:800}
#ajuda ul{margin:0 0 14px;padding-left:20px}
#ajuda li{margin:6px 0}`;

  const tema = ([titulo, frases]: [string, string[]], i: number) =>
    `<details${i ? '' : ' open'}><summary>${titulo}</summary>` +
    `<ul>${frases.map(f => `<li>${f}</li>`).join('')}</ul></details>`;

  function criarJanela() {
    const css = document.createElement('style');
    css.textContent = ESTILO;
    const janela = document.createElement('dialog');
    janela.id = 'ajuda';
    janela.setAttribute('aria-labelledby', 'ajudaT');
    janela.innerHTML =
      '<header><h2 id="ajudaT">Como usar o app</h2>' +
      '<button type="button" class="link" id="ajudaX">Fechar</button></header>' +
      TEMAS.map(tema).join('') +
      '<button type="button" class="ghost" id="tutRever">Ver o tutorial de novo</button>';
    document.head.append(css);
    document.body.append(janela);
    janela.querySelector('#ajudaX')!.onclick = () => janela.close();
    janela.querySelector('#tutRever')!.onclick = () => {
      janela.close();
      window.Tutorial?.abrir();
    };
    return janela;
  }

  const ajustes = document.querySelector('#ajustes > .wrap');
  if (!ajustes) return;
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.id = 'ajudaBt';
  botao.className = 'ghost';
  botao.textContent = 'Como usar o app';
  botao.style.marginTop = '24px';
  ajustes.append(botao);

  let janela;
  botao.onclick = () => {
    janela ??= criarJanela();
    janela.showModal();
  };
})();
