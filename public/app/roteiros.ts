/* Playlists prontas: o treino do dia, a caminhada e a corrida, com várias músicas em sequência.
   Toca pelo window.Musicas; aqui só se escolhe o que tocar e por quanto tempo. */
(() => {
  /* quanto dura cada música antes de passar para a próxima, em segundos */
  const POR_MUSICA = 75;
  const AEROBICAS = ['caminhada', 'marcha', 'marchasentada', 'bicicleta', 'escalador'];
  const PASSOS: Record<string, number> = { caminhada: 158, corrida: 168 };
  const MINUTOS: Record<string, number[]> = {
    caminhada: [10, 20, 30, 45, 60],
    corrida: [5, 10, 15, 20, 30],
  };

  const caixa = document.getElementById('musRot');
  const escolhidos: Record<string, number> = { caminhada: 0, corrida: 10 };

  /* duração da caminhada no plano da pessoa; sem plano de caminhada, 30 min */
  function minutosDe(tipo: string | number) {
    if (escolhidos[tipo]) return escolhidos[tipo];
    const d = planOf(today(), weekPlan());
    return d.k === 'caminhada' ? d.min : 30;
  }

  /* o treino de hoje ou, em dia sem força, o próximo */
  function treino() {
    const semana = weekPlan();
    for (let i = 0; i < 7; i++) {
      const data = new Date(today() + 'T12:00Z');
      data.setUTCDate(data.getUTCDate() + i);
      const dt = data.toISOString().slice(0, 10),
        d = planOf(dt, semana);
      if (d.k === 'forca') return { v: d.v, dt, hoje: i === 0 };
    }
    return { v: 'A', dt: today(), hoje: false };
  }

  /* uma música por exercício, na ordem do treino, com aquecimento e alongamento */
  function doTreino() {
    const { v, dt } = treino();
    /* session() recebe o dia da semana (0 a 6), não a data */
    const wd = new Date(dt + 'T12:00Z').getUTCDay();
    const ids = ['marcha', ...session(v!, wd), 'alongar'];
    const dia = today();
    return ids.flatMap(id => {
      const m = Banda.faixaDe(id, dia);
      if (!m) return [];
      const versao = Banda.lista(id).indexOf(m);
      return [{ chave: 'hoje', id, versao, nome: m.nome, calmo: id === 'alongar' }];
    });
  }

  /* músicas diferentes: primeiro as de cardio, depois as dos outros exercícios */
  function doCardio(chave: string, quantas: number) {
    const aerobicas = chave === 'corrida' ? [...AEROBICAS].reverse() : AEROBICAS;
    const outros = Object.keys(Banda.ACERVO).filter(
      id => !AEROBICAS.includes(id) && id !== 'alongar',
    );
    const vistas = new Set();
    /* sem repetir nome, e começando num ponto diferente a cada dia */
    const girar = (ids: string[]) => {
      const todas = Musicas.faixas(chave, ids);
      const unicas = todas.filter(f => !vistas.has(f.nome) && vistas.add(f.nome));
      const dia = Math.round(Date.parse(today() + 'T00:00Z') / 864e5);
      const giro = unicas.length ? dia % unicas.length : 0;
      return [...unicas.slice(giro), ...unicas.slice(0, giro)];
    };
    return [...girar(aerobicas), ...girar(outros)].slice(0, quantas);
  }

  function alternar(tipo: string) {
    if (Musicas.tocando()?.chave === tipo) {
      Musicas.parar();
      return;
    }
    if (tipo === 'hoje') {
      Musicas.tocar(doTreino(), 0);
      return;
    }
    const segundos = minutosDe(tipo)! * 60;
    const daBanda = () => {
      const lista = doCardio(tipo, Math.ceil(segundos / POR_MUSICA));
      Musicas.tocar(lista, 0, { passo: PASSOS[tipo], leve: true, segundos });
    };
    /* faixas gravadas, quando existem; a banda fica de reserva */
    if (window.Gravadas?.tem(tipo)) Gravadas.tocar(tipo, segundos, daBanda);
    else daBanda();
  }

  function botao(tipo: string, rotulo: string) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ghost';
    b.dataset.roteiro = tipo;
    b.dataset.rotulo = rotulo;
    b.onclick = () => alternar(tipo);
    return b;
  }

  function duracao(tipo: string) {
    const s = document.createElement('select');
    s.setAttribute('aria-label', `Minutos de ${tipo}`);
    const opcoes = [...new Set([...MINUTOS[tipo], minutosDe(tipo)])].sort((a, b) => a! - b!);
    for (const min of opcoes) s.add(new Option(`${min} min`, min as any));
    s.value = minutosDe(tipo) as any;
    s.style.width = 'auto';
    s.onchange = () => {
      escolhidos[tipo] = Number(s.value);
      if (Musicas.tocando()?.chave === tipo) Musicas.parar();
    };
    return s;
  }

  function linha(...itens: (HTMLButtonElement | HTMLSelectElement)[]) {
    const d = document.createElement('div');
    d.className = 'row';
    d.style.marginBottom = '10px';
    d.append(...itens);
    return d;
  }

  function pintar() {
    const agora = Musicas.tocando()?.chave;
    for (const b of caixa!.querySelectorAll('[data-roteiro]')) {
      const sim = agora === b.dataset.roteiro;
      b.setAttribute('aria-pressed', sim);
      b.textContent = `${sim ? '■' : '▶'} ${b.dataset.rotulo}`;
    }
  }

  function montar() {
    const t = treino();
    const hoje = t.hoje
      ? 'Treino de hoje'
      : `Próximo treino (${window.Recebidos?.nome(t.v) ?? t.v})`;
    caixa!.replaceChildren(
      linha(botao('hoje', hoje)),
      linha(botao('caminhada', 'Caminhada'), duracao('caminhada')),
      linha(botao('corrida', 'Corrida'), duracao('corrida')),
    );
    pintar();
  }

  /* o perfil pode chegar depois desta linha: monta quando a seção aparece */
  new IntersectionObserver(vistos => {
    if (vistos.some(v => v.isIntersecting) && !Musicas.tocando()) montar();
  }).observe(document.getElementById('musAppS')!);

  window.Roteiros = { alternar, pintar, doTreino, doCardio };
  montar();
})();
