/* ---------- Por que não deu para fazer? ---------- */
const MOTIVOS = [
  ['ocupado', 'Aparelho ocupado', 'Escolha outra opção só para hoje, ou deixe para o próximo.'],
  ['aparelho', 'Não tenho o aparelho', 'Troque e marque para usar sempre, ou tire da rotina.'],
  ['dificil', 'Muito difícil', 'Use a versão mais fácil. Ela também vale como treino.'],
  ['naosei', 'Não sei fazer', 'Veja o passo a passo abaixo ou escolha uma versão mais fácil.'],
  [
    'dor',
    'Senti dor',
    'Não force. Escolha algo mais fácil ou pule. Se a dor continuar, procure um profissional. ' +
      'Com dor no peito ou falta de ar, pare e ligue 192.',
  ],
  ['gosto', 'Não gosto', 'Troque e use sempre, ou tire da rotina.'],
];
function painelMotivo(de: string) {
  const caixa = $('play').querySelector('.in');
  const pula = $('pula');
  caixa!
    .querySelector('h2')!
    .insertAdjacentHTML(
      'afterend',
      `<fieldset id="mot"><legend>O que aconteceu?</legend><div class="chips">${MOTIVOS.map(
        ([v, t]) => `<label><input type="radio" name="mot" value="${v}"><span>${t}</span></label>`,
      ).join('')}</div></fieldset><p id="motDica" role="status"></p>`,
    );
  pula.insertAdjacentHTML(
    'afterend',
    '<label style="display:flex;gap:12px;align-items:center"><input type="checkbox" ' +
      'id="motSempre" style="width:24px;height:24px;flex:none">Se eu trocar, usar sempre</label>' +
      '<button type="button" class="ghost" id="motDepois">Deixar para o próximo treino</button>' +
      '<button type="button" class="link" id="motFora">Tirar da minha rotina</button>',
  );
  $('mot').onchange = (e: Event) => motivo(de, e.target!.value);
  /* a troca em si é feita pelo treino; aqui só se guarda a preferência */
  caixa!.querySelectorAll('[data-x]').forEach(b =>
    b.addEventListener('click', () => {
      if (sempre && ready()) {
        /* se o atual já é um substituto, a troca vale para o exercício original */
        const t: Record<string, string> = { ...base().troca },
          origem = Object.keys(t).find(k => t[k] == de) || de;
        if (origem == b.dataset.x) delete t[origem];
        else t[origem] = b.dataset.x;
        save('perfil', { ...(prof || {}), troca: t });
      }
    }),
  );
  let sempre = false;
  $('motSempre').onchange = (e: Event) => (sempre = e.target!.checked);
  const guardar = (campo: string, texto: string) => {
    if (!ready()) return;
    save('perfil', { ...(prof || {}), [campo]: [...new Set([...pf()[campo], de])] });
    toast(texto);
    pula.click();
  };
  $('motDepois').onclick = () => guardar('depois', 'Fica para o próximo treino.');
  $('motFora').onclick = () =>
    guardar('fora', 'Tirado da rotina. Dá para voltar em Editar treino.');
}
function motivo(de: string, m: string) {
  const [, , dica] = MOTIVOS.find(x => x[0] == m)!;
  $('motDica').innerHTML = esc(dica) + (m == 'naosei' ? `<br>${EX[de].s.map(esc).join(' ')}` : '');
  const dor = m == 'dor';
  $('play')
    .querySelectorAll('[data-x]')
    .forEach(b => (b.hidden = dor && b.textContent.startsWith('Mais difícil')));
  if (dor && ready()) {
    save('dor-' + today() + '-' + de, { type: 'dor', date: today(), at: Date.now(), id: de });
  }
}
