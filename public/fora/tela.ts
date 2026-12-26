/* Comer fora ou pedir: escolhe o lugar, vê o que rende mais proteína e registra o que comeu. */
const Fora: any = (() => {
  const VISIVEIS = 4;
  let lugar: any = null;

  function valores(ingredientes: any) {
    let kcal = 0,
      p = 0;
    for (const [apelido, g] of Object.entries<number>(ingredientes)) {
      const a = window.TABELA.find((x: any) => x[0] == window.FORA_DADOS.TACO[apelido]);
      kcal += (a[1] * g) / 100;
      p += (a[2] * g) / 100;
    }
    return { kcal: Math.round(kcal / 5) * 5, p: Math.round(p) };
  }

  /* respeita vegetariano, vegano, sem lactose, sem glúten, "não como" e gravidez */
  function pode(p: Perfil, marcas: string) {
    const m = marcas.split(' ').filter(Boolean);
    const libera = Proteina.permitidos(p);
    if (m.some((k: any) => !libera(k))) return false;
    const semGluten = p.dieta.includes('g') || /gl[uú]ten|trigo/i.test(p.evitar);
    if (semGluten && m.includes('trigo')) return false;
    return !(p.care.d.gest && m.includes('cru'));
  }

  /* "atum" no "não como" tira o sashimi de atum, que só tem a marca peixe */
  const escrito = (p: Perfil, nome: any) =>
    p.evitar
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map((s: any) => semAcento(s.trim()).replace(/s$/, ''))
      .some((s: any) => s.length > 2 && semAcento(nome).includes(s));

  function avisos(p: Perfil) {
    const c = p.care,
      a = [];
    if (c.d.gest) a.push('Na gravidez e amamentação, o app tira os pratos com peixe cru.');
    if (c.d.has || c.d.cardio || c.d.renal)
      a.push('Comida pronta costuma ter muito sal: peça molhos à parte.');
    if (c.dm) a.push('Prefira bebida sem açúcar e conte o arroz, a massa e os doces.');
    if (c.d.renal) a.push('Com doença renal, confirme as quantidades com seu nutricionista.');
    if (p.evitar) a.push('Se tiver alergia, confirme os ingredientes no local.');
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

  function pratos(p: Perfil, l: any) {
    return l.pratos
      .filter(([nome, , marcas]: any) => pode(p, marcas) && !escrito(p, nome))
      .map(([nome, ing]: any) => ({ nome, ...valores(ing) }))
      .sort((a: any, b: any) => b.p / (b.kcal || 1) - a.p / (a.kcal || 1));
  }

  function render(p: Perfil) {
    const caixa = $('foraLista');
    if (!caixa) return;
    const { LUGARES } = window.FORA_DADOS;
    const l: any = LUGARES.find((x: any) => x.id == lugar);
    $('foraLugares').innerHTML = LUGARES.map(
      (x: any) =>
        `<button class="ghost" data-lugar="${x.id}" aria-pressed="${x.id == lugar}">` +
        `${esc(x.nome)}</button>`,
    ).join('');
    if (!l) return (caixa.innerHTML = '');
    const lista = pratos(p, l);
    const linha = (x: any) =>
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

  $('foraSec').onclick = (e: any) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.lugar) {
      lugar = b.dataset.lugar == lugar ? null : b.dataset.lugar;
      return render(pf());
    }
    if (!b.dataset.comi || !ready()) return;
    const l: any = window.FORA_DADOS.LUGARES.find((x: any) => x.id == lugar);
    const [nome, ing] = l.pratos.find((x: any) => x[0] == b.dataset.comi);
    addMeal('Comer fora', [{ n: nome, ...valores(ing), q: 1 }]);
  };

  return { render, valores, pode };
})();
window.Fora = Fora;
