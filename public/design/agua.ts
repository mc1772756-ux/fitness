// Água em uma linha, com a garrafa própria de quem leva uma para o trabalho ou a faculdade.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const aside = $('waterTxt').parentElement!;
  const linha = $('wPlus').parentElement!;
  aside.id = 'aguaS';
  $('cups').hidden = true;
  $('wPlus').textContent = '+ copo';
  $('wMinus').textContent = '−';
  $('wMinus').setAttribute('aria-label', 'Desfazer a última água');

  const garrafa = document.createElement('button');
  garrafa.type = 'button';
  garrafa.id = 'wGarrafa';
  garrafa.className = 'ghost';
  $('wPlus').after(garrafa);

  const minha = document.createElement('details');
  minha.id = 'minhaGarrafa';
  minha.innerHTML =
    '<summary>Minha garrafa</summary><div class="row"><label>Quantos ml cabem?' +
    '<input id="garrafaMl" inputmode="numeric" maxlength="4" autocomplete="off"></label>' +
    '<button type="button" class="ghost" id="garrafaOk">Salvar</button>' +
    '<button type="button" class="link" id="garrafaSem">Não uso</button></div>';
  aside.append(minha);

  const ml = () => +Design.ler('garrafa') || 0;
  function guardar(v: number | '') {
    Design.gravar('garrafa', String(v));
    minha.open = false;
    pintar();
  }
  $('garrafaOk').onclick = () => {
    const v = Math.round(+$('garrafaMl').value.replace(',', '.'));
    if (!(v >= 100 && v <= 5000)) return toast('Use de 100 a 5000 ml.');
    guardar(v);
  };
  $('garrafaSem').onclick = () => guardar('');
  tocoUnico(garrafa, () => water(Agua.copos(ml())));

  // no horário de um compromisso de "Minha rotina", a garrafa vem primeiro
  function ocupadoAgora() {
    if (!window.Rotina) return false;
    const agora = new Date();
    const min = agora.getHours() * 60 + agora.getMinutes();
    return Rotina.ocupado(pf().compromissos, agora.getDay()).some(
      ([a, b]: number[]) => min >= a && min < b,
    );
  }

  function pintar() {
    const n = docs['agua-' + today()]?.n || 0;
    const meta = goals().water || 0;
    $('waterTxt').textContent =
      `${Agua.mostrar(n)}${meta ? ` de ${meta}` : ''} ${(meta || n) == 1 ? 'copo' : 'copos'}`;
    const v = ml();
    garrafa.hidden = !v;
    garrafa.textContent = `+ garrafa (${v} ml)`;
    const naHora = !!v && ocupadoAgora();
    garrafa.className = naHora ? 'btn' : 'ghost';
    $('wPlus').className = naHora ? 'ghost' : 'btn';
    linha.classList.toggle('garrafa-primeiro', naHora);
    if (document.activeElement !== $('garrafaMl')) $('garrafaMl').value = v || '';
  }
  Design.aoPintar(pintar);
})();
