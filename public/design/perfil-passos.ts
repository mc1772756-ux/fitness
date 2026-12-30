// Perfil em passos: poucas perguntas por vez, cada passo com o seu porquê.
// Quem já preencheu vê a lista dos passos e abre só o que quer mudar.
// Pergunta nova: ponha o nome do campo num passo de PASSOS (ou crie um passo).
(() => {
  if (Design.ler('novastelas') == '0') return;
  const form = $('f');
  /* [id, título, porquê, campos] — campo é o name do controle ou um seletor começando com # */
  const PASSOS: [string, string, string, string[]][] = [
    [
      'voce',
      'Você',
      'O objetivo define o treino; o sexo, as calorias e o boneco.',
      ['nome', 'obj', 'obj2', 'sexo'],
    ],
    [
      'corpo',
      'Seu corpo',
      'Servem para calcular as calorias e um esforço seguro.',
      ['idade', 'cintura'],
    ],
    [
      'saude',
      'Saúde',
      'Algumas condições mudam o treino e a comida.',
      ['#saudeIntro', 'doe', 'outra'],
    ],
    [
      'remedios',
      'Remédios',
      'Alguns mudam o esforço seguro e a hora de comer.',
      ['rem', 'gi', 'outrem', 'semrem', 'lib'],
    ],
    ['dores', 'Dores e sono', 'Para evitar o que machuca.', ['lim', 'lesao', 'sono']],
    [
      'ritmo',
      'Seu ritmo',
      'Para o treino não começar nem fácil nem pesado demais.',
      ['nivel', 'hist', 'trab'],
    ],
    [
      'local',
      'Onde treina',
      'Só aparece exercício que você consegue fazer.',
      ['local', 'eqcasa', 'eqacad', 'acad'],
    ],
    [
      'horarios',
      'Seus horários',
      'A semana é montada sem cair em hora ocupada.',
      ['dias', 'hora', 'hcafe'],
    ],
    ['alergias', 'Alergias', 'O que dá alergia nunca é sugerido.', ['temAlergia', 'alergias']],
    [
      'gosto',
      'O que você come',
      'Para sugerir pratos que você come de verdade.',
      ['refeicoes', '#fpref', 'evitar'],
    ],
    [
      'compras',
      'Compras',
      'O cardápio cabe no seu bolso e na sua região.',
      ['dieta', 'estilo', 'gasto', 'orc', 'regiao'],
    ],
    [
      'metas',
      'Metas',
      'Você escolhe o que ver e quem define os números.',
      ['nums', 'meta', 'mkcal'],
    ],
  ];

  const campo = (n: string): Element => $(n).closest('label')!;
  /* medidas que quase ninguém sabe de cor ficam recolhidas */
  const medidas = document.createElement('details');
  medidas.id = 'medidasOp';
  medidas.innerHTML = '<summary>Medidas opcionais</summary><div class="sec"></div>';
  const [cintura, musculos] = form.querySelectorAll<HTMLDetailsElement>('details.ajuda');
  cintura.id = 'ajudaCintura';
  musculos.id = 'ajudaMusculos';
  cintura.open = musculos.open = true;
  const sexo = form.querySelector('[name="sexo"]')!.closest('fieldset')!;
  $('idade').closest('.sec')!.insertBefore(medidas, campo('cintura'));
  medidas
    .querySelector('.sec')!
    .append(
      campo('cintura'),
      cintura,
      campo('magra'),
      musculos,
      ...['panturrilha', 'braco', 'coxa'].map(campo),
    );
  const intro = [...form.querySelectorAll('.sec > p')].find(p => p.textContent.includes('Conte'));
  if (intro) intro.id = 'saudeIntro';
  /* repete "como é o seu dia" e o app não usa: fica fora da tela, o valor salvo continua */
  form.querySelector('[name="rotina"]')!.closest('fieldset')!.hidden = true;

  const secoes = [...form.querySelectorAll(':scope > details')];
  const soltos = secoes.flatMap(d => [...d.querySelector(':scope > .sec')!.children]);
  soltos.push(sexo);
  const acha = (c: string) =>
    soltos.find(e => {
      const s = c.startsWith('#') ? c : `[name="${c}"]`;
      return e.matches(s) || !!e.querySelector(s);
    });

  const lista = document.createElement('div');
  lista.id = 'passoLista';
  const topo = document.createElement('div');
  topo.id = 'passoTopo';
  topo.innerHTML = '<p class="small dim" id="passoN"></p><progress id="passoBarra"></progress>';
  const antes = $('nadaBox');
  antes.before(lista, topo);

  const caixas = PASSOS.map(([id, titulo, porque, campos]) => {
    const s = document.createElement('section');
    s.className = 'passo';
    s.dataset.passo = id;
    s.innerHTML = `<h2>${titulo}</h2><p class="porque">${porque}</p>`;
    for (const c of campos) {
      const e = acha(c);
      if (e) s.append(e);
    }
    antes.before(s);
    return s;
  });
  /* "nada disso se aplica" fica junto das perguntas de saúde */
  caixas[3].append(antes);
  /* campo novo sem passo não some: aparece no último */
  for (const e of soltos)
    if (!e.closest('.passo') && e.querySelector('[name]')) caixas.at(-1)!.append(e);
  for (const d of secoes) d.remove();

  const botoes = document.createElement('div');
  botoes.id = 'passoBotoes';
  botoes.className = 'row';
  botoes.innerHTML =
    '<button type="button" class="btn" id="passoSeguir">Continuar</button>' +
    '<button type="button" class="link" id="passoVoltar">Voltar</button>' +
    '<button type="button" class="link" id="passoVer">Ver todos os passos</button>';
  const salvar = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const linhaSalvar = salvar.closest('.row')!;
  linhaSalvar.before(botoes);

  let atual = -1; /* -1 é a lista */
  let novo = false;
  let tentou = false;

  const rotulo = (i: Element) => i.nextElementSibling!.textContent!;
  /* o que já foi respondido no passo, para a lista */
  function resumo(s: Element) {
    const partes: string[] = [];
    for (const i of s.querySelectorAll<HTMLInputElement>('input, select')) {
      if (i.closest('[hidden]:not(.passo)') || !i.name) continue;
      if (i.type == 'radio' || i.type == 'checkbox') {
        if (i.checked && i.value) partes.push(rotulo(i));
      } else if (i.value.trim()) partes.push(i.value.trim());
    }
    const n = partes.length;
    return n > 3 ? `${partes.slice(0, 3).join(', ')} +${n - 3}` : partes.join(', ');
  }
  function listar() {
    lista.replaceChildren(
      ...caixas.map((s, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.ir = String(i);
        const t = document.createElement('b');
        t.textContent = PASSOS[i][1];
        const r = document.createElement('span');
        r.textContent = resumo(s) || 'não respondido';
        b.append(t, r);
        return b;
      }),
    );
  }

  function mostrar(n: number) {
    atual = n;
    const naLista = n < 0;
    lista.hidden = !naLista;
    topo.hidden = botoes.hidden = naLista;
    caixas.forEach((s, i) => (s.hidden = i !== n));
    const ultimo = n == caixas.length - 1;
    salvar.textContent = naLista || ultimo ? 'Salvar meu plano' : 'Salvar';
    salvar.className = !naLista && novo && !ultimo ? 'link' : 'btn';
    linhaSalvar.toggleAttribute('hidden', naLista || (novo && !ultimo && !tentou));
    if (naLista) return listar();
    $('passoN').textContent = `Passo ${n + 1} de ${caixas.length}`;
    $('passoBarra').max = caixas.length;
    $('passoBarra').value = n + 1;
    $('passoSeguir').hidden = ultimo;
    $('passoVoltar').hidden = n == 0;
  }
  const subir = () => form.scrollIntoView({ block: 'start' });
  const ir = (n: number) => {
    $('fErr').hidden = true;
    mostrar(n);
    subir();
  };

  lista.onclick = e => {
    const b = e.target!.closest<HTMLElement>('[data-ir]');
    if (b) ir(+b.dataset.ir!);
  };
  $('passoSeguir').onclick = () => ir(atual + 1);
  $('passoVoltar').onclick = () => ir(atual - 1);
  $('passoVer').onclick = () => ir(-1);
  /* Enter no teclado do celular avança o passo, sem salvar pela metade */
  form.addEventListener('keydown', (e: KeyboardEvent) => {
    const t = e.target!;
    if (e.key != 'Enter' || t.tagName != 'INPUT' || atual < 0 || !novo) return;
    if (atual == caixas.length - 1) return;
    e.preventDefault();
    ir(atual + 1);
  });

  /* primeiro desenho com os dados: quem é novo começa no passo 1; sem saúde, na saúde */
  let pronto = false;
  Design.aoPintar(() => {
    const falta = !!pf().pend;
    if (pronto && falta == novo) return atual < 0 ? listar() : undefined;
    pronto = true;
    novo = falta;
    tentou = false;
    mostrar(!falta ? -1 : prof?.idade ? 2 : 0);
  });
  /* depois de salvar, o Perfil volta à lista */
  addEventListener('hashchange', () => {
    if (location.hash != '#perfil' && !novo) mostrar(-1);
  });

  window.PerfilPassos = {
    /* o erro ao salvar leva ao passo do campo */
    mostrar(el: Element) {
      const i = caixas.findIndex(s => s.contains(el));
      if (i < 0) return;
      tentou = true;
      mostrar(i);
    },
  };
})();
