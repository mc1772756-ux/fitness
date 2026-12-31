// Botões do cardápio: pular, favoritar, marmita e anotar.
/* quem tem risco ao ficar sem comer lê o aviso e confirma */
let pulando: number | null = null;
function pularClique(b: HTMLElement, i: number) {
  const pede = b.dataset.pular !== undefined && Remedios.riscos(pf(), i).length;
  pulando = pede ? i : null;
  if (pede || b.dataset.fica !== undefined) return renderMenu();
  Remedios.pular(i, b.dataset.volta === undefined);
}
$('menu').onclick = (e: MouseEvent) => {
  const b = e.target!.closest('button');
  if (!b) return;
  if (b.dataset.mais) return abrirMais(b);
  if (b.dataset.swap) {
    const i = +b.dataset.swap;
    window.Prato?.soltar(i);
    menuPick[i]++;
    renderMenu();
    $('menu').querySelector(`[data-swap="${b.dataset.swap}"]`)?.focus();
    return;
  }
  if (b.dataset.bebe) {
    const i = +b.dataset.bebe;
    BebidaMenu.trocar(pf(), i, BebidaMenu.da(pf(), i, pickOf(i)[2])!);
    redesenharSemana();
    $('menu').querySelector(`[data-bebe="${i}"]`)?.focus();
    return;
  }
  const alvo = b.dataset.pular ?? b.dataset.pula ?? b.dataset.volta ?? b.dataset.fica;
  if (alvo !== undefined) return pularClique(b, +alvo);
  if (b.dataset.fav) return favoritar(+b.dataset.fav);
  if (Troca.clique(b)) return;
  if (b.dataset.marmita || b.dataset.dias || b.dataset.desfaz) return marmitaClique(b);
  /* outros botões do cardápio, como o da medida caseira, não anotam refeição */
  if (b.dataset.eat === undefined) return;
  const i = +b.dataset.eat;
  if (!ready()) return;
  const [x, , o] = pickOf(i),
    feita = b.classList.contains('feito') && anotada(i, x![0]);
  /* segundo toque em "Anotado" desfaz; o aviso permite voltar se foi sem querer */
  if (feita) {
    const antes = docs[feita]!;
    save(feita, null);
    return toast('Refeição tirada.', 'Desfazer', () => save(feita, antes));
  }
  const f = planoHoje().f,
    q = o ? fatorDe(o, f) : f,
    /* a fixa e a marmita não mudam; as outras levam o desconto das bebidas */
    v = porcaoHoje(x!, q, o?.fixa || o?.marmita ? 1 : descontoHoje(q)[i]);
  const bebe = bebidaDe(i, o);
  const itens = [{ n: x![0], kcal: v.kcal / q, p: v.p / q, q }, ...(bebe ? [bebe] : [])];
  /* a confirmação é o próprio botão: sem aviso */
  addMeal(MENU[i][0], itens, true, true);
};
/* o coração não troca o que já está na tela */
function favoritar(i: number) {
  const nome = pickOf(i)[0]?.[0];
  if (!nome) return;
  const antes = Prato.atuais();
  const ligou = Favoritos.alternar(nome);
  Prato.manter(antes, -1);
  redesenharSemana();
  $('menu').querySelector(`[data-fav="${i}"]`)?.focus();
  if (ligou)
    toast(
      Compra.ativa()
        ? 'Favorito salvo. Aparece mais a partir da próxima lista de compras.'
        : 'Favorito salvo. Vai aparecer mais vezes.',
    );
}
function marmitaClique(b: HTMLElement) {
  if (b.dataset.marmita) {
    const i = +b.dataset.marmita;
    Marmita.pedindo = Marmita.pedindo === i ? null : i;
    return renderMenu();
  }
  if (b.dataset.desfaz) {
    Marmita.mudar(+b.dataset.desfaz, null);
    redesenharSemana();
    return toast('Marmita cancelada. A lista de compras foi refeita.');
  }
  const i = +b.dataset.i!,
    nome = pickOf(i)[0]?.[0];
  if (!nome) return;
  /* a porção da marmita é a de hoje e fica igual em todos os potes */
  Marmita.criar(i, nome, +b.dataset.dias!, planoHoje().f);
  redesenharSemana();
  toast('Marmita criada. A lista de compras foi refeita.');
}
$('reforco').onclick = (e: MouseEvent) => {
  const n = e.target!.closest('[data-extra]')?.dataset.extra;
  if (n === undefined || !ready()) return;
  const x = planoHoje().extras[+n].x;
  addMeal('Reforço', [{ n: x[0], kcal: x[1], p: x[2], q: 1 }]);
};
// doCardapio: veio do "Comi isso" e conta no gráfico da dieta
function addMeal(
  name: string,
  items: ItemRefeicao[],
  calado = false,
  doCardapio = false,
  dia = today(),
) {
  const id = 'ref-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  save(id, {
    type: 'meal',
    date: dia,
    at: Date.now(),
    name,
    items,
    ...(doCardapio ? { card: 1 } : {}),
  });
  if (!calado) toast(name + ': refeição salva.', 'Desfazer', () => save(id, null));
  return id;
}
{
  const lf = (x: number, y: number, r: number, c: string) =>
      `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 -23C17 ` +
      `-15 17 12 0 23C-17 12 -17 -15 0 -23Z" fill="${c}"/><path ` +
      `transform="translate(${x} ${y}) rotate(${r})" d="M0 -16V20" ` +
      `stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`,
    tm = (x: number, y: number) =>
      `<circle cx="${x}" cy="${y}" r="14" fill="#d9322b"/><circle cx="${x}" cy="` +
      `${y}" r="10" fill="#f2695c"/><path d="M${x - 7} ${y}h14M${x} ` +
      `${y - 7}v14" stroke="#d9322b" stroke-width="3"/>`;
  let rice = '',
    bean = '';
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 4.9;
    rice +=
      `<ellipse cx="${(237 + r * Math.cos(a)).toFixed(1)}" cy="` +
      `${(74 + r * Math.sin(a) * 0.85).toFixed(1)}" rx="5" ry="2.200" ` +
      `fill="${i % 3 ? '#fffdf4' : '#ece2c8'}" stroke="#d8caa4" ` +
      `stroke-width=".5" transform="rotate(${(i * 47) % 180} ` +
      `${(237 + r * Math.cos(a)).toFixed(1)} ` +
      `${(74 + r * Math.sin(a) * 0.85).toFixed(1)})"/>`;
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 5.6;
    bean +=
      `<ellipse cx="${(259 + r * Math.cos(a)).toFixed(1)}" cy="` +
      `${(95 + r * Math.sin(a) * 0.7).toFixed(1)}" rx="5.500" ry="3.800" ` +
      `fill="${i % 2 ? '#6b2a1c' : '#84392a'}" transform="rotate(` +
      `${(i * 61) % 180} ${(259 + r * Math.cos(a)).toFixed(1)} ` +
      `${(95 + r * Math.sin(a) * 0.7).toFixed(1)})"/>`;
  }
  $('plate').innerHTML =
    `<circle cx="200" cy="115" r="108" fill="#fff"/><circle cx="200" ` +
    `cy="115" r="107" fill="none" stroke="#0d0f14" stroke-width="2"/>` +
    `<circle cx="200" cy="115" r="88" fill="none" stroke="#0d0f14" ` +
    `stroke-width="1.500"/><g stroke="#0d0f14" stroke-width="1.400">` +
    lf(150, 72, -30, '#2f9e58') +
    lf(174, 62, 15, '#1f7a48') +
    lf(132, 105, -75, '#46b56c') +
    lf(160, 104, 40, '#2f9e58') +
    lf(136, 140, -120, '#1f7a48') +
    lf(166, 146, 20, '#46b56c') +
    lf(155, 174, 60, '#2f9e58') +
    tm(182, 96) +
    tm(146, 122) +
    tm(180, 172) +
    [
      [176, 122],
      [186, 134],
      [160, 162],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="8" fill="#ff8a1f"/><circle cx="${x}" cy="` +
          `${y}" r="4" fill="#ffb066"/>`,
      )
      .join('') +
    rice +
    bean +
    (`<path d="M212 140C222 124 252 124 268 134C284 144 278 172 258 ` +
      `180C238 188 212 184 208 168C205 157 206 150 212 140Z" ` +
      `fill="#fffdf6" stroke="#e5dcc6" stroke-width="2"/><circle cx="240" ` +
      `cy="154" r="15" fill="#ffb400"/><circle cx="235" cy="149" r="4" ` +
      `fill="#ffe08a" stroke="none"/></g>`) +
    (`<g fill="currentColor" font-family="Archivo,sans-serif" ` +
      `font-weight="700" font-size="17"><text x="4" y="106">Metade</text>` +
      `<text x="4" y="125" font-size="14">verduras e</text><text x="4" ` +
      `y="141" font-size="14">legumes</text><text x="318" y="62">Um ` +
      `quarto</text><text x="318" y="80" font-size="14">arroz e ` +
      `feijão</text><text x="318" y="164">Um quarto</text><text x="318" ` +
      `y="182" font-size="14">proteína</text></g>`);
}
