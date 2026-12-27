/* ---------- Ajustes do treino: vibração e descanso entre as séries ---------- */
const vibraLigada = () => Guardado.ler('passo-prato-vibra') !== '0';
function vibrar(padrao: number | number[]) {
  if (vibraLigada()) navigator.vibrate?.(padrao);
}
window.Vibrar = vibrar;

/* Segundos somados ao descanso normal. A faixa de 45 s a 2 min segue a diretriz de
   progressão do ACSM (2009), mostrada nas fontes do Perfil. */
const DESCANSO: Record<string, number> = { curto: -15, normal: 0, longo: 30 };
const escolhaDescanso = () => {
  const v = Guardado.ler('passo-prato-descanso') || '';
  return v in DESCANSO ? v : 'normal';
};
/* sem as respostas de saúde, com pressão, coração, gravidez, risco de glicemia baixa,
   betabloqueador ou 65+, não se encurta */
const podeEncurtar = (p: ReturnType<typeof pf>) =>
  !p.pend &&
  !p.care.d.has &&
  !p.care.d.cardio &&
  !p.care.d.gest &&
  !p.care.hipo &&
  !p.care.m.betab &&
  !(+p.idade >= 65);
function descansoEscolhido(normal: number, p: ReturnType<typeof pf>) {
  const v = escolhaDescanso();
  if (v == 'curto' && !podeEncurtar(p)) return normal;
  return Math.max(45, normal + DESCANSO[v]);
}

/* Marca as opções e diz quanto vale o descanso de agora */
function pintarPreferencias() {
  const vibra = 'vibrate' in navigator;
  $('vibraBox').hidden = !vibra;
  $('vibraNao').hidden = vibra;
  $('vibraOn').checked = vibraLigada();
  const pode = podeEncurtar(pf());
  const curto = $('descanso').querySelector<HTMLInputElement>('[value="curto"]')!;
  curto.disabled = !pode;
  curto.closest('label')!.hidden = !pode;
  const v = escolhaDescanso();
  $('descanso').querySelector<HTMLInputElement>(
    `[value="${pode || v != 'curto' ? v : 'normal'}"]`,
  )!.checked = true;
  $('descansoT').textContent =
    `Hoje: ${dose().rest} segundos.` +
    (pode ? '' : ' O descanso curto não aparece para o seu perfil, por segurança.');
}
$('vibraOn').onchange = (e: Event) => {
  Guardado.gravar('passo-prato-vibra', e.target!.checked ? '1' : '0');
  vibrar(80);
};
$('descanso').onchange = (e: Event) => {
  Guardado.gravar('passo-prato-descanso', e.target!.value);
  pintarPreferencias();
};
