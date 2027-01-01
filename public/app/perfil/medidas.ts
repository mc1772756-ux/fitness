/* ---------- Medidas, resumo e exclusão ---------- */
const MK: Record<string, string[]> = {
    peso: ['Peso', 'kg'],
    pa: ['Pressão', 'mmHg'],
    gli: ['Glicemia', 'mg/dL'],
    cintura: ['Cintura', 'cm'],
  },
  meds = () =>
    Object.entries(docs)
      .filter(([, v]) => v.type == 'med')
      .sort((a, b) => b[1].at! - a[1].at!),
  mv = (v: Registro) =>
    (v.b ? v.a + ' por ' + v.b : String(v.a).replace('.', ',')) + ' ' + MK[v.k][1],
  /* o ano só aparece quando não é o atual */
  br = (d: string) => {
    const [a, m, dia] = d.split('-');
    return a == today().slice(0, 4) ? `${dia}/${m}` : `${dia}/${m}/${a}`;
  };
/* Pressão e glicemia só aparecem para quem o perfil indica ou já tem registro. */
const PEDE_MEDIDA: Record<string, { doe: string[]; rem: string[] }> = {
  pa: { doe: ['has', 'cardio', 'renal', 'gest', 'dm1', 'dm2'], rem: ['antih', 'betab', 'diur'] },
  gli: { doe: ['predm', 'dm1', 'dm2'], rem: ['insulina', 'sulf', 'metf', 'sglt2'] },
};
function pedeMedida(k: string) {
  const r = PEDE_MEDIDA[k];
  if (!r) return true;
  const { d, m } = pf().care;
  return r.doe.some(x => d[x]) || r.rem.some(x => m[x]) || meds().some(([, v]) => v.k == k);
}
/* Refaz a lista só quando muda (esconder <option> não funciona no iPhone). */
function opcoesMedida() {
  const chaves = Object.keys(MK).filter(pedeMedida),
    atual = $('mk').value;
  if ([...$('mk').options].map(o => o.value).join() == chaves.join()) return;
  $('mk').innerHTML = chaves
    .map(k => `<option value="${k}">${MK[k][0]} (${MK[k][1]})</option>`)
    .join('');
  $('mk').value = chaves.includes(atual) ? atual : 'peso';
  $('mk').onchange?.();
}
function renderMed() {
  opcoesMedida();
  const nd = doadas().length;
  $('doaBox').hidden = !nd;
  $('doaT').textContent = `Você doou ${nd} ${nd == 1 ? 'foto' : 'fotos'} para treinar a IA do app.`;
  $('mList').innerHTML = meds()
    .slice(0, 12)
    .map(
      ([id, v]) =>
        `<div class="item"><div><b>${MK[v.k]?.[0]}</b> <span class="dim">` +
        `${br(v.date!)}</span><br>${esc(mv(v))}</div><button class="x" ` +
        `data-md="${esc(id)}" aria-label="Remover medida">×</button></div>`,
    )
    .join('');
  $('privT').textContent =
    status == 'local'
      ? 'Tudo fica só neste aparelho, sem senha. Se limpar o navegador ou ' +
        'trocar de celular, os dados se perdem: salve um backup antes.'
      : 'Tudo fica na sua conta do Claude, em uma área que só você acessa.';
}
$('doaX').onclick = async () => {
  $('doaX').disabled = true;
  try {
    await undonate();
    toast('Suas fotos doadas foram apagadas.');
  } catch {
    toast('Não consegui apagar todas as fotos. Confira a conexão e tente de novo.');
  }
  $('doaX').disabled = false;
  renderMed();
};
$('mk').onchange = () => {
  const b = $('mk').value == 'pa';
  $('mbL').hidden = !b;
  $('maT').textContent = b ? 'Máxima' : 'Valor';
};
$('mAdd').onclick = () => {
  if (!ready()) return;
  const k = $('mk').value,
    a = +$('ma').value.replace(',', '.'),
    b = +$('mb').value,
    R1 = (
      { peso: [25, 350], pa: [60, 280], gli: [20, 700], cintura: [40, 200] } as Record<
        string,
        number[]
      >
    )[k];
  if (!(a >= R1[0] && a <= R1[1]) || (k == 'pa' && !(b >= 30 && b <= 180 && b < a))) {
    $('mMsg').textContent =
      k == 'pa'
        ? 'Digite a máxima e a mínima, por exemplo 130 e 80.'
        : `Use um valor entre ${R1[0]} e ${R1[1]}.`;
    return;
  }
  logMed(k, a, k == 'pa' ? b : 0, NO_PERFIL.includes(k) ? prof?.[k] : undefined);
  if (k == 'cintura' && prof) {
    save('perfil', { ...prof, cintura: String(a) });
    if (dirty && $('cintura')) $('cintura').value = a;
  }
  if (k == 'peso' && prof) {
    save('perfil', { ...prof, peso: String(a) });
    if (dirty) $('peso').value = a;
  }
  $('ma').value = $('mb').value = '';
  $('mMsg').textContent =
    k == 'pa' && (a >= 180 || b >= 120)
      ? judge(a, b, 0)
      : k == 'gli' && a < 70
        ? 'Glicemia baixa. Tome 15 g de açúcar rápido e meça de novo em 15 ' +
          'minutos. Se não subir ou houver confusão, ligue 192.'
        : k == 'gli' && a > 270
          ? 'Glicemia alta. Siga a orientação do seu médico. Com vômitos, ' +
            'sonolência ou falta de ar, procure atendimento agora.'
          : 'Medida anotada.';
};
/* Peso e cintura também ficam no Perfil. Apagar a última medida (um erro de digitação, por
   exemplo) devolve o valor de antes; senão a meta de calorias seguiria com o valor errado. */
const NO_PERFIL = ['peso', 'cintura'];
function porNoPerfil(k: string, valor: string) {
  save('perfil', { ...prof, [k]: valor });
  if (dirty && $(k)) $(k).value = valor;
}
function valorAnterior(v: Registro) {
  if (!prof || !NO_PERFIL.includes(v.k) || String(prof[v.k]) != String(v.a)) return undefined;
  const outra = meds().find(([, x]) => x.k == v.k)?.[1];
  if (outra && outra.at! > v.at!) return undefined;
  return v.antes ?? (outra && String(outra.a));
}
$('mList').onclick = e => {
  const id = e.target!.closest('[data-md]')?.dataset.md;
  if (!id || !ready()) return;
  const v = docs[id];
  save(id, null);
  const antes = valorAnterior(v);
  if (antes !== undefined) porNoPerfil(v.k, antes);
  toast('Medida removida.', 'Desfazer', () => {
    save(id, v);
    if (antes !== undefined) porNoPerfil(v.k, String(v.a));
  });
};
function report() {
  const p = base(),
    lb = (n: string, v: string[]) =>
      v
        .map(x => $(n + '-' + x)?.nextElementSibling!.textContent)
        .filter(Boolean)
        .join(', ') || 'não informado',
    tr = Object.values(docs).filter(v => v.type == 'treino').length;
  return [
    'Resumo do app Passo e Prato, ' + br(today()),
    `Idade: ${p.idade || '?'}; peso: ${p.peso || '?'} kg; altura: ${p.altura || '?'} cm`,
    'Condições: ' + lb('doe', p.doe) + (p.outra ? '; ' + p.outra : ''),
    'Remédios: ' + lb('rem', p.rem) + (p.outrem ? '; ' + p.outrem : ''),
    'Lesões ou cirurgias: ' + (p.lesao || 'não informado'),
    'Alergias: ' +
      ((p.temAlergia == 'sim' && window.Alergia?.nomes(p).join(', ')) || 'não informado'),
    'Atividade atual: ' + lb('nivel', [p.nivel]) + '; antes: ' + lb('hist', [p.hist]),
    'Treinos anotados: ' + tr,
    'Medidas recentes:',
    ...meds()
      .slice(0, 20)
      .map(([, v]) => `${br(v.date!)} ${MK[v.k][0]}: ${mv(v)}`),
  ].join('\n');
}
$('copyR').onclick = async () => {
  const t = report();
  try {
    await navigator.clipboard.writeText(t);
    toast('Resumo copiado. Cole na mensagem para seu médico.');
  } catch {
    $('rep').hidden = false;
    $('rep').value = t;
    $('rep').select();
    toast('Selecione e copie o texto do resumo.');
  }
};
let wt0: ReturnType<typeof setTimeout> | undefined;
$('wipe').onclick = () => {
  const b = $('wipe');
  if (!b.dataset.go) {
    b.dataset.go = 1;
    b.textContent = 'Toque de novo para apagar tudo';
    wt0 = setTimeout(() => {
      delete b.dataset.go;
      b.textContent = 'Apagar todos os meus dados';
    }, 5000);
    return;
  }
  clearTimeout(wt0);
  delete b.dataset.go;
  b.textContent = 'Apagar todos os meus dados';
  if (!ready()) return;
  if (doadas().length)
    undonate().then(renderMed, () =>
      toast(
        'Seus dados foram apagados, mas não as fotos doadas. Confira a ' +
          'conexão e toque em Apagar minhas fotos doadas.',
      ),
    );
  /* os avisos param e o servidor esquece o aparelho */
  window.Notificacoes?.apagar().catch(e => Erros.anotar('perfil.medidas.avisos', e));
  /* a IA opcional da lupa também sai do aparelho */
  window.EntendeGuardar?.apagar().catch(e => Erros.anotar('perfil.medidas.entende', e));
  dirty = false;
  // Preferências que contam algo da pessoa (horários, músicas, conquistas) saem também.
  // Ficam os códigos das fotos doadas (servem para apagá-las) e os avisos já vistos.
  const ficam = ['v1', 'fotos', 'instalar', 'bv'].map(k => 'passo-prato-' + k);
  for (const k of Guardado.chaves())
    if (k.startsWith('passo-') && !ficam.includes(k)) Guardado.apagar(k);
  for (const id of Object.keys(docs)) save(id, null);
  save('perfil', null);
  $('rep').value = '';
  $('rep').hidden = true;
  toast('Seus dados foram apagados.');
};
