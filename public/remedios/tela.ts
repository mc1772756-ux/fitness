/* Meus remédios, refeições que a pessoa faz e "Não vou comer esta". */
const Remedios = (() => {
  const lista = () => docs.remedios?.lista || [];
  /* wd: dia da semana; a rotina pode tirar a refeição só em alguns dias */
  const faz = (p: any, i: number | string | number, wd?: number) =>
    (!p.refeicoes.length || p.refeicoes.includes(String(i))) && !window.naoDa?.(p, i, wd);
  const puladas = () => docs['pula-' + today()]?.i || [];
  const horas = (p: any) => [p.hcafe, p.halm, p.hlan, p.hjan];
  const refeicoes = (p: any, semHoje: boolean) =>
    MENU.map(([nome], i) => ({ i, nome, h: horas(p)[i] }))
      .filter(r => r.h && faz(p, r.i) && !(semHoje && puladas().includes(r.i)))
      .sort((a, b) => Encaixe.min(a.h) - Encaixe.min(b.h));
  /* quem afirmou que não usa remédio não vê o cadastro */
  const escondido = (p: any) => p.semrem.length && !p.rem.length && !p.outrem;
  const analise: any = (p: any, semHoje: boolean) =>
    Encaixe.analisar(escondido(p) ? [] : lista(), refeicoes(p, semHoje));
  /* vale o cadastro e o que foi escrito em "Outros remédios" no perfil */
  const usa = (p: any, campo: string) =>
    [...(escondido(p) ? [] : lista().map((m: any) => m.n)), ...p.outrem.split(/[,;+/]| e /)].some(
      n => Encaixe.achar(n)?.[campo],
    );
  const hipo = (p: any) => p.care.m.insulina || p.care.m.sulf || p.care.d.dm1 || usa(p, 'hipo');
  const jejumRuim = (p: Perfil) => p.care.m.sglt2 || usa(p, 'jejumRuim');
  /* com risco de hipoglicemia, pular não aumenta as outras porções */
  const travado = (p: any) => hipo(p) && puladas().length > 0;

  const AVISO_HIPO =
    'Pular refeição com insulina, gliclazida, glibenclamida, glimepirida ou diabetes tipo 1 ' +
    'pode causar hipoglicemia. Meça a glicemia, tenha açúcar de ação rápida por perto e fale ' +
    'com o médico. Não mude a dose por conta própria.';
  const AVISO_JEJUM =
    'Com dapagliflozina ou empagliflozina, ficar sem comer aumenta o risco de cetoacidose. ' +
    'Fale com o médico.';

  /* avisos antes de pular a refeição i */
  function riscos(p: Perfil, i: string | number) {
    const a = [];
    if (hipo(p)) a.push(AVISO_HIPO);
    if (jejumRuim(p)) a.push(AVISO_JEJUM);
    const junto = analise(p, false).notas[i];
    if (junto) a.push(...junto.filter((t: any) => /tome|tomar/.test(t)));
    return a;
  }
  function pular(i: number, sim: boolean) {
    if (!ready()) return;
    const l = puladas().filter((x: any) => x != i);
    if (sim) l.push(i);
    const id = 'pula-' + today();
    save(id, l.length ? { type: 'pula', date: today(), i: l } : null);
  }

  const RECEITA = [
    ['', 'Não sei'],
    ['jejum', 'Em jejum'],
    ['com', 'Com comida'],
    ['depois', 'Depois de comer'],
  ];
  const linha = (m: any, n: any) =>
    `<div class="item"><div><p><b>${esc(m.h)}</b> ${esc(m.n)}</p><span class="dim small">` +
    `${
      m.info
        ? esc(m.info.txt) +
          (m.info.f ? ` <a href="${m.info.f}" target="_blank" rel="noopener">Fonte</a>` : '') +
          (m.info.f2 ? ` <a href="${m.info.f2}" target="_blank" rel="noopener">NHS</a>` : '')
        : 'O app não tem informação sobre este remédio: siga a bula ou pergunte ao médico ou ' +
          'farmacêutico.'
    }</span></div><button class="x" data-tira="${n}" aria-label="Remover ${esc(m.n)}">×</button>` +
    `</div>`;

  function montar() {
    const nomes = window.REMEDIOS.map((r: any) => `<option value="${esc(r.nome)}">`).join('');
    $('remSec').innerHTML =
      `<h2>Meus remédios</h2><p class="dim small explica">Cadastre o que você toma e a que ` +
      `horas. O app ajusta as refeições.</p>` +
      `<p class="dim small">Dose e horário do remédio são com o médico.</p>` +
      `<div id="remLista"></div><div id="remConflitos"></div>` +
      `<form id="remForm" autocomplete="off"><label>Remédio<input name="n" list="remNomes" ` +
      `maxlength="60" required></label><datalist id="remNomes">${nomes}</datalist>` +
      `<div class="two"><label>Horário<input name="h" type="time" required></label><label>` +
      `O que a receita diz<select name="r">${RECEITA.map(
        ([v, t]) => `<option value="${v}">${t}</option>`,
      ).join('')}</select></label></div><button class="btn">Adicionar remédio</button></form>`;
    $('remForm').onsubmit = (e: any) => {
      e.preventDefault();
      const d: any = new FormData(e.target),
        n = d.get('n')!.trim();
      if (!n || !d.get('h') || !ready()) return;
      const l = [...lista(), { n, h: d.get('h'), r: d.get('r') }];
      e.target.reset();
      save('remedios', { type: 'remedios', lista: l.sort((a, b) => a.h.localeCompare(b.h)) });
    };
    $('remLista').onclick = (e: any) => {
      const n = e.target.closest('[data-tira]')?.dataset.tira;
      if (n === undefined || !ready()) return;
      const antes = docs.remedios;
      const l = lista().filter((_: any, i: any) => i != n);
      save('remedios', l.length ? { type: 'remedios', lista: l } : null);
      toast('Remédio removido.', 'Desfazer', () => save('remedios', antes));
    };
  }

  function render(p: any) {
    const caixa = $('remSec');
    caixa.hidden = !!escondido(p);
    if (caixa.hidden) return;
    if (!$('remForm')) montar();
    const a = analise(p, false);
    $('remLista').innerHTML = a.itens.map(linha).join('');
    $('remConflitos').innerHTML = a.conflitos.length
      ? `<div class="tip"><p><b>Confira com o médico ou farmacêutico</b></p>` +
        a.conflitos
          .map(
            (c: any) =>
              `<p>${esc(c.texto)}` +
              (c.sugestao ? ` Uma organização possível: ${esc(c.sugestao)}` : '') +
              `</p>`,
          )
          .join('') +
        `<p class="small">O app não mudou nenhum horário cadastrado.</p></div>`
      : '';
  }

  return { faz, puladas, analise, hipo, travado, riscos, pular, render, lista };
})();
window.Remedios = Remedios;
