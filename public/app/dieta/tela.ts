/* ---------- Dieta ---------- */
function goals() {
  const p = pf(),
    w = +p.peso,
    h = +p.altura,
    a = +p.idade;
  if (!prof || !w || !h || !a) return { why: 'Preencha seu perfil para ter metas.' };
  const water = p.care.noWater ? 0 : clamp(Math.round((w * 35) / 250), 6, 14),
    glp = p.care.m.glp1;
  if (p.care.noGoal) return { why: p.care.noGoal };
  if (a < 18) return { water, why: 'Antes dos 18 anos, não calculamos meta de calorias.' };
  if (p.nums == 'nao') return { water };
  const bmi = w / (h / 100) ** 2,
    bmr = 10 * w + 6.25 * h - 5 * a + (p.sexo == 'm' ? 5 : -161),
    semana = window.Energia && p.trab ? gastoSemana(p) : 0,
    antigo = [1.4, 1.5, 1.6][L[p.nivel]],
    atividade = window.Energia?.fator({ trabalho: p.trab, antigo, semana, bmr }) ?? antigo,
    tdee = bmr * atividade;
  let f = window.Foco?.fator(p) ?? { emagrecer: 0.85, saude: 1, musculo: 1.1 }[p.obj],
    why = p.sug ? 'Metas sugeridas para ' + ON[p.obj] : 'Metas diárias aproximadas';
  if (p.obj == 'emagrecer' && bmi < 20) {
    f = 1;
    why = 'Seu peso já é adequado para a altura: meta de manutenção.';
  }
  /* com obesidade, ganhar músculo não pede sobra de calorias */
  if (p.obj == 'musculo' && bmi >= 30) {
    f = 1;
    why = 'Para ganhar músculo com o seu peso, a meta é de manutenção, com mais proteína.';
  }
  if (bmi < 18.5) {
    f = 1.1;
    why = 'Peso abaixo do recomendado: vale conversar com um nutricionista.';
  }
  const ref = Math.min(w, 25 * (h / 100) ** 2),
    /* com semaglutida ou similar, piso de proteína para poupar músculo */
    piso = Math.round(clamp(ref * 1.4, Math.min(80, ref * 1.6), 120) / 5) * 5;
  if (p.meta != 'eu' && glp && p.care.noDef)
    return {
      p: piso,
      water,
      why:
        'Com esses remédios juntos, combine as calorias com seu médico. ' +
        'Mantenha a proteína e não pule refeições.',
    };
  if (p.meta == 'eu')
    return {
      kcal: +p.mkcal,
      p: glp ? Math.max(+p.mprot, piso) : +p.mprot,
      water: p.care.noWater ? 0 : +p.magua || water,
      why:
        'Metas definidas por você' +
        [
          p.care.noDef
            ? 'Com insulina ou sulfonilureia, combine qualquer redução de calorias com seu médico.'
            : '',
          glp ? 'Com esse remédio, não pule refeições e mantenha a proteína.' : '',
          glp && +p.mprot < piso ? `Subimos a proteína para o mínimo de ${piso} g.` : '',
        ]
          .filter(Boolean)
          .map(x => '. ' + x.replace(/\.$/, ''))
          .join(''),
    };
  if (p.care.noDef && f < 1) {
    f = 1;
    why =
      'Meta de manutenção. Com insulina ou sulfonilureia, combine a ' +
      'redução de calorias com seu médico.';
  }
  if (glp && f <= 1) why = 'Tente chegar a estes valores, mesmo com pouca fome.';
  const minimo = glp ? (p.sexo == 'm' ? 1800 : 1200) : p.sexo == 'm' ? 1500 : 1200,
    guardado = (window.Energia && podeAjustar(p) && Energia.atual(p.ajuste, p.obj, f)) || 0,
    /* aos 65+ nenhum corte guardado vale */
    ajuste = +p.idade >= 65 ? Math.max(0, guardado) : guardado,
    kcal = Math.round(Math.max(tdee * f + ajuste, minimo) / 50) * 50,
    pr = glp ? piso : Math.round((ref * (p.obj == 'saude' ? 1.2 : 1.6)) / 5) * 5;
  /* se o mínimo de calorias anulou o ajuste, não dizer que ele está incluído */
  if (ajuste && tdee * f + ajuste >= minimo)
    why += `. Inclui ${ajuste > 0 ? '+' : '−'}${Math.abs(ajuste)} kcal pelo seu peso`;
  const gasto = {
    repouso: Math.round(bmr),
    total: Math.round(tdee),
    treino: p.trab ? Math.round(semana / 7) : 0,
    trabalho: !!p.trab,
    piso: minimo,
    f,
  };
  return { kcal, p: pr, water, why: why.replace(/\.\./g, '.'), gasto };
}
const sum = (it: ItemRefeicao[]) =>
  it.reduce(
    (s, x) => {
      for (const k of ['kcal', 'p'] as const) s[k] += x[k] * (x.q ?? 1);
      return s;
    },
    { kcal: 0, p: 0 },
  );
const R = (v: number) => Math.round(v).toLocaleString('pt-BR');
function renderDiet() {
  const G = goals(),
    d = today(),
    ms = mealsOf(d),
    T = sum(ms.flatMap(m => m[1].items)),
    hide = pf().nums == 'nao';
  $('goalNote').textContent = G.why || '';
  /* quem já usava o app ainda não respondeu sobre alergia */
  $('alergiaPergunta').hidden = !prof || !!prof.temAlergia;
  window.Proteina?.render(G);
  window.Suplementos?.render();
  const falta =
    hide || pf().care.d.renal ? '' : (window.Falta?.texto(G, T, Proteina.permitidos(pf())) ?? '');
  $('falta').hidden = !falta;
  $('falta').textContent = falta;
  window.Fora?.render(pf());
  renderGasto(G);
  const C = pf().care;
  careBox('careF', C.F, 'Cuidados na sua alimentação');
  $('nut').hidden = hide;
  $('nutSrc').hidden = !(!hide && G.p && pf().meta != 'eu');
  $('nut').innerHTML = [['Calorias', 'kcal', 'kcal'] as const, ['Proteína', 'p', 'g'] as const]
    .map(
      ([n, k, u]) =>
        `<div><span>${n}<span style="margin:0"><b>${R(T[k])}</b>&nbsp;` +
        `${G[k] ? 'de ' + R(G[k]) + ' ' : ''}${u}</span></span>` +
        `${
          G[k]
            ? `<div class="bar"><i style="width:` +
              `${clamp((T[k] / G[k]) * 100, 0, 100)}%"></i></div>`
            : ''
        }</div>`,
    )
    .join('');
  $('meals').innerHTML = ms.length
    ? ms
        .map(([id, m]) => {
          const s = sum(m.items);
          return (
            `<div class="item segura"><div><h3>${esc(m.name)}` +
            `${m.vez == 0.5 ? ' (metade)' : m.vez == 2 ? ' (dobro)' : ''}</h3><span class="dim">` +
            `${esc(m.items.map((x: ItemRefeicao) => x.n).join(', '))}</span></div><div ` +
            `class="row" style="flex-wrap:nowrap;gap:8px">` +
            `${hide ? '' : `<b>${R(s.kcal)} kcal</b>`}<button class="x" ` +
            `data-del="${esc(id)}" aria-label="Remover ${esc(m.name)}">×</button>` +
            `</div></div>`
          );
        })
        .join('')
    : '<p style="margin-top:10px">Nenhuma refeição anotada. Fotografe o ' +
      'próximo prato ou use uma sugestão do cardápio abaixo.</p>';
  const n = Agua.doDia(docs, d),
    g = G.water || 0;
  $('waterTxt').textContent =
    `${Agua.mostrar(n)} ${n == 1 ? 'copo' : 'copos'} de 250 ml${g ? `, de uma meta de ${g}` : ''}.`;
  $('cups').innerHTML = Array.from(
    { length: Math.ceil(Math.max(g, n)) },
    (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`,
  ).join('');
  $('wMinus').hidden = !docs['agua-' + d]?.n;
  window.Repetir?.render({ docs, hide, esc, R, sum, ready, addMeal });
  renderMenu();
}
$('meals').onclick = (e: MouseEvent) => {
  const id = e.target!.closest('[data-del]')?.dataset.del;
  if (!id || !ready()) return;
  const m = docs[id];
  save(id, null);
  toast('Refeição removida.', 'Desfazer', () => save(id, m));
};
$('alergiaNao').onclick = () => {
  if (ready()) save('perfil', { ...prof, temAlergia: 'nao' });
};
$('alergiaSim').onclick = () => {
  location.hash = 'perfil';
  setTimeout(() => {
    const campo = $('temAlergia-sim');
    for (let d = campo.closest('details'); d; d = d.parentElement!.closest('details'))
      d.open = true;
    campo.focus();
  });
};
const water = (x: number) => {
  if (!ready()) return;
  const k = 'agua-' + today(),
    agua = Agua.somar(docs[k], x);
  save(k, agua.n ? { type: 'agua', date: today(), ...agua } : null);
};
tocoUnico($('wPlus'), () => water(1));
$('wMinus').onclick = () => water(-1);
