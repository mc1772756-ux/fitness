// Fotos de progresso: ficam só neste aparelho (IndexedDB).
// Nunca vão para a internet nem para a IA.
(() => {
  const $ = (id: string) => document.getElementById(id);
  const POSES = [
    ['frente', 'Frente'],
    ['lado', 'Lado'],
    ['costas', 'Costas'],
  ];
  let banco: Promise<IDBDatabase> | null = null,
    lista: FotoProgresso[] = [],
    apagarId: string | null = null,
    antes = '',
    depois = '';

  const abrir = () =>
    (banco ||= new Promise((ok, erro) => {
      const p = indexedDB.open('passo-prato-progresso', 1);
      p.onupgradeneeded = () => p.result.createObjectStore('fotos', { keyPath: 'id' });
      p.onsuccess = () => ok(p.result);
      p.onerror = () => {
        banco = null;
        erro(p.error);
      };
    }));
  async function mexer<T>(
    modo: IDBTransactionMode,
    fn: (s: IDBObjectStore) => IDBRequest<T> | void,
  ) {
    const db = await abrir();
    return new Promise<T>((ok, erro) => {
      const t = db.transaction('fotos', modo),
        r = fn(t.objectStore('fotos'));
      t.oncomplete = () => ok(r?.result as T);
      t.onerror = t.onabort = () => erro(t.error);
    });
  }
  const todas = async () =>
    (await mexer('readonly', (s): IDBRequest<FotoProgresso[]> => s.getAll())).sort(
      (a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id),
    );
  /* desligada por padrão; quem já tinha foto continua vendo */
  const CHAVE = 'passo-prato-fotos-progresso';
  const ligada = () => {
    const v = Guardado.ler(CHAVE);
    return v ? v == '1' : !!lista.length;
  };
  function mostrar() {
    $('progS')!.hidden = !ligada();
    const c = $('fotosOn') as HTMLInputElement | null;
    if (c) c.checked = ligada();
  }
  /* uma por mês: avisa quando a última já tem 30 dias */
  function lembrete() {
    const ultima = lista.at(-1)?.data;
    const dias = ultima ? Math.floor((Date.now() - +new Date(ultima + 'T12:00')) / 864e5) : 0;
    $('pgMes')!.textContent =
      dias >= 30 ? `A última foto tem ${dias} dias. Já pode tirar a deste mês.` : '';
  }
  async function somar(novas: FotoProgresso[]) {
    await mexer('readwrite', s => {
      novas.forEach(f => s.put(f));
    });
    await desenhar();
  }
  async function apagar(id?: string) {
    await mexer('readwrite', s => {
      if (id) s.delete(id);
      else s.clear();
    });
    await desenhar();
  }

  // Reduz para no máximo 1280 px, já na orientação certa.
  async function encolher(arquivo: File) {
    const u = URL.createObjectURL(arquivo),
      img = new Image();
    try {
      img.src = u;
      await img.decode();
      const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)),
        c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.82);
    } finally {
      URL.revokeObjectURL(u);
    }
  }

  const br = (d: string) => d.split('-').reverse().join('/');
  const nome = (p: string) => POSES.find(([v]) => v === p)![1];
  const msg = (t: string) => {
    $('pgMsg')!.textContent = t;
  };
  const foto = (f: FotoProgresso) => {
    const pose = nome(f.pose).toLowerCase();
    return `
      <figure style="margin:0">
        <img src="${f.img}" alt="Foto de ${pose} em ${br(f.data)}"
          style="width:100%;border-radius:3px;display:block">
        <figcaption class="small">${br(f.data)}, ${pose}</figcaption>
      </figure>`;
  };

  // Compara duas fotos da mesma posição. Começa pela mais antiga e a mais nova.
  function comparar() {
    const pose = $('pgVer')!.value,
      l = lista.filter(f => f.pose === pose),
      box = $('pgComp');
    if (l.length < 2) {
      box!.innerHTML = l.length
        ? foto(l[0]) + '<p class="small dim">Adicione outra foto nesta posição para comparar.</p>'
        : '<p class="small dim">Nenhuma foto nesta posição.</p>';
      return;
    }
    const a = l.find(f => f.id === antes) || l[0],
      d = l.find(f => f.id === depois) || l.at(-1);
    const op = (sel: FotoProgresso | undefined) =>
      l
        .map(
          (f, i) =>
            `<option value="${f.id}"${f === sel ? ' selected' : ''}>` +
            `${br(f.data)} (${i + 1})</option>`,
        )
        .join('');
    const duas = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
    box!.innerHTML = `
      <div class="two" style="grid-template-columns:1fr 1fr">
        <label>Antes<select id="pgA">${op(a)}</select></label>
        <label>Depois<select id="pgD">${op(d)}</select></label>
      </div>
      <div style="${duas};margin-top:8px">${foto(a)}${foto(d!)}</div>`;
    $('pgA')!.onchange = (e: Event) => {
      antes = e.target!.value;
      comparar();
    };
    $('pgD')!.onchange = (e: Event) => {
      depois = e.target!.value;
      comparar();
    };
  }

  async function desenhar() {
    if (!$('pgLista')) return;
    lista = await todas();
    mostrar();
    lembrete();
    $('pgTem')!.hidden = !lista.length;
    const linha = (f: FotoProgresso) => `
      <div class="item">
        <div style="display:flex;gap:12px;align-items:center">
          <img src="${f.img}" alt=""
            style="width:54px;height:54px;object-fit:cover;border-radius:3px">
          <span><b>${nome(f.pose)}</b><br><span class="dim">${br(f.data)}</span></span>
        </div>
        <button type="button" class="link" data-f="${f.id}">
          ${apagarId === f.id ? 'Toque de novo para apagar' : 'Apagar'}
        </button>
      </div>`;
    $('pgLista')!.innerHTML = [...lista].reverse().map(linha).join('');
    comparar();
  }

  async function adicionar(e: Event) {
    const f = (e.target as unknown as Element).files![0];
    e.target!.value = '';
    if (!f) return;
    const data = $('pgData')!.value,
      pose = $('pgPose')!.value;
    if (!data) {
      msg('Escolha a data da foto.');
      return;
    }
    msg('Guardando a foto…');
    let img;
    try {
      img = await encolher(f);
    } catch {
      msg('Não consegui abrir esta imagem. Tente uma foto JPG ou PNG.');
      return;
    }
    try {
      $('pgVer')!.value = pose;
      antes = depois = '';
      await somar([
        { id: `foto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, data, pose, img },
      ]);
      msg('Foto guardada só neste aparelho.');
    } catch {
      msg('Não consegui guardar a foto. Libere espaço no celular ou saia da aba anônima.');
    }
  }

  function iniciar() {
    const s = $('progS');
    if (!s || !window.indexedDB) return;
    const op = POSES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.innerHTML = `
      <h2>Fotos de progresso</h2>
      <p class="dim" style="margin:6px 0 12px">
        Uma por mês basta. Ficam só neste aparelho e não vão para a internet nem para a IA.
        Quem usa este aparelho desbloqueado pode vê-las.
      </p>
      <p id="pgMes" class="small"></p>
      <div class="two">
        <label>Posição<select id="pgPose">${op}</select></label>
        <label>Data<input type="date" id="pgData"></label>
      </div>
      <label class="btn"
        style="display:inline-flex;align-items:center;cursor:pointer;margin-top:12px">
        Adicionar foto
        <input type="file" id="pgArq" accept="image/*"
          style="position:absolute;opacity:0;width:1px;height:1px">
      </label>
      <p id="pgMsg" class="small" role="status" style="margin-top:10px"></p>
      <div id="pgTem" hidden>
        <h3 style="margin-top:16px">Antes e depois</h3>
        <label style="margin:8px 0">Ver posição<select id="pgVer">${op}</select></label>
        <div id="pgComp"></div>
        <div id="pgLista" style="margin-top:12px"></div>
      </div>`;
    mostrar();
    $('fotosOn')?.addEventListener('change', (e: Event) => {
      Guardado.gravar(CHAVE, (e.target as HTMLInputElement).checked ? '1' : '0');
      mostrar();
      render();
    });
    $('pgData')!.value = new Date().toLocaleDateString('sv');
    $('pgArq')!.onchange = adicionar;
    $('pgVer')!.onchange = () => {
      antes = depois = '';
      comparar();
    };
    $('pgLista')!.onclick = e => {
      const id = e.target!.closest('[data-f]')?.dataset.f;
      if (!id) return;
      if (apagarId !== id) {
        apagarId = id;
        desenhar();
        return;
      }
      apagarId = null;
      apagar(id).then(
        () => msg('Foto apagada.'),
        () => msg('Não consegui apagar a foto. Feche o app, abra e tente de novo.'),
      );
    };
    // "Apagar todos os meus dados" leva as fotos junto, no segundo toque.
    $('wipe')?.addEventListener(
      'click',
      e => {
        if (e.currentTarget!.dataset.go)
          apagar().catch(() => msg('Não consegui apagar as fotos. Apague uma a uma.'));
      },
      true,
    );
    desenhar().catch(() => msg('Este navegador não deixa guardar fotos (aba anônima?).'));
  }

  globalThis.Fotos = { iniciar, todas, somar, apagar };
})();
