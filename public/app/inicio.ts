/* ---------- Navegação e início ---------- */
function route(first?: number) {
  const h = location.hash.slice(1);
  const abas = ['inicio', 'exercicio', 'dieta', 'dormir', 'perfil', 'ajustes'];
  tab = abas.includes(h) ? h : 'inicio';
  for (const t of abas) $(t).hidden = t != tab;
  /* a Agenda mora no Início: os caminhos antigos para ela abrem a parte recolhida */
  const agenda = h == 'agenda' && !document.documentElement.hasAttribute('data-simples');
  if (agenda) $('agenda').open = true;
  if (tab == 'perfil') $('eu').setAttribute('aria-current', 'page');
  else $('eu').removeAttribute('aria-current');
  document
    .querySelectorAll('nav a')
    .forEach(a =>
      a.hash == '#' + tab
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current'),
    );
  if (!first) {
    render();
    const topo = () => (agenda ? $('agenda').scrollIntoView() : scrollTo(0, 0));
    topo();
    requestAnimationFrame(topo);
  }
}
addEventListener('hashchange', () => route());
function render() {
  if (!dirty) fillF(base());
  pintar();
  (
    ({
      exercicio: renderEx,
      dieta: renderDiet,
      inicio: renderAg,
      perfil: renderMed,
      ajustes: renderMed,
    }) as Record<string, (() => void) | undefined>
  )[tab]?.();
  window.Jogo?.pintar({ docs, hoje: today(), save, ready });
  window.Backup?.lembrar();
  if (tab == 'perfil') renderRotina();
  if (tab == 'ajustes') pintarPreferencias();
  window.pintarRelatorio?.();
  window.Linha?.pintar({
    docs,
    hoje: today(),
    semPeso: pf().nums == 'nao',
    nomes: id => EX[id]?.n || id,
  });
  window.Sono?.pintar({
    docs,
    hoje: today(),
    prof: base(),
    save,
    ready,
    temPerfil: !!prof,
    perfil: (campos: Partial<Perfil>) => save('perfil', { ...(prof || {}), ...campos }),
  });
  window.Nomes?.pintar(base().nome);
  window.BoasVindas?.talvez({
    loaded,
    prof,
    docs,
    salvar: o => {
      if (!ready()) return;
      dirty = false;
      save('perfil', { ...base(), ...o });
      location.hash = 'inicio';
    },
  });
  window.Tutorial?.talvez({ loaded });
  const pr = base();
  window.Foco?.pintar({
    docs,
    hoje: today(),
    plano: id => window.ObjRegras?.achar(id),
    dias: pr.dias.map(Number),
    reavaliar:
      pr.prazo && pr.prazoIni ? somaD(pr.prazoIni, (pr.prazo as unknown as number) * 7) : '',
  });
  window.Objetivos?.pintar({
    docs,
    hoje: today(),
    save,
    ready,
    p: pf(),
    antes: f => precheck([], '', false, f),
  });
  $('where').textContent = {
    load: 'Carregando seus dados…',
    conta: 'Seus registros ficam na sua conta, visíveis só para você.',
    local: 'Seus registros ficam só neste navegador.',
    erro: 'Não consegui carregar seus dados. Feche e abra o app de novo.',
  }[status]!;
}
function useLocal() {
  Guardado.separarEstragado(KEY);
  const s = Guardado.lerJson<{ prof?: Perfil; docs?: Docs }>(KEY, {});
  prof = s.prof || null;
  docs = s.docs || {};
  status = 'local';
  loaded = true;
  render();
}
/* espera a página carregar, para a cópia do aparelho não disputar a internet com a abertura */
function guardarNoAparelho() {
  if (!('serviceWorker' in navigator)) return;
  const registrar = () =>
    navigator.serviceWorker
      .register('sw.js')
      .catch((e: unknown) => Erros.anotar('inicio.registrar', e));
  if (document.readyState == 'complete') registrar();
  else addEventListener('load', registrar);
}
async function boot() {
  if (!window.claude?.use) {
    if (location.protocol.startsWith('http')) {
      sample = webSample;
      sampleState = 'ok';
      guardarNoAparelho();
      navigator.storage?.persist?.();
      install();
      barra();
    } else sampleState = 'none';
    useLocal();
    renderScan();
    return;
  }
  claude.use('sample').then((s: any) => {
    sample = s;
    sampleState = s ? 'ok' : 'none';
    if (scan && !scan.items) renderScan();
  });
  const slow = setTimeout(() => {
    if (!loaded) {
      status = 'erro';
      render();
    }
  }, 10000);
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]),
    id = db && user ? await user.id() : null;
  if (!id) {
    clearTimeout(slow);
    useLocal();
    return;
  }
  col = db.collection('data/users/' + id);
  col.onSnapshot(
    (q: any) => {
      const n: Record<string, Registro> = {};
      let p = null;
      for (const s of q.docs) {
        const v = s.data();
        if (s.id == 'perfil') p = v;
        else n[s.id] = v;
      }
      if (q.metadata?.fromCache && !loaded && !q.docs.length) return;
      for (const k of new Set([...Object.keys(queue), ...Object.keys(busy)]))
        if (k == 'perfil') p = prof;
        else if (docs[k]) n[k] = docs[k];
        else delete n[k];
      docs = n;
      prof = p;
      status = 'conta';
      loaded = true;
      clearTimeout(slow);
      render();
    },
    () => {
      clearTimeout(slow);
      if (!loaded) {
        status = 'erro';
        render();
      } else toast('A conexão caiu. Reabra o app antes de anotar mais.');
    },
  );
}
let day = today();
setInterval(() => {
  if (today() != day) {
    day = today();
    dSel = mes = null;
    sel = new Date().getDay();
    render();
  } else pintar();
}, 30000);
document.addEventListener('visibilitychange', () => document.hidden || pintar());
$('dlg').addEventListener('close', () => {
  if ($('dlg').open) return;
  treinando = false;
  pintar();
});
$('heroFig').setAttribute('data-live', '');
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({
  dirty,
  form: dirty ? readF() : null,
  sel,
  menuPick,
  scan:
    scan && !scan.blob
      ? { txt: scan.txt, meal: scan.meal, items: scan.items || null, dica: scan.dica || '' }
      : null,
  y: scrollY,
}));
let begun = false;
const start = (d: any) => {
  if (begun) return;
  begun = true;
  route(1);
  if (d?.dirty && d.form) {
    dirty = true;
    fillF({ ...DEF, ...d.form });
  }
  if (d?.sel != null) sel = d.sel;
  if (d?.menuPick) menuPick = d.menuPick;
  if (d?.scan) scan = d.scan;
  render();
  renderScan();
  if (d?.y) scrollTo(0, d.y);
  requestAnimationFrame(tick);
  boot();
};
hot?.ready ? hot.ready((d: any) => start(d || {})) : start(hot?.data ?? {});
