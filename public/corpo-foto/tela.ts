// As telas do "Medir pela foto": antes, foto, resultado, medidas e fita.
(() => {
  const br = (n: number) => String(n).replace('.', ',');
  let janela: HTMLDialogElement | null = null,
    desligar = () => {},
    cfg: CfgCorpo | null = null,
    pares: Float32Array[] = [],
    frente: Float32Array | null = null,
    avisoLados = false,
    vez = 0;

  const contas = () => window.CorpoContas!;
  const guarda = () => window.CorpoGuardar!;

  function tela(cor: string, voltar: string, palavra: string, corpo: string, sub = '') {
    desligar();
    desligar = () => {};
    if (!janela) {
      janela = document.createElement('dialog');
      janela.id = 'corpoFoto';
      document.body.append(janela);
      janela.addEventListener('close', () => {
        vez++;
        desligar();
        pares = [];
        frente = null;
        dispatchEvent(new Event('corpo-mudou'));
      });
    }
    janela.innerHTML = `
      <div class="cf-alto" data-cor="${cor}">
        <button type="button" class="cf-voltar">‹ ${voltar}</button>
        <h2>${palavra}</h2>${sub ? `<p>${sub}</p>` : ''}
      </div>
      <div class="cf-corpo">${corpo}</div>`;
    janela.querySelector<HTMLElement>('.cf-voltar')!.onclick = () => janela!.close();
    if (!janela.open) janela.showModal();
    janela.scrollTop = 0;
    return janela;
  }
  const clica = (sel: string, f: () => void) => {
    const b = janela!.querySelector<HTMLElement>(sel);
    if (b) b.onclick = f;
  };

  function antes() {
    const linha = (a: string, b: string) =>
      `<div class="cf-linha"><b>${a}</b><span>${b}</span></div>`;
    tela(
      'quente',
      'Medidas',
      'Medir pela foto',
      linha('Roupa justa', 'bermuda ou legging, top ou sem camisa') +
        linha('Sem calçado', 'cabelo preso, sem casaco') +
        linha('Fundo liso', 'corpo inteiro, celular em pé a 2 m') +
        linha('Frente e lado', '2 fotos, ou até 3 pares') +
        linha('Só no celular', 'não é enviada nem guardada') +
        `<button type="button" class="btn" id="cfVai">Começar</button>
         <button type="button" class="link" id="cfFita">Prefiro usar a fita</button>`,
    );
    clica('#cfVai', () => {
      pares = [];
      avisoLados = false;
      tirar('frente');
    });
    clica('#cfFita', () => fita());
  }

  function tirar(vista: 'frente' | 'lado') {
    tela('escuro', vista === 'frente' ? 'Frente' : 'Lado', '', '<div id="cfCam"></div>');
    desligar = window.CorpoCamera!.abrir(janela!.querySelector('#cfCam')!, vista, c =>
      conferir(vista, c),
    );
  }

  async function conferir(vista: 'frente' | 'lado', foto: HTMLCanvasElement) {
    const minha = vez;
    tela('escuro', 'Medidas', '', '<p role="status">Olhando a foto, no próprio celular…</p>');
    try {
      const r = await window.CorpoRecorte!.recortar(foto);
      if (minha !== vez) return;
      const S = window.CorpoSilhueta!;
      const motivo =
        r.pessoas > 1
          ? 'Apareceu mais de uma pessoa.'
          : S.conferir(vista, r.pontos, r.mascara, r.w, r.h);
      const s = motivo ? null : S.recortar(r.mascara, r.w, r.h);
      if (!s) return ruim(motivo || 'Não achei uma pessoa na foto.', vista);
      if (vista === 'frente') {
        frente = s;
        avisoLados ||= S.ladosDiferentes(s);
        return tirar('lado');
      }
      const par = new Float32Array(s.length * 2);
      par.set(frente!);
      par.set(s, s.length);
      pares.push(par);
      if (pares.length >= 3) return medir();
      tela(
        'fria',
        'Medidas',
        pares.length === 1 ? 'Boa foto' : 'Mais uma boa',
        `<button type="button" class="btn" id="cfMedir">Ver o resultado</button>
         <button type="button" class="link" id="cfMais">Tirar outro par (melhora um pouco)</button>`,
      );
      clica('#cfMedir', () => medir());
      clica('#cfMais', () => tirar('frente'));
    } catch (e) {
      Erros.anotar('corpo-foto.tela.conferir', e);
      if (minha === vez) ruim('Não consegui ler a foto neste aparelho.', vista);
    }
  }

  function ruim(motivo: string, vista: 'frente' | 'lado') {
    tela(
      'quente',
      'Medidas',
      'Quase lá',
      `<button type="button" class="btn" id="cfOutra">Tirar outra foto</button>
       <button type="button" class="link" id="cfFita">Usar a fita</button>`,
      motivo,
    );
    clica('#cfOutra', () => tirar(vista));
    clica('#cfFita', () => fita());
  }

  async function medir() {
    const minha = vez;
    tela(
      'fria',
      'Medidas',
      'Medindo…',
      '<p role="status">Na primeira vez baixa a IA (cerca de 20 MB).</p>',
    );
    try {
      cfg ||= await window.CorpoRede!.config();
      const p = pf();
      const saidas = await window.CorpoRede!.medir(pares, contas().entrada(cfg, p));
      if (minha !== vez) return;
      guarda().gravar({
        foto: contas().ler(cfg, p, saidas),
        data: today(),
        lados_aviso: avisoLados,
      });
      pares = [];
      resultado();
    } catch (e) {
      Erros.anotar('corpo-foto.tela.medir', e);
      if (minha !== vez) return;
      ruim('Não consegui medir. Confira a internet na primeira vez.', 'frente');
    }
  }

  async function resultado() {
    const minha = vez;
    try {
      cfg ||= await window.CorpoRede!.config();
    } catch (e) {
      Erros.anotar('corpo-foto.tela.resultado', e);
      return void toast('Sem internet para abrir as medidas agora.');
    }
    if (minha !== vez) return;
    const p = pf(),
      g = guarda().ler(),
      C = contas(),
      { falta, forte } = C.situacao(cfg, p, g),
      nome = (m: string) => C.NOMES[m]!,
      fortes = forte.slice(0, 2).map(m => nome(m).toLowerCase());
    const abertas = falta.filter(m => !g.sim.includes(m) && !g.nao.includes(m));
    const linha = (m: string) =>
      `<div class="cf-linha"><b>${nome(m)}</b>` +
      (C.podeOferecer(p, m)
        ? `<span><button type="button" class="btn cf-sim" data-m="${m}">Treinar mais</button>
            <button type="button" class="link" data-n="${m}">Não</button></span>`
        : '<span>com dor ou lesão, não mudamos o treino</span>') +
      '</div>';
    const treino = g.sim.length
      ? '<h3>No treino</h3>' +
        g.sim
          .map(m => `<div class="cf-linha"><b>${nome(m)}</b><span>1 série a mais</span></div>`)
          .join('')
      : '';
    const fora = g.nao.length
      ? '<h3>Fora do treino</h3>' +
        g.nao
          .map(
            m => `<div class="cf-linha"><b>${nome(m)}</b>
              <button type="button" class="link" data-m="${m}">Mudei de ideia</button></div>`,
          )
          .join('')
      : '';
    const lados = g.lados_aviso
      ? `<p>As panturrilhas parecem diferentes nesta foto. A foto erra: meça os dois lados com a
          fita antes de concluir.</p>`
      : '';
    const dif = window
      .CorpoFita!.diferencas(g)
      .map(d => `<p>${nome(d.m)}: o lado ${d.menor} tem ${br(d.cm)} cm a menos.</p>`)
      .join('');
    tela(
      'fria',
      'Seu corpo hoje',
      fortes.length ? `Forte: ${fortes.join(' e ')}` : 'Seu corpo hoje',
      (abertas.length
        ? `<h3>Dá para evoluir</h3><p class="small dim">Comparado ao esperado para seu peso, altura e
            sexo. Nada muda sem você aceitar.</p>` + abertas.map(linha).join('')
        : falta.length
          ? ''
          : '<p>Nada abaixo do esperado nas medidas que deu para comparar.</p>') +
        treino +
        fora +
        lados +
        dif +
        `<button type="button" class="btn" id="cfMed">Ver as medidas</button>
         <p class="small dim">A foto vê o contorno: não separa músculo de gordura. Não é exame.</p>`,
    );
    janela!
      .querySelectorAll<HTMLElement>('[data-m]')
      .forEach(b => (b.onclick = () => (guarda().escolher(b.dataset.m!, true), resultado())));
    janela!
      .querySelectorAll<HTMLElement>('[data-n]')
      .forEach(b => (b.onclick = () => (guarda().escolher(b.dataset.n!, false), resultado())));
    clica('#cfMed', () => medidas());
  }

  function medidas() {
    const g = guarda().ler(),
      C = contas(),
      p = pf();
    const linha = (m: string) => {
      const f = g.fita?.[m],
        x = g.foto?.[m],
        folga = C.FOLGA[m]!;
      const v = f
        ? `fita: ${br(f)} cm`
        : !x
          ? '—'
          : x.fita
            ? 'use a fita'
            : `${br(x.cm - folga)} a ${br(x.cm + folga)} cm` +
              (C.SO_FITA.includes(m) ? ' (estimativa)' : '');
      return `<div class="cf-linha"><b>${C.NOMES[m]}</b><span>${v}</span></div>`;
    };
    const corpo = window.Corpo?.ver(p);
    const gordura = corpo
      ? `<div class="cf-linha"><b>Gordura</b><span>${Math.max(3, 94 - corpo.magra)}% a
          ${Math.min(60, 106 - corpo.magra)}%</span></div>`
      : '';
    tela(
      'fria',
      'Seu corpo hoje',
      'Medidas',
      Object.keys(C.NOMES).map(linha).join('') +
        gordura +
        `<button type="button" class="btn" id="cfCorr">Corrigir com a fita</button>
         <button type="button" class="link" id="cfNova">Tirar outra foto</button>`,
      g.data ? `Anotadas em ${g.data.split('-').reverse().join('/')}.` : '',
    );
    clica('#cfCorr', () => fita());
    clica('#cfNova', () => antes());
  }

  function fita() {
    const g = guarda().ler(),
      F = window.CorpoFita!,
      faltou = Object.entries(g.foto || {})
        .filter(([m, x]) => x.fita || contas().SO_FITA.includes(m))
        .map(([m]) => m);
    tela(
      'quente',
      'Medidas',
      'Use a fita',
      F.html(Object.keys(contas().NOMES), g) +
        `<p class="small dim" id="cfMsg" role="status"></p>
         <button type="button" class="btn" id="cfGuardar">Guardar</button>`,
      faltou.length
        ? `A foto não basta para: ${faltou.map(m => contas().NOMES[m]!.toLowerCase()).join(', ')}.`
        : 'Preencha só o que quiser.',
    );
    clica('#cfGuardar', () => {
      const r = F.colher(janela!, guarda().ler());
      if ('erro' in r) {
        janela!.querySelector('#cfMsg')!.textContent = 'Use centímetros, de 10 a 200.';
        return janela!.querySelector<HTMLElement>(`[data-cf="${r.erro}"]`)!.focus();
      }
      guarda().gravar({ ...r, data: today() });
      resultado();
    });
  }

  const abrir = (onde: 'foto' | 'resultado' | 'fita' = 'foto') => {
    const p = pf();
    if (contas().esconder(p)) return;
    if (!contas().pronto(p)) return void toast('Preencha idade, sexo, peso e altura no Perfil.');
    vez++;
    if (onde === 'resultado') resultado();
    else if (onde === 'fita') fita();
    else antes();
  };
  window.CorpoFoto = { abrir };
})();
