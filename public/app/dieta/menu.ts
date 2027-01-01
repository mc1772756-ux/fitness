// Cardápio de hoje na tela.
function renderMenu() {
  const p = pf(),
    c = p.care;
  window.Remedios?.render(p);
  $('menuSec').hidden = $('semSec').hidden = !!c.d.renal;
  if (c.d.renal) return;
  const protPrato = ['ovo', 'peixe', 'frango', 'carne'].filter(
    x => !window.Alergia?.texto(p, x).length,
  );
  $('ideiaProt').textContent =
    `Um quarto de proteína: ${protPrato.join(', ')} ou mais leguminosas.`;
  const why = [
    c.dm && 'diabetes',
    c.d.has && 'pressão alta',
    c.d.dislip && 'colesterol',
    c.m.glp1 && 'uso de semaglutida ou similar',
  ].filter(Boolean);
  $('menuSub').textContent =
    'Porções médias para um adulto, com valores estimados.' +
    (window.REGIOES?.nomes[p.regiao]
      ? ` Inclui pratos da região ${window.REGIOES.nomes[p.regiao]}; preços ` +
        `ajustados pela cesta básica do DIEESE (estimativa).`
      : '') +
    (why.length ? ' Dá prioridade a opções melhores para ' + why.join(', ') + '.' : '') +
    (p.dieta.length || p.evitar || Object.keys(p.food).length
      ? ' Considera seus gostos e restrições.'
      : '') +
    (window.Alergia?.tem(p)
      ? ` Sem ${Alergia.nomes(p).join(', ').toLowerCase()}: confira sempre o rótulo e ` +
        `o risco de contaminação.`
      : '') +
    (c.d.gest ? ' Sem queijo branco e ricota. Outro queijo ou leite, só se for pasteurizado.' : '');
  Compra.virar();
  const hoje = planoHoje(),
    rem = window.Remedios?.analise(p, true),
    menos = descontoHoje(hoje.f);
  $('menu').innerHTML = MENU.map(([n], i) => {
    if (window.Remedios && !Remedios.faz(p, i)) return '';
    if (window.Remedios?.puladas().includes(i))
      return (
        `<article><h3>${n}</h3><p class="dim">Você não vai comer esta hoje.</p>` +
        `<button class="link" data-volta="${i}">Desfazer</button></article>`
      );
    const [x, k, o] = pickOf(i);
    const porcao =
      x && porcaoHoje(x, o?.fixa ? 1 : fatorDe(o!, hoje.f[i]), o?.marmita ? 1 : menos[i]);
    const avisos =
      pulando === i
        ? `<div class="tip" role="alert">${Remedios.riscos(p, i)
            .map(t => `<p>${esc(t)}</p>`)
            .join('')}<div class="row"><button class="ghost" data-pula="${i}">Pular mesmo ` +
          `assim</button><button class="link" data-fica="${i}">Cancelar</button></div></div>`
        : '';
    const notas = (rem?.notas[i] || []).map(t => `<p class="tip small">${esc(t)}</p>`).join('');
    if (o?.fixa)
      return (
        `<article><h3>${n}</h3>${notas}<p>${esc(x![0])}</p>` +
        (p.nums == 'nao'
          ? ''
          : `<span class="dim">Sua refeição fixa: cerca de ${R(x![1])} kcal e ${R(x![2])} g de ` +
            `proteína (estimativa)</span>`) +
        botoesRefeicao(
          i,
          x![0],
          `<button class="link" data-pular="${i}">Não vou comer esta</button>`,
        ) +
        `${avisos}</article>`
      );
    const nomeBebida = window.BebidaMenu?.da(p, i, o),
      bebe = window.BebidaMenu?.item(nomeBebida ?? null),
      linhaBebida = nomeBebida
        ? `<div class="small bebida">Para beber: ${esc(nomeBebida.toLowerCase())}` +
          `${bebe ? `, ${BebidaMenu.ML} ml` : ''}` +
          `${bebe && p.nums != 'nao' ? ` (${R(bebe.kcal)} kcal, ${R(bebe.p)} g)` : ''} ` +
          `<button class="link" data-bebe="${i}">Trocar bebida</button></div>`
        : '';
    const favorito = !!x && Favoritos.tem(x[0]),
      coracao = x
        ? `<button class="coracao" data-fav="${i}" aria-pressed="${favorito}" ` +
          `aria-label="Prato favorito">${favorito ? '♥' : '♡'}</button>`
        : '',
      marmita = !x ? '' : o!.marmita ? Marmita.resumo(i, x) : Marmita.pergunta(i),
      botaoMarmita =
        x && !o!.marmita && Marmita.cabe(x, i) && Marmita.pedindo !== i
          ? `<button class="link" data-marmita="${i}">Marmita</button>`
          : '';
    return `<article><div class="titulo"><h3>${n}</h3>${coracao}</div>${notas}${
      x
        ? `${window.Pratos?.svg?.(x[0], x[4]) || ''}<p>${x[0]}</p>` +
          `${
            p.nums == 'nao'
              ? fatorDe(o!, hoje.f[i]) > 1 && !o!.marmita
                ? '<span class="dim">Porção maior</span> '
                : ''
              : `<span class="dim">${R(porcao!.kcal)} kcal, ${R(porcao!.p)} g de ` +
                `proteína${fatorDe(o!, hoje.f[i]) != 1 ? `, porção ${vezes(fatorDe(o!, hoje.f[i]))}×` : ''}` +
                `${menos[i] < 1 && !o!.marmita ? ', menor pelas bebidas' : ''}</span>`
          }${
            o!.falta?.length
              ? `<p class="tip small">Falta comprar: ${o!.falta.map(CompraTela.nome).join(', ')}.</p>`
              : ''
          }<span ` +
          `class="nv" data-n="${o!.pr}" style="margin:0">${PRN[o!.pr]}<span ` +
          `class="dim" style="font-weight:500">, ${CON[o!.co].toLowerCase()}</span>` +
          `</span>${window.Equipamentos?.selo(x) || ''}${
            x[6]
              ? `<details class="small preparo" data-nome="${esc(x[0])}" data-ing="${x[4]}" ` +
                `data-prep="${esc(x[6])}"><summary>Como fazer</summary><p>${Object.entries<number>(
                  x[5],
                )
                  .map(
                    ([k]) =>
                      `${FOOD[k][0]} ${gramasDe(FOOD[k][0], Math.round(porcao!.gramas(k) / 5) * 5)}`,
                  )
                  .join(', ')}.</p><p class="texto-preparo">${x[6]}</p></details>`
              : ''
          }${linhaBebida}` +
          botoesRefeicao(
            i,
            x[0],
            `${k > 1 ? `<button class="link" data-swap="${i}">Trocar</button>` : ''}` +
              `${botaoMarmita}${Troca.botao(i, x, o!)}` +
              `<button class="link" data-pular="${i}">Não vou comer esta</button>`,
          ) +
          `${Troca.html(i, x, o!)}${marmita}${avisos}`
        : '<p>Nenhuma sugestão pronta atende às suas restrições. Use a ideia do prato abaixo.</p>'
    }</article>`;
  }).join('');
  if (window.Remedios?.travado(p))
    $('menu').insertAdjacentHTML(
      'beforeend',
      '<p class="tip">Como há risco de hipoglicemia, as outras porções não aumentaram.</p>',
    );
  $('reforco').innerHTML = hoje.extras.length
    ? `<h3>${p.nums == 'nao' ? 'Reforço do dia' : 'Reforço para chegar à meta'}</h3>` +
      `${hoje.extras
        .map(
          (e, n) =>
            `<div class="item"><div><p>${e.x[0]}</p>` +
            (p.nums == 'nao'
              ? ''
              : `<span class="dim">${e.x[1]} kcal, ${e.x[2]} g de proteína</span>`) +
            `</div><button class="ghost" ` +
            `data-extra="${n}">Comi isso</button></div>`,
        )
        .join('')}`
    : '';
  window.Despensa?.render();
  window.Equipamentos?.render();
  window.Tematicas?.render();
  renderSemana();
}
