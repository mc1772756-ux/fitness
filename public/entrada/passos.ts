// Os passos da entrada: corpo, saúde (sempre), perguntas do perfil, rotina e plano pronto.
(() => {
  /* repete as opções do Perfil, para as duas telas dizerem sempre a mesma coisa */
  const opcoes = (nome: string, tipo: string) =>
    `<div class="chips">${[
      ...document.querySelectorAll<HTMLInputElement>(`#f input[name="${nome}"]`),
    ]
      .map(
        i =>
          `<label><input type="${tipo}" name="${nome}" value="${i.value}"><span>` +
          `${i.nextElementSibling!.textContent}</span></label>`,
      )
      .join('')}</div>`;
  const caixa = (nome: string, tipo: string, valor: string, texto: string) =>
    `<label><input type="${tipo}" name="${nome}" value="${valor}"><span>${texto}</span></label>`;
  const numero = (nome: string, rotulo: string) =>
    `<label>${rotulo}<input name="${nome}" inputmode="decimal" autocomplete="off"></label>`;
  const lista = (nome: string, titulo: string) =>
    `<details class="ajuda"><summary>${titulo}</summary>${opcoes(nome, 'checkbox')}</details>`;
  const simNao = (nome: string) =>
    `<div class="chips">${caixa(nome, 'radio', 'nao', 'Não')}` +
    `${caixa(nome, 'radio', 'sim', 'Sim')}</div>`;

  const corpo = () =>
    `<h2>Seu corpo</h2>` +
    window.Nomes.CAMPO +
    `<div class="two">${numero('idade', 'Idade')}${numero('peso', 'Peso (kg)')}` +
    `${numero('altura', 'Altura (cm)')}</div>`;

  const pergunta = (sexo?: string) =>
    sexo == 'm'
      ? 'Tem alguma doença, usa remédio ou sente dor?'
      : 'Tem alguma doença, usa remédio, sente dor, está grávida ou amamentando?';

  const saude = () =>
    `<h2>Saúde e alergias</h2>` +
    `<fieldset><legend id="bvPergunta">${pergunta()}</legend>${simNao('tem')}</fieldset>` +
    `<div id="bvListas" hidden><p class="small dim">Abra só o que precisar.</p>` +
    `${lista('doe', 'Condições')}${lista('rem', 'Remédios')}` +
    `${lista('lim', 'Dor ou limitação')}</div>` +
    `<fieldset><legend>Tem alergia a algum alimento?</legend>${simNao('temAlergia')}</fieldset>` +
    `<div id="bvAlergias" hidden>${opcoes('alergias', 'checkbox')}` +
    `<label>Outra alergia<input name="alergiaOutra" autocomplete="off"></label></div>` +
    `<div id="bvCuidados" class="tip" hidden></div>` +
    `<div id="bvAceite" class="chips" hidden>` +
    caixa(
      'ok',
      'checkbox',
      '1',
      'Concordo em guardar meus dados de saúde para adaptar o app. Posso apagar quando quiser.',
    ) +
    `</div>`;

  function vigiarSaude(f: HTMLFormElement, c: CtxEntrada) {
    const marcado = (n: string) =>
      !!f.querySelector<HTMLInputElement>(`[name=${n}][value=sim]`)!.checked;
    const q = (s: string) => f.querySelector<HTMLElement>(s)!;
    const gest = f.querySelector<HTMLInputElement>('input[name="doe"][value="gest"]');
    const homem = c.d.sexo == 'm';
    if (gest) {
      gest.closest('label')!.hidden = homem;
      if (homem) gest.checked = false;
    }
    q('#bvPergunta').textContent = pergunta(c.d.sexo);
    q('#bvListas').hidden = !marcado('tem');
    q('#bvAlergias').hidden = !marcado('temAlergia');
    q('#bvAceite').hidden = !marcado('tem') && !marcado('temAlergia');
    /* autorização escondida não fica valendo */
    if (!marcado('tem') && !marcado('temAlergia'))
      f.querySelector<HTMLInputElement>('[name=ok]')!.checked = false;
    if (!marcado('tem'))
      f.querySelectorAll<HTMLInputElement>('[name=doe],[name=rem],[name=lim]').forEach(i => {
        i.checked = false;
      });
  }

  const lis = (textos: string[]) => textos.map(t => `<li>${esc(t)}</li>`).join('');

  function foco(onde: HTMLElement, c: CtxEntrada) {
    const qs = window.EntradaRegras.perguntas(c.d);
    const de =
      c.d.perfil == 'peso' && window.EntradaRegras.cuidados(c.d).semMeta ? 'saude' : c.d.perfil;
    onde.innerHTML =
      `<h2>${window.EntradaPerfis.achar(de)?.nome || ''}</h2>` +
      qs
        .map(
          q =>
            `<fieldset data-q="${q.id}"><legend>${q.t}</legend><div class="chips">` +
            q.o
              .map(
                ([t, v]) =>
                  `<label><input type="radio" name="p-${q.id}" value="${v}"` +
                  `${c.d.resp[q.id] === v ? ' checked' : ''}><span>${t}</span></label>`,
              )
              .join('') +
            `</div></fieldset>`,
        )
        .join('') +
      `<p class="small dim">Estas duas mudam conforme o perfil. Pode pular.</p>`;
    onde.onchange = (e: Event) => {
      const i = e.target as HTMLInputElement;
      const q = qs.find(x => `p-${x.id}` == i.name);
      if (!q) return;
      c.d.resp[q.id] = i.value;
      c.falar(q.o.find(o => o[1] === i.value)![2]);
    };
  }

  const EXEMPLO = 'Ex.: acordo às 6h, trabalho das 8h às 17h, almoço meio-dia e janto às 20h.';

  function rotina(onde: HTMLElement, c: CtxEntrada, mudou: () => void) {
    onde.innerHTML =
      `<h2>Sua rotina</h2><label>Escreva, ou dite no microfone do teclado` +
      `<textarea name="frase" rows="4" placeholder="${EXEMPLO}"></textarea></label>` +
      `<div class="en-horas"></div>`;
    const texto = onde.querySelector('textarea')!,
      lidas = onde.querySelector<HTMLElement>('.en-horas')!;
    texto.value = c.d.frase;
    texto.oninput = () => {
      c.d.frase = texto.value;
      c.d.horas = null;
      lidas.innerHTML = '';
      mudou();
    };
    function listar() {
      if (!c.d.horas) return (lidas.innerHTML = '');
      const dura = +(c.d.resp.tempo || 0) || 30;
      const t = window.EntradaRotina.treino(c.d.horas, dura);
      lidas.innerHTML =
        `<h3>Entendi isto</h3>` +
        c.d.horas
          .map(
            (x, i) =>
              `<div class="en-hora"><b>${x.n}</b><input type="time" data-h="${i}" ` +
              `aria-label="${x.n}" value="${x.h}">` +
              `<button type="button" class="link" data-tira="${i}" aria-label="Tirar ${x.n}">` +
              `Tirar</button></div>`,
          )
          .join('') +
        `<p class="tip">${t ? `Seu treino cabe às <b>${t}</b>.` : 'Não achei uma brecha.'}</p>`;
    }
    lidas.onclick = e => {
      const b = (e.target as Element).closest<HTMLElement>('[data-tira]');
      if (!b || !c.d.horas) return;
      c.d.horas.splice(+b.dataset.tira!, 1);
      listar();
      c.falar('Tirei.');
    };
    lidas.onchange = (e: Event) => {
      const i = e.target as HTMLInputElement;
      const h = c.d.horas?.[+i.dataset.h!];
      if (!h || !i.value) return;
      h.h = i.value;
      listar();
      c.falar('Corrigido.');
    };
    listar();
  }

  const nomeEx = (id: string) => EX[id]?.n || id;

  function pronto(onde: HTMLElement, c: CtxEntrada) {
    const R = window.EntradaRegras,
      d = c.d,
      p = R.respostas(d, true),
      cuida = R.cuidados(d),
      perfil = window.EntradaPerfis.achar(d.perfil);
    const bons = Object.entries(d.comida)
      .filter(([, v]) => v > 0)
      .map(([k]) => window.EntradaPerfis.COMIDAS.find(x => x[0] == k)?.[1] || k);
    const mudou = R.perguntas(d).flatMap(q => {
      const o = q.o.find(x => x[1] === d.resp[q.id]);
      return o ? [o[2]] : [];
    });
    const dias = (p.dias || [1, 3, 5]).map(n => DS[n]).join(', ');
    const treino = cuida.trava
      ? '<p class="tip">O treino abre depois da liberação do seu médico. Comida, água e sono já ' +
        'funcionam.</p>'
      : `<details open><summary>Treino</summary><ul>` +
        lis([
          `Força: ${dias}${p.hora ? `, às ${p.hora}` : ''}`,
          ...(d.perfil == 'corredor'
            ? [`Objetivo de 12 semanas, se quiser: correr ${d.resp.jacorre == 'sim' ? 10 : 5} km`]
            : []),
          ...(p.gosta?.length ? [`Entram mais: ${p.gosta.map(nomeEx).join(', ')}`] : []),
        ]) +
        `</ul></details>`;
    onde.innerHTML =
      `<h2>${perfil?.nome || 'Seu plano'}</h2>${treino}` +
      `<details${cuida.trava ? ' open' : ''}><summary>Comida</summary><ul>` +
      lis([
        cuida.semMeta ? 'Pratos completos, sem meta de peso' : perfil?.comida || 'Pratos completos',
        ...(bons.length ? [`Você gosta de: ${bons.slice(0, 4).join(', ')}`] : []),
      ]) +
      `</ul></details>` +
      (mudou.length + cuida.textos.length
        ? `<details><summary>O que suas respostas mudaram</summary><ul>` +
          lis([...cuida.textos, ...mudou]) +
          `</ul></details>`
        : '');
  }

  const CAMPOS: Record<string, string> = {
    obj: 'Objetivo',
    obj2: 'Também quer',
    dias: 'Dias de força',
    nivel: 'Nível',
    ritmo: 'Ritmo',
    local: 'Onde treina',
    foco: 'Parte em foco',
    nums: 'Números',
    trab: 'Seu dia',
    tempo: 'Minutos por treino',
    proximo: 'Depois',
    cuidar: 'Primeiro no Início',
    dificil: 'Hora difícil',
    mov: 'Movimento que abre',
  };
  /* trocar de perfil pelo Perfil: mostra antes o que vai mudar */
  function mudancas(onde: HTMLElement, o: Partial<Perfil>) {
    const antes = pf() as unknown as Record<string, unknown>;
    const texto = (k: string, v: unknown) =>
      k == 'dias'
        ? (v as number[]).map(n => DS[n]).join(', ')
        : document.querySelector(`#f input[name="${k}"][value="${v}"]`)?.nextElementSibling
            ?.textContent || String(v || 'nada');
    const l = Object.entries(o).filter(
      ([k, v]) => CAMPOS[k] && String(v) != String(antes[k] ?? ''),
    );
    onde.innerHTML =
      `<h2>O que vai mudar</h2>` +
      (l.length
        ? `<ul>${lis(l.map(([k, v]) => `${CAMPOS[k]}: ${texto(k, v)}`))}</ul>`
        : '<p>Nada muda no plano: só o perfil.</p>') +
      `<p class="small dim">Suas outras respostas ficam como estão.</p>` +
      (pf().pend
        ? '<p class="tip">Falta responder sobre a saúde no Perfil. Até lá, só o treino leve.</p>'
        : '');
  }

  window.EntradaPassos = { corpo, saude, vigiarSaude, foco, rotina, pronto, mudancas };
})();
