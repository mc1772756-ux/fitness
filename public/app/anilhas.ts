/* ---------- Que anilhas colocar ---------- */
/* O peso total vira barra mais anilhas de cada lado. Só na academia. */
(() => {
  const ANILHAS = [25, 20, 15, 10, 5, 2.5, 1.25];
  /* exercícios que também se fazem com barra; no leg press entram só as anilhas */
  const COM_BARRA = (
    'terra romeno terrasumo bomdiapeso supino supinofechado remada remadaaberta ' +
    'remadapalmas remadaalta desenvolvimento desenvsentado agachafrente rosca testa pontepeso'
  ).split(' ');
  const BARRAS = [20, 15, 10];
  const CHAVE = 'passo-prato-barra';
  const kg = (n: number) => String(n).replace('.', ',');

  function montar(total: number, barra: number) {
    let resta = (total - barra) / 2;
    if (!(total > 0) || resta < 0) return null;
    const lado: number[] = [];
    for (const a of ANILHAS)
      while (resta >= a - 0.001) {
        lado.push(a);
        resta -= a;
      }
    return { lado, total: barra + 2 * lado.reduce((s, a) => s + a, 0) };
  }

  function texto(total: number, barra: number) {
    const m = montar(total, barra);
    if (!m) return `Menos que a barra de ${kg(barra)} kg. Use halteres.`;
    const lado = m.lado.map(kg).join(' + ');
    let fim: string;
    if (!barra) fim = lado ? `${lado} kg de cada lado` : 'sem anilhas';
    else if (!lado) fim = `só a barra de ${kg(barra)} kg`;
    else fim = `barra de ${kg(barra)} + ${lado} de cada lado`;
    if (Math.abs(m.total - total) > 0.001) return `Dá ${kg(m.total)} kg: ${fim}`;
    return fim.charAt(0).toUpperCase() + fim.slice(1);
  }

  const serve = (id: string) => id == 'legpress' || COM_BARRA.includes(id);

  function caixa(id: string, onde: Element) {
    if (!serve(id) || window.Anilhas!.lugar() != 'academia') return;
    const prensa = id == 'legpress';
    const salva = +(Guardado.ler(CHAVE) || 20);
    const d = document.createElement('details');
    d.id = 'anilhas';
    d.innerHTML =
      `<summary>Que anilhas colocar?</summary><div class="two">` +
      `<label>Peso total (kg)<input id="anTotal" inputmode="decimal" autocomplete="off"></label>` +
      (prensa
        ? ''
        : `<label>Barra<select id="anBarra">${BARRAS.map(
            b => `<option value="${b}"${b == salva ? ' selected' : ''}>${b} kg</option>`,
          ).join('')}</select></label>`) +
      `</div><p id="anTxt" role="status"></p>`;
    onde.append(d);
    const total = d.querySelector<HTMLInputElement>('#anTotal')!,
      barra = d.querySelector<HTMLSelectElement>('#anBarra'),
      saida = d.querySelector<HTMLElement>('#anTxt')!;
    const pintar = () => {
      const t = +total.value.replace(',', '.'),
        b = barra ? +barra.value : 0;
      saida.textContent = t > 0 ? texto(t, b) : '';
    };
    /* começa com o peso da série, se ele der para montar na barra */
    const campo = onde.querySelector<HTMLInputElement>('#sKg');
    const daSerie = () => {
      const v = +(campo?.value || '').replace(',', '.');
      total.value = v > 0 && v >= (barra ? +barra.value : 0) ? campo!.value : '';
      pintar();
    };
    campo?.addEventListener('input', daSerie);
    total.oninput = pintar;
    if (barra)
      barra.onchange = () => {
        Guardado.gravar(CHAVE, barra.value);
        pintar();
      };
    daSerie();
  }

  window.Anilhas = { montar, texto, caixa, lugar: () => onde(sel) };
})();
