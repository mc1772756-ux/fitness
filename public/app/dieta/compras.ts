// Lista de compras da semana.
/* gramas prontos / CRU = gramas para comprar. Grão cresce na água; carne encolhe no fogo
   (rendimento do USDA Food Buying Guide; a coxa conta também o osso). */
const CRU: Record<string, number> = {
    arroz: 2.5,
    integral: 2.5,
    feijao: 2.5,
    preto: 2.5,
    fradinho: 2.5,
    lentilha: 2.5,
    grao: 2,
    macarrao: 2.2,
    frango: 0.73,
    coxa: 0.47,
    carne: 0.7,
    moida: 0.7,
    musculo: 0.61,
    porco: 0.59,
    peixe: 0.7,
    pintado: 0.7,
  },
  COM_OSSO = ['coxa'],
  UNID: Record<string, string> = {
    paof: 'unidade',
    ovo: 'unidade',
    ovof: 'unidade',
    banana: 'unidade',
    maca: 'unidade',
    laranja: 'unidade',
  },
  LIQ = ['leite'];
const rotuloCru = (k: string) =>
  COM_OSSO.includes(k) ? ' (cru, com osso)' : CRU[k] ? ' (cru)' : '';
const FORA: [RegExp, string][] = [
  [/café(?! sem)|café sem/i, 'Café'],
  [/espinafre/i, 'Espinafre'],
  [/legumes/i, 'Legumes variados'],
  [/cebolad/i, 'Cebola'],
];
/* gramas prontas de cada ingrediente e o que entra "a gosto" */
/* cada refeição tem a sua porção; sem números, diz só que há porções maiores */
const porcaoDaLinha = (f: number) => (f == 1 || pf().nums == 'nao' ? '' : `, porção ${vezes(f)}×`);
const linhaPorcoes = (f: number[]) =>
  pf().nums == 'nao' && f.some(v => v > 1) ? '<li>Porções maiores que a média</li>' : '';
function quantidades(dias: DiaCardapio[], planos: PlanoDoDia[]) {
  const gramas: Record<string, number> = {},
    fora = new Set<string>();
  const contar = (o: PratoPontuado | null, f: number) => {
    if (!o || o.fixa) return;
    Compra.somar(gramas, o.x, f);
    FORA.forEach(([re, n]) => re.test(o.x[0]) && fora.add(n));
  };
  dias.forEach((d, n) => {
    d.forEach((o, i) => contar(o, o?.marmita ?? planos[n].f[i]));
    planos[n].extras.forEach(o => contar(o, 1));
  });
  return { gramas, fora: [...fora].sort() };
}
/* quanto comprar, na medida do mercado */
function medida(k: string, g: number) {
  const mil = (v: number) => (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const peso = (v: number) => (v >= 1000 ? mil(v) + ' kg' : Math.ceil(v / 10) * 10 + ' g');
  const u = Math.ceil(g / FOOD[k][4] - 1e-6);
  if (UNID[k]) return `${u} ${u == 1 ? 'unidade' : 'unidades'}`;
  if (LIQ.includes(k)) return mil(g) + ' L';
  return peso(g / (CRU[k] || 1)) + rotuloCru(k);
}
function listar(gramas: Gramas, fora: string[], dia = today()) {
  const itens = Object.entries(gramas)
    .filter(([k]) => FOOD[k])
    .map(([k, g]) => [
      k == 'ovo' ? 'Ovos' : FOOD[k][0],
      medida(k, g) + (window.Safra?.tem(k, dia) ? ' · na safra' : ''),
    ])
    .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  const conhecidos = FORA.map(([, n]) => n);
  return [...itens, ...fora.filter(n => conhecidos.includes(n)).map(n => [n, 'a gosto'])];
}
function compras(dias: DiaCardapio[], planos: PlanoDoDia[]) {
  const { gramas, fora } = quantidades(dias, planos);
  return [...listar(gramas, fora), ...bebidasDaSemana()];
}
/* 7 dias das bebidas sugeridas; não dependem do prato, para a lista fixada não mudar */
function bebidasDaSemana(): string[][] {
  if (!window.BebidaMenu) return [];
  const p = pf(),
    qualquer = { x: [''] } as unknown as PratoPontuado;
  const nomes = DN.flatMap((_, dia) =>
    MENU.map((_, i) =>
      window.Remedios && !Remedios.faz(p, i, dia) ? null : BebidaMenu.da(p, i, qualquer),
    ),
  );
  return BebidaMenu.compra(nomes);
}
const textoLista = (titulo: string, L: string[][]) =>
  titulo + '\n' + L.map(([n, t]) => `- ${n}: ${t}`).join('\n');
let listaAtual = '';
let semSig = '',
  semMemo: (SemanaCardapio & { r: CompraGuardada | null }) | null = null;
function renderSemana() {
  const p = pf();
  if (p.care.d.renal) return;
  const sig = JSON.stringify([
    prof,
    menuPick,
    today(),
    docs.remedios,
    docs['pula-' + today()],
    Favoritos.ler(),
    Marmita.ler(),
    Troca.ler(),
    MENU.map((_, i) => window.Prato?.escolhido(i)?.x[0]),
    window.BebidaMenu?.escolhas(),
  ]);
  if (sig != semSig) {
    semSig = sig;
    semMemo = Compra.semana();
  }
  const { dias, planos, total, orc, r } = semMemo!,
    hj = new Date().getDay(),
    abertos = [...$('semDias').querySelectorAll('details[open]')].map(x => x.dataset.d);
  $('semSub').textContent =
    (r
      ? `Compra de ${CompraTela.data(r.de)} a ${CompraTela.data(r.ate)}, para uma pessoa. O ` +
        `cardápio se ajusta todo dia com os mesmos ingredientes.`
      : 'Próximos 7 dias para uma pessoa.') +
    ` Custo estimado: R$ ${R(total)} na semana.` +
    (orc
      ? total <= orc
        ? ` Cabe no seu orçamento de R$ ${R(orc)}.`
        : ` Passa do seu orçamento de R$ ${R(orc)}: foi o mais barato que ` +
          `consegui com as suas escolhas.`
      : ' Defina um orçamento no Perfil, em Comida.');
  $('semDias').innerHTML = dias
    .map((d, n) => {
      const nome = n ? DN[(hj + n) % 7] : 'hoje';
      return (
        `<details data-d="${n}"${abertos.includes(String(n)) ? ' open' : ''}>` +
        `<summary><b>${nome[0].toUpperCase() + nome.slice(1)}</b></summary>` +
        `<ul>${d
          .map((o, i) =>
            window.Remedios && !Remedios.faz(p, i, (hj + n) % 7)
              ? ''
              : `<li><b>` +
                MENU[i][0] +
                `:</b> ` +
                (o ? esc(o.x[0]) : 'sem sugestão para suas restrições') +
                (o && !o.fixa && !o.marmita ? porcaoDaLinha(planos[n].f[i]) : '') +
                `</li>`,
          )
          .join('')}` +
        `${planos[n].extras.map(e => `<li><b>Reforço:</b> ${esc(e.x[0])}</li>`).join('')}` +
        bebidasDoDia(d) +
        `${linhaPorcoes(planos[n].f)}</ul>` +
        `</details>`
      );
    })
    .join('');
  const L = r ? [...CompraTela.lista(r), ...bebidasDaSemana()] : compras(dias, planos);
  $('compraAviso').innerHTML = r ? CompraTela.avisos(semMemo!) : '';
  $('proxCompra').innerHTML = CompraTela.bloco(r);
  $('refazLista').hidden = !Compra.ativa();
  $('refazLista').textContent = 'Refazer a lista';
  $('compras').innerHTML = L.map(([n, t]) => `<li>${n}: ${t}</li>`).join('');
  $('comprasNota').textContent =
    'Quantidades e preços aproximados; variam por região e marca. ' +
    'Temperos como sal, alho e cheiro-verde não entram na conta. As bebidas não entram no custo.' +
    ' "Na safra" segue a CEAGESP, em São Paulo.';
  listaAtual = textoLista('Lista de compras (7 dias)', L);
  if (!$('listaTxt').hidden) $('listaTxt').value = listaAtual;
}
async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    toast('Lista copiada.');
  } catch {
    $('listaTxt').hidden = false;
    $('listaTxt').value = texto;
    $('listaTxt').select();
    toast('Selecione e copie a lista.');
  }
}
$('copiaLista').onclick = async () => {
  await copiarTexto(listaAtual);
  /* quem copia vai às compras: a lista para de mudar */
  Compra.fixar();
  redesenharSemana();
};
function redesenharSemana() {
  semSig = '';
  renderMenu();
}
$('compraAviso').onclick = (e: MouseEvent) => {
  const k = e.target!.closest('[data-voltou]')?.dataset.voltou;
  if (!k) return;
  Compra.voltou(k);
  redesenharSemana();
};
$('proxCompra').onclick = (e: MouseEvent) => {
  const compra = Compra.ler(),
    r = compra?.prox;
  if (!r || !e.target!.closest('[data-prox]')) return;
  Compra.gravar({ ...compra, prox: { ...r, copiada: true } });
  copiarTexto(textoLista('Próxima compra (7 dias)', CompraTela.lista(r)));
};
/* refazer troca a lista guardada: pede um segundo toque */
$('refazLista').onclick = () => {
  const b = $('refazLista');
  if (b.textContent != 'Toque de novo para refazer') {
    b.textContent = 'Toque de novo para refazer';
    return;
  }
  Compra.refazer();
  redesenharSemana();
  toast('Lista refeita a partir de hoje.');
};
