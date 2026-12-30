// Perfil em passos: poucas perguntas por vez, cada passo com o seu porquê.
// Quem é novo responde o essencial; quem já preencheu vê a lista e abre só o que quer mudar.
// Os primeiros ESSENCIAIS passos são os obrigatórios para quem é novo.
// Pergunta nova: ponha o nome do campo num passo de PASSOS (ou crie um passo).
(() => {
  if (Design.ler('novastelas') == '0') return;
  const form = $('f');
  /* o que já foi respondido entra na frase do porquê */
  type Dito = { nome: string; obj: string; idade: number; condicoes: string[] };
  const oi = (d: Dito, frase: string) =>
    d.nome ? `${d.nome}, ${frase}` : frase[0].toUpperCase() + frase.slice(1);
  const quer = (d: Dito, depois: string, sem: string) =>
    d.obj ? `você quer ${d.obj}, então ${depois}` : sem;

  /* [id, título, porquê, campos] — campo é o name do controle ou um seletor começando com # */
  const PASSOS: [string, string, (d: Dito) => string, string[]][] = [
    [
      'voce',
      'Você',
      () => 'O objetivo define o treino; o sexo, as calorias e o boneco.',
      ['nome', 'obj', 'obj2', 'sexo'],
    ],
    [
      'corpo',
      'Seu corpo',
      d =>
        oi(
          d,
          quer(
            d,
            'preciso das suas medidas para acertar as calorias.',
            'com suas medidas eu acerto as calorias e o esforço.',
          ),
        ),
      ['idade', 'cintura'],
    ],
    [
      'saude',
      'Saúde',
      d =>
        oi(
          d,
          d.idade >= 60
            ? `aos ${d.idade} anos vale conferir: algo pede cuidado no treino?`
            : 'antes de montar o treino: algo pede cuidado?',
        ),
      ['#saudeIntro', 'doe', 'outra', 'lim', 'lesao'],
    ],
    [
      'remedios',
      'Remédios',
      d =>
        oi(
          d,
          d.condicoes.length
            ? `você marcou ${d.condicoes[0]}. Algum remédio muda o esforço seguro.`
            : 'alguns remédios mudam o esforço seguro e a hora de comer.',
        ),
      ['rem', 'gi', 'outrem', 'semrem', 'lib'],
    ],
    [
      'alergias',
      'Alergias',
      d => oi(d, 'agora a comida: o que dá alergia eu nunca sugiro.'),
      ['temAlergia', 'alergias'],
    ],
    [
      'horarios',
      'Seus horários',
      d =>
        oi(
          d,
          quer(
            d,
            'vou separar os dias sem cair em hora ocupada.',
            'vou montar a semana sem cair em hora ocupada.',
          ),
        ),
      ['dias', 'hora', 'hcafe'],
    ],
    [
      'ritmo',
      'Seu ritmo',
      d => oi(d, 'assim o treino não começa nem fácil nem pesado demais.'),
      ['nivel', 'hist', 'trab', 'sono'],
    ],
    [
      'local',
      'Onde treina',
      d =>
        oi(
          d,
          quer(
            d,
            'me diga onde e com o que você treina.',
            'só vou mostrar exercício que você consegue fazer.',
          ),
        ),
      ['local', 'eqcasa', 'eqacad', 'acad'],
    ],
    [
      'gosto',
      'O que você come',
      d => oi(d, 'quero sugerir pratos que você come de verdade.'),
      ['refeicoes', '#fpref', 'evitar'],
    ],
    [
      'compras',
      'Compras',
      d => oi(d, 'o cardápio precisa caber no seu bolso e na sua região.'),
      ['dieta', 'estilo', 'gasto', 'orc', '#suplBox', 'regiao'],
    ],
    [
      'metas',
      'Metas',
      d => oi(d, 'você escolhe o que ver e quem define os números.'),
      ['nums', 'meta', 'mkcal'],
    ],
  ];
  const ESSENCIAIS = 6;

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
  const barra = topo.querySelector('progress')!;

  const caixas = PASSOS.map(([id, titulo, , campos]) => {
    const s = document.createElement('section');
    s.className = 'passo';
    s.dataset.passo = id;
    s.innerHTML = `<h2>${titulo}</h2><p class="porque"></p>`;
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
  const depois = document.createElement('p');
  depois.className = 'small dim';
  depois.textContent = 'Isso já basta. O resto você responde quando quiser.';
  linhaSalvar.before(depois);

  let atual = -1; /* -1 é a lista */
  let novo = false;
  let tentou = false;

  const rotulo = (i: Element) => i.nextElementSibling!.textContent!;
  const marcados = (n: string) => [
    ...form.querySelectorAll<HTMLInputElement>(`[name="${n}"]:checked`),
  ];
  const valor = (n: string) => form.querySelector<HTMLInputElement>(`[name="${n}"]`)!.value.trim();
  /* textContent: o nome é texto da pessoa */
  function explicar() {
    const obj = marcados('obj')[0];
    const d: Dito = {
      nome: window.Nomes?.arrumar(valor('nome')) || '',
      obj: obj && obj.value != 'naosei' ? rotulo(obj).toLowerCase() : '',
      idade: +valor('idade') || 0,
      condicoes: marcados('doe')
        .filter(i => i.value != 'outra')
        .map(i => rotulo(i).toLowerCase()),
    };
    caixas.forEach((s, i) => (s.querySelector('.porque')!.textContent = PASSOS[i][2](d)));
  }
  const UNIDADE: Record<string, string> = { idade: 'anos', peso: 'kg', altura: 'cm' };
  /* o que já foi respondido no passo, para a lista */
  function resumo(s: Element) {
    const partes: string[] = [];
    for (const i of s.querySelectorAll<HTMLInputElement>('input, select')) {
      if (i.closest('[hidden]:not(.passo)') || !i.name) continue;
      if (i.type == 'radio' || i.type == 'checkbox') {
        if (i.checked && i.value) partes.push(rotulo(i));
      } else if (i.value.trim()) partes.push(`${i.value.trim()} ${UNIDADE[i.name] || ''}`.trim());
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
    /* quem é novo para no último essencial */
    const curto = novo && n < ESSENCIAIS;
    const total = curto ? ESSENCIAIS : caixas.length;
    const ultimo = n == total - 1;
    salvar.textContent = !naLista && !ultimo ? 'Salvar' : 'Salvar meu plano';
    salvar.className = novo && !naLista && !ultimo ? 'link' : 'btn';
    linhaSalvar.toggleAttribute('hidden', naLista ? !novo : novo && !ultimo && !tentou);
    depois.hidden = !(curto && ultimo);
    if (naLista) return listar();
    explicar();
    $('passoN').textContent = `Passo ${n + 1} de ${total}`;
    barra.max = total;
    barra.value = n + 1;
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
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ir]');
    if (b) ir(+b.dataset.ir!);
  };
  $('passoSeguir').onclick = () => ir(atual + 1);
  $('passoVoltar').onclick = () => ir(atual - 1);
  $('passoVer').onclick = () => ir(-1);
  /* Enter no teclado do celular avança o passo, sem salvar pela metade */
  form.addEventListener('keydown', (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (e.key != 'Enter' || t.tagName != 'INPUT' || atual < 0 || !novo) return;
    if ($('passoSeguir').hidden) return;
    e.preventDefault();
    ir(atual + 1);
  });

  form.addEventListener('change', explicar);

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
