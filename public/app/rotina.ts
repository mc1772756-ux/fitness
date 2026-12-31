/* ---------- Minha rotina (contas em ../rotina.js) ---------- */
const hojeWd = () => D8(today()).getDay();
function fixaDe(p: Perfil, i: number, wd = hojeWd()) {
  const r = window.Rotina?.refeicao(p.refrotina, i, wd);
  /* refeição fixa com alérgeno não é sugerida: o cardápio oferece outra */
  if (r?.tipo != 'fixa' || window.Alergia?.texto(p, r.o).length) return null;
  return r;
}
function naoDa(p: Perfil, i: number, wd = hojeWd()) {
  return window.Rotina?.refeicao(p.refrotina, i, wd)?.tipo == 'nao';
}
/* a refeição fixa entra no cardápio como um prato que o app não troca nem aumenta */
function pratoFixo(r: RefeicaoFixa, i: number): PratoPontuado {
  const [kcal, pr] = Rotina.estimar(r.porte!, i),
    nome = r.o || 'Minha refeição de sempre';
  return {
    x: [nome, +r.kcal! || kcal, +r.p! || pr, '', ''],
    f: [] as string[],
    pr: 1,
    co: 1,
    sc: 0,
    fixa: r,
  };
}
/* Horário do treino num dia da semana: o "Melhor horário", fora dos compromissos e sem
   colar nas refeições */
function horaTreino(wd: number, duracao: number | undefined, dt?: string) {
  const p = dt ? pfDia(dt) : pf();
  /* o horário aceito no replano vale como está: já foi conferido contra agenda e sono */
  const novo = dt ? docs['replano-' + dt] : undefined;
  if (novo?.hora) return { h: p.hora, curto: !!novo.curto, mudou: true };
  if (!window.Rotina) return { h: p.hora, curto: false, mudou: false };
  /* quem pode ter hipoglicemia treina perto da refeição: aí o app não afasta */
  const refeicoes = p.care.hipo
    ? []
    : [p.hcafe, p.halm, p.hlan, p.hjan].map((h, i) => (naoDa(p, i, wd) ? '' : h));
  return Rotina.livre({
    compromissos: window.Especiais?.compromissos(p.compromissos, dt || '') ?? p.compromissos,
    wd,
    duracao: duracao as number,
    pref: p.hora,
    acorda: p.hacorda || p.hcafe,
    dorme: p.hdorme,
    refeicoes,
  });
}
/* frase do treino de um dia: onde ele cabe */
function quandoTreino(wd: number, duracao: number | undefined, dt?: string) {
  const t = horaTreino(wd, duracao, dt);
  const aula = (dt ? pfDia(dt) : pf()).compromissos.some(
    c => c.aula && c.dias.map(Number).includes(wd),
  );
  if (!t && aula) return 'Dia de aula com o personal: sem outro treino perto dela.';
  if (!t) return 'Sem horário livre neste dia: troque o dia do treino ou descanse.';
  if (t.curto) return `Só há uma brecha curta, às ${t.h}: faça o treino de 15 minutos.`;
  if (t.junto) return `Melhor às ${t.h}, para não colar no ${t.junto}.`;
  if (!t.mudou) return '';
  return aula ? `Longe da aula com o personal, às ${t.h}.` : `No seu horário livre, às ${t.h}.`;
}
/* minutos livres de agora até o próximo compromisso de hoje, já com o caminho */
function tempoAte(p: Perfil, agora: number, wd: number) {
  const faltam = p.compromissos
    .filter(c => c.dias.map(Number).includes(wd))
    .map(c => emMin(c.de) - (+c.ida! || 0) - (c.aula ? Rotina.LONGE : 0) - agora)
    .filter(m => m >= 0);
  return faltam.length ? Math.min(...faltam) : null;
}
/* ---------- Tela no Perfil ---------- */
const DIAS_R: [number, string][] = [
    [1, 'seg'],
    [2, 'ter'],
    [3, 'qua'],
    [4, 'qui'],
    [5, 'sex'],
    [6, 'sáb'],
    [0, 'dom'],
  ],
  REFS = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar'];
const marcas = (nome: string, marcados: number[]) =>
  `<div class="chips">${DIAS_R.map(
    ([v, t]) =>
      `<label><input type="checkbox" name="${nome}" value="${v}"` +
      `${marcados.includes(v) ? ' checked' : ''}><span>${t}</span></label>`,
  ).join('')}</div>`;
const nomesDias = (ds: number[]) =>
  DIAS_R.filter(([v]) => ds.map(Number).includes(v))
    .map(d => d[1])
    .join(', ');
const salvarRotina = (chave: string, lista: Compromisso[] | RefeicaoFixa[]) => {
  if (!ready()) return false;
  save('perfil', { ...base(), [chave]: lista });
  return true;
};
const item = (texto: string, chave: string, n: number) =>
  `<div class="item"><span>${texto}</span>` +
  `<button type="button" class="link" data-tirar="${chave}" data-n="${n}">Tirar</button></div>`;
function listaRotina() {
  const p = base();
  $('rotLista').innerHTML =
    p.compromissos
      .map((c, n) =>
        item(
          `<b>${esc(c.n)}</b> ${nomesDias(c.dias)}, ${c.de} às ${c.ate}` +
            (+c.ida! ? `, mais ${c.ida} min de caminho` : '') +
            (c.aula ? '. Sem outro treino 3 h antes e depois' : ''),
          'compromissos',
          n,
        ),
      )
      .join('') +
    p.refrotina
      .map((r, n) =>
        item(
          `<b>${REFS[r.i]}</b> ${nomesDias(r.dias)}: ` +
            (r.tipo == 'nao' ? 'não consigo fazer' : `fixa, ${esc(r.o || 'sem descrição')}`),
          'refrotina',
          n,
        ),
      )
      .join('');
}
function montarRotina() {
  const caixa = $('rotS');
  if (!caixa || caixa.childElementCount) return;
  const uteis = [1, 2, 3, 4, 5];
  caixa.innerHTML = `
    <details class="tudo" id="rotD"><summary><h2>Minha rotina</h2></summary>
      <p class="dim small">Opcional. O treino só entra em horário livre, e o cardápio respeita
        o que você não pode fazer ou mudar.</p>
      <div id="rotLista"></div>
      <form id="rotC" novalidate>
        <h3>Trabalho, aula ou outro compromisso</h3>
        <label class="marca"><input type="checkbox" name="aula"> É aula com o personal</label>
        <label>Nome<input name="n" maxlength="40" placeholder="Faculdade"></label>
        ${marcas('cd', uteis)}
        <div class="two">
          <label>Entrada<input type="time" name="de"></label>
          <label>Saída<input type="time" name="ate"></label>
        </div>
        <label>Caminho até lá, em minutos (se quiser)
          <input name="ida" inputmode="numeric" maxlength="3"></label>
        <button class="btn" type="submit">Adicionar horário</button>
      </form>
      <form id="rotR" novalidate>
        <h3>Refeição que você não pode fazer ou mudar</h3>
        <label>Qual<select name="i">${REFS.map(
          (t, i) => `<option value="${i}"${i == 1 ? ' selected' : ''}>${t}</option>`,
        ).join('')}</select></label>
        <label>Como é<select name="tipo">
          <option value="fixa">É fixa: como o que tiver</option>
          <option value="nao">Não consigo fazer</option></select></label>
        ${marcas('rd', uteis)}
        <div id="rotFixa">
          <label>O que e onde<input name="o" maxlength="60"
            placeholder="Prato do restaurante universitário"></label>
          <label>Tamanho<select name="porte">
            <option value="leve">Leve</option>
            <option value="medio" selected>Médio</option>
            <option value="grande">Grande</option></select></label>
        </div>
        <button class="btn" type="submit">Adicionar refeição</button>
      </form>
      <p class="small" id="rotMsg" role="status"></p>
    </details>`;
  const C = $('rotC') as HTMLFormElement,
    Rf = $('rotR') as HTMLFormElement,
    msg = (t: string) => ($('rotMsg').textContent = t),
    dias = (f: HTMLFormElement, nome: string) => new FormData(f).getAll(nome).map(Number);
  Rf.tipo.onchange = () => ($('rotFixa').hidden = Rf.tipo.value == 'nao');
  C.onsubmit = e => {
    e.preventDefault();
    const c = {
      n: C.n.value.trim() || (C.aula.checked ? 'Aula com o personal' : 'Compromisso'),
      aula: C.aula.checked,
      dias: dias(C, 'cd'),
      de: C.de.value,
      ate: C.ate.value,
      ida: String(clamp(parseInt(C.ida.value, 10) || 0, 0, 240)),
    };
    if (!c.dias.length || !c.de || !c.ate || c.de == c.ate)
      return msg('Marque os dias e escreva a entrada e a saída.');
    if (salvarRotina('compromissos', [...base().compromissos, c])) {
      msg('Horário salvo.');
      C.reset();
    }
  };
  Rf.onsubmit = e => {
    e.preventDefault();
    const r = {
      i: +Rf.i.value,
      tipo: Rf.tipo.value,
      dias: dias(Rf, 'rd'),
      o: Rf.o.value.trim(),
      porte: Rf.porte.value,
    };
    if (!r.dias.length) return msg('Marque os dias.');
    /* a mesma refeição no mesmo dia vale uma vez só: a nova substitui */
    const antigas = base()
      .refrotina.map(a =>
        a.i == r.i ? { ...a, dias: a.dias.filter(d => !r.dias.includes(d)) } : a,
      )
      .filter(a => a.dias.length);
    if (!salvarRotina('refrotina', [...antigas, r])) return;
    const p = pf(),
      risco = r.tipo == 'nao' && window.Remedios && (Remedios.hipo(p) || p.care.m.sglt2);
    msg(
      risco
        ? 'Salvo. Atenção: com seus remédios, ficar sem esta refeição é arriscado. ' +
            'Fale com o médico e tenha um lanche à mão.'
        : 'Refeição salva.',
    );
    Rf.reset();
    $('rotFixa').hidden = false;
  };
  $('rotLista').onclick = e => {
    const b = e.target!.closest('[data-tirar]');
    if (!b) return;
    const k = b.dataset.tirar,
      antes = base()[k];
    salvarRotina(
      k,
      antes.filter((_: unknown, n: number) => n != b.dataset.n),
    );
    toast('Removido da rotina.', 'Desfazer', () => salvarRotina(k, antes));
  };
}
function renderRotina() {
  montarRotina();
  if ($('rotLista')) listaRotina();
}
