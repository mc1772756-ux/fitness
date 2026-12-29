/* Comer fora ou pedir: escolhe o lugar, vê o que rende mais proteína e registra o que comeu. */
const Fora = (() => {
  const VISIVEIS = 4;
  let lugar: string | null = null;

  function valores(ingredientes: Record<string, number>) {
    let kcal = 0,
      p = 0;
    for (const [apelido, g] of Object.entries(ingredientes)) {
      const a = window.TABELA!.find(x => x[0] == window.FORA_DADOS.TACO[apelido])!;
      kcal += (a[1] * g) / 100;
      p += (a[2] * g) / 100;
    }
    return { kcal: Math.round(kcal / 5) * 5, p: Math.round(p) };
  }

  /* respeita vegetariano, vegano, sem lactose, sem glúten, "não como" e gravidez */
  function pode(p: Perfil, marcas: string) {
    const m = marcas.split(' ').filter(Boolean);
    const libera = Proteina.permitidos(p);
    if (m.some(k => !libera(k))) return false;
    const semGluten = p.dieta.includes('g') || /gl[uú]ten|trigo/i.test(p.evitar);
    if (semGluten && m.includes('trigo')) return false;
    return !(p.care.d.gest && m.includes('cru'));
  }

  /* "atum" no "não como" tira o sashimi de atum, que só tem a marca peixe */
  const escrito = (p: Perfil, nome: string) =>
    p.evitar
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => semAcento(s.trim()).replace(/s$/, ''))
      .some(s => s.length > 2 && semAcento(nome).includes(s));

  const taco = (apelido: string) => window.FORA_DADOS.TACO[apelido];

  function avisos(p: Perfil) {
    const c = p.care,
      a = [];
    if (c.d.gest) a.push('Na gravidez e amamentação, o app tira os pratos com peixe cru.');
    if (c.d.has || c.d.cardio || c.d.renal)
      a.push('Comida pronta costuma ter muito sal: peça molhos à parte.');
    if (c.dm) a.push('Prefira bebida sem açúcar e conte o arroz, a massa e os doces.');
    if (c.d.renal) a.push('Com doença renal, confirme as quantidades com seu nutricionista.');
    if (window.Alergia?.tem(p))
      a.push('Alergia: avise no local e confirme ingredientes e contaminação antes de pedir.');
    return a.map(t => `<p class="tip small">${esc(t)}</p>`).join('');
  }

  function sobra(p: Perfil) {
    if (p.nums == 'nao') return '';
    const G = goals();
    if (!G.kcal) return '';
    const T = sum(mealsOf(today()).flatMap(m => m[1].items));
    const falta = Math.max(0, Math.round(G.kcal - T.kcal)),
      prot = Math.max(0, Math.round(G.p - T.p));
    return `<p>Hoje ainda cabem cerca de <b>${falta} kcal</b> e faltam <b>${prot} g</b> de proteína.</p>`;
  }

  function pratos(p: Perfil, l: LugarFora) {
    return l.pratos
      .filter(
        ([nome, ing, marcas]) =>
          pode(p, marcas) &&
          !escrito(p, nome) &&
          !window.Alergia?.texto(p, nome, marcas, ...Object.keys(ing).map(taco)).length,
      )
      .map(([nome, ing]): OpcaoFora => ({ nome, ...valores(ing) }))
      .sort((a, b) => b.p / (b.kcal || 1) - a.p / (a.kcal || 1));
  }

  function render(p: Perfil) {
    const caixa = $('foraLista');
    if (!caixa) return;
    const { LUGARES } = window.FORA_DADOS;
    const l = LUGARES.find(x => x.id == lugar);
    $('foraLugares').innerHTML = LUGARES.map(
      x =>
        `<button class="ghost" data-lugar="${x.id}" aria-pressed="${x.id == lugar}">` +
        `${esc(x.nome)}</button>`,
    ).join('');
    if (!l) return (caixa.innerHTML = '');
    const lista = pratos(p, l);
    const linha = (x: OpcaoFora) =>
      `<div class="item"><div><p>${esc(x.nome)}</p>` +
      (p.nums == 'nao'
        ? ''
        : `<span class="dim small">cerca de ${x.kcal} kcal, ${x.p} g de proteína</span>`) +
      `</div><button class="ghost" data-comi="${esc(x.nome)}">Comi isso</button></div>`;
    /* os primeiros à vista; o resto abre com um toque */
    const resto = lista.slice(VISIVEIS);
    caixa.innerHTML =
      sobra(p) +
      `<p class="small">${esc(l.dica)}</p>` +
      avisos(p) +
      (lista.length
        ? lista.slice(0, VISIVEIS).map(linha).join('') +
          (resto.length
            ? `<details><summary>Ver mais ${resto.length}</summary>` +
              resto.map(linha).join('') +
              '</details>'
            : '') +
          `<p class="dim small">Do que rende mais proteína para o que rende menos. Estimativa ` +
          `pela TACO; o peso muda de um lugar para outro.</p>`
        : '<p>Nenhum prato daqui atende às suas restrições.</p>');
  }

  $('foraSec').onclick = e => {
    const b = e.target!.closest('button');
    if (!b) return;
    if (b.dataset.lugar) {
      lugar = b.dataset.lugar == lugar ? null : b.dataset.lugar;
      return render(pf());
    }
    if (!b.dataset.comi || !ready()) return;
    const l = window.FORA_DADOS.LUGARES.find(x => x.id == lugar)!;
    const [nome, ing] = l.pratos.find(x => x[0] == b.dataset.comi)!;
    addMeal('Comer fora', [{ n: nome, ...valores(ing), q: 1 }]);
  };

  return { render, valores, pode };
})();
window.Fora = Fora;
