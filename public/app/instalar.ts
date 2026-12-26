/* ---------- Instalar no celular (só fora do claude.ai) ---------- */
let ip: any = null,
  instalado = false;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  ip = e;
  install();
});
addEventListener('appinstalled', () => {
  instalado = true;
  ip = null;
  install();
  barra();
});
function install() {
  const b = $('inst');
  if (instalado || matchMedia('(display-mode:standalone)').matches || navigator.standalone) {
    b.hidden = true;
    return;
  }
  const ios = /iPhone|iPad/.test(navigator.userAgent);
  b.hidden = !ip && !ios && !/Android/.test(navigator.userAgent);
  b.innerHTML =
    '<h3>Instale no celular</h3><p>' +
    (ios
      ? 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de ' +
        'Início. Assim seus registros ficam guardados no iPhone.'
      : ip
        ? 'O app abre em tela cheia, como os outros.'
        : 'No menu do Chrome, toque em Adicionar à tela inicial.') +
    '</p>' +
    (ip ? '<div><button class="btn" id="instGo">Instalar app</button></div>' : '');
  if (ip)
    $('instGo').onclick = async () => {
      const e: any = ip;
      ip = null;
      e.prompt();
      await e.userChoice;
      b.hidden = true;
    };
}

/* Barra no navegador do celular (Android, iPhone, iPad), fora do claude.ai e de file:// */
const IK = 'passo-prato-instalar',
  IOS = () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1),
  CEL = () => IOS() || /Android/.test(navigator.userAgent);
const adiada = () => {
    try {
      const v = localStorage.getItem(IK);
      return !!v && Date.now() - Date.parse(v) < 6048e5;
    } catch {
      return false;
    }
  },
  adia = () => {
    try {
      localStorage.setItem(IK, new Date().toISOString());
    } catch {}
  };
function ajustaBarra() {
  if ($('dlg').open) return;
  const b = $('instBar'),
    on = !b.hidden;
  document.body.classList.toggle('ib', on);
  document.documentElement.style.setProperty('--ib', on ? b.offsetHeight + 'px' : '0px');
}
function barra() {
  const b = $('instBar');
  if (!b) return;
  const pode =
    !instalado &&
    !matchMedia('(display-mode:standalone)').matches &&
    !navigator.standalone &&
    CEL() &&
    /^https?:$/.test(location.protocol) &&
    !window.claude &&
    !adiada();
  $('ibMsg').hidden = true;
  $('ibGo').hidden = false;
  $('ibNo').textContent = 'Agora não';
  b.hidden = !pode;
  ajustaBarra();
}
$('ibGo').onclick = async () => {
  if (!ip) {
    $('ibMsg').textContent = IOS()
      ? 'Toque em Compartilhar e depois em Adicionar à Tela de Início.'
      : 'Abra o menu ⋮ do navegador e toque em Instalar app ou Adicionar à tela inicial.';
    $('ibMsg').hidden = false;
    $('ibGo').hidden = true;
    $('ibNo').textContent = 'Entendi';
    ajustaBarra();
    return;
  }
  const e = ip;
  ip = null;
  e.prompt();
  const r = await e.userChoice.catch(() => ({ outcome: 'dismissed' }));
  if (r.outcome == 'accepted') {
    $('instBar').hidden = true;
    ajustaBarra();
  } else {
    adia();
    barra();
  }
  install();
};
$('ibNo').onclick = () => {
  adia();
  $('instBar').hidden = true;
  ajustaBarra();
};
addEventListener('resize', ajustaBarra);
$('dlg').addEventListener('close', ajustaBarra);
