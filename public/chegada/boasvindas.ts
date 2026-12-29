/* Boas-vindas: três passos curtos para quem abre o app pela primeira vez.
   Enquanto a parte de saúde não é respondida, o app sugere só o mais leve. */
(() => {
  const CHAVE = 'passo-prato-bv';
  let dlg: HTMLDialogElement | null,
    ctx: PedidoBv,
    passo = 0,
    visto = false;
  const lido = () => {
    return Guardado.ler(CHAVE);
  };
  const marcar = () => {
    visto = true;
    Guardado.gravar(CHAVE, '1');
  };
  const q = (s: string) => dlg!.querySelector(s)!;

  // Repete as opções do Perfil, para as duas telas dizerem sempre a mesma coisa.
  const opcoes = (nome: string, tipo: string) =>
    `<div class="chips">${[...document.querySelectorAll(`#f input[name="${nome}"]`)]
      .map(
        i =>
          `<label><input type="${tipo}" name="${nome}" value="${i.value}"><span>` +
          `${i.nextElementSibling!.textContent}</span></label>`,
      )
      .join('')}</div>`;
  const grupo = (titulo: string, html: string) =>
    `<fieldset><legend>${titulo}</legend>${html}</fieldset>`;
  const numero = (nome: string, rotulo: string) =>
    `<label>${rotulo}<input name="${nome}" inputmode="decimal" autocomplete="off"></label>`;

  /* Tela 3: uma pergunta. Só quem responde "Sim" vê as listas, recolhidas. */
  const lista = (nome: string, titulo: string) =>
    `<details class="ajuda"><summary>${titulo}</summary>${opcoes(nome, 'checkbox')}</details>`;
  const caixa = (nome: string, tipo: string, valor: string, texto: string) =>
    `<label><input type="${tipo}" name="${nome}" value="${valor}"><span>${texto}</span></label>`;
  const pergunta = (sexo?: string) =>
    sexo === 'm'
      ? 'Tem alguma doença, usa remédio ou sente dor?'
      : 'Tem alguma doença, usa remédio, sente dor, está grávida ou amamentando?';
  const telaSaude = () =>
    `<section data-p="2" hidden><h2>Sua saúde</h2>` +
    `<fieldset><legend id="bvPergunta">${pergunta()}</legend><div class="chips">` +
    `${caixa('tem', 'radio', 'nao', 'Não')}${caixa('tem', 'radio', 'sim', 'Sim')}</div></fieldset>` +
    `<div id="bvListas" hidden><p class="small dim">Abra só o que precisar.</p>` +
    `${lista('doe', 'Condições')}${lista('rem', 'Remédios')}${lista('lim', 'Dor ou limitação')}` +
    `</div>` +
    `<fieldset><legend>Tem alergia a algum alimento?</legend><div class="chips">` +
    `${caixa('temAlergia', 'radio', 'nao', 'Não')}${caixa('temAlergia', 'radio', 'sim', 'Sim')}` +
    `</div></fieldset>` +
    `<div id="bvAlergias" hidden style="margin-top:12px">${opcoes('alergias', 'checkbox')}` +
    `<label>Outra alergia<input name="alergiaOutra" autocomplete="off"></label></div>` +
    `<div id="bvAceite" class="chips" hidden>` +
    caixa(
      'ok',
      'checkbox',
      '1',
      'Concordo em guardar meus dados de saúde para adaptar o app. Posso apagar quando quiser.',
    ) +
    `</div></section>`;

  function montar() {
    dlg = document.createElement('dialog');
    dlg.id = 'bv';
    dlg.setAttribute('aria-label', 'Boas-vindas');
    dlg.innerHTML =
      `<form novalidate style="max-width:560px;margin:auto;padding:22px ` +
      `18px 30px;display:grid;gap:18px">
<p class="small dim" id="bvN"></p>` +
      `<p id="bvFala"></p>` +
      `
<section data-p="0"><h2>Sobre você</h2>` +
      window.Nomes.CAMPO +
      `${grupo('Qual é seu objetivo?', opcoes('obj', 'radio'))}` +
      `${grupo('Sexo (define as calorias e o boneco)', opcoes('sexo', 'radio'))}<div ` +
      `class="two">${numero('idade', 'Idade')}` +
      `${numero('peso', 'Peso (kg)')}${numero('altura', 'Altura (cm)')}</div>` +
      `</section>
<section data-p="1" hidden><h2>Seu treino</h2>` +
      `${grupo('Quanto você se exercita hoje?', opcoes('nivel', 'radio'))}` +
      `${grupo('Onde você treina?', opcoes('local', 'radio'))}</section>` +
      telaSaude() +
      `
<p class="tip" id="bvErro" ` +
      `role="alert" hidden></p>
<div class="row"><button class="btn" ` +
      `id="bvOk">Continuar</button><button type="button" class="link" ` +
      `id="bvVolta">Voltar</button><button type="button" class="link" ` +
      `id="bvDepois">Responder depois</button></div></form>`;
    document.body.append(dlg);
    const f = q('form');
    for (const [n, v] of [
      ['obj', 'naosei'],
      ['nivel', 'ini'],
      ['local', 'ambos'],
    ]) {
      const i = f.querySelector(`input[name="${n}"][value="${v}"]`);
      if (i) i.checked = true;
    }
    f.onsubmit = e => {
      e.preventDefault();
      avancar();
    };
    q('#bvVolta').onclick = () => ir(passo - 1);
    q('#bvDepois').onclick = () => dlg!.close();
    // Fechar sem concluir (botão ou Esc) guarda o que já foi digitado e válido, ainda como pendente.
    dlg.addEventListener('close', () => {
      if (visto) return;
      marcar();
      ctx.salvar({ ...parcial(), pendente: '1' });
    });
    // "Não" desmarca tudo; "Sim" abre as listas.
    f.addEventListener('change', e => {
      // Gravidez e amamentação somem (e desmarcam) quando a pessoa escolhe Masculino.
      if (e.target!.name === 'sexo') {
        const g = f.querySelector('input[name="doe"][value="gest"]');
        const homem = e.target!.value === 'm';
        g!.closest('label')!.hidden = homem;
        if (homem) g!.checked = false;
        q('#bvPergunta').textContent = pergunta(e.target!.value);
      }
      const nome = e.target!.name;
      if (nome !== 'tem' && nome !== 'temAlergia') return;
      const marcado = (n: string) => !!f.querySelector(`[name=${n}][value=sim]`)!.checked;
      q('#bvListas').hidden = !marcado('tem');
      q('#bvAlergias').hidden = !marcado('temAlergia');
      q('#bvAceite').hidden = !marcado('tem') && !marcado('temAlergia');
      if (nome === 'tem' && e.target!.value !== 'sim')
        f.querySelectorAll('[name=doe],[name=rem],[name=lim]').forEach(i => {
          i.checked = false;
        });
      erro('');
    });
  }

  function dados(): Record<string, string> {
    const d = new FormData(q('form') as HTMLFormElement);
    const o: Record<string, string> = {};
    for (const n of ['obj', 'sexo', 'nivel', 'local']) if (d.get(n)) o[n] = d.get(n) as string;
    const nome = window.Nomes.arrumar(d.get('nome'));
    if (nome) o.nome = nome;
    for (const n of ['idade', 'peso', 'altura'])
      o[n] = String(d.get(n) || '')
        .trim()
        .replace(',', '.');
    if (+o.altura! > 0 && +o.altura! < 3)
      o.altura = String(Math.round((o.altura as unknown as number) * 100));
    return o;
  }

  const LIMITES: [string, number, number, string][] = [
    ['idade', 12, 110, 'sua idade'],
    ['peso', 25, 350, 'seu peso em quilos'],
    ['altura', 100, 230, 'sua altura em centímetros'],
  ];
  const fora = (k: string | number, v: string | number) => {
    const [, a, b] = LIMITES.find(x => x[0] === k)!;
    return !(+v >= a && +v <= b);
  };
  function erroBasico(o: Record<string, string>) {
    for (const [k, a, b, n] of LIMITES)
      if (fora(k, o[k])) return `Confira ${n}: use um valor entre ${a} e ${b}.`;
    return '';
  }

  // O que vale guardar ao sair sem concluir: campos válidos. Saúde só com a autorização marcada.
  function parcial() {
    const o = dados(),
      d = new FormData(q('form') as HTMLFormElement),
      out: RespostasBv = {};
    for (const n of ['nome', 'obj', 'sexo', 'nivel', 'local']) if (o[n]) out[n] = o[n];
    for (const [k] of LIMITES) if (!fora(k, o[k])) out[k] = o[k];
    const al = alergia(d);
    /* "Sim" sem dizer a quê não vale como resposta: o app pergunta de novo */
    const respondeu =
      al.temAlergia !== 'sim' || al.alergias.length || /\p{L}{2}/u.test(al.alergiaOutra);
    if (d.get('ok'))
      Object.assign(out, {
        ...(respondeu ? al : {}),
        doe: d.getAll('doe'),
        rem: d.getAll('rem'),
        lim: d.getAll('lim'),
        ok: ['1'],
      });
    return out;
  }

  /* as respostas de alergia da tela 3 */
  const alergia = (d: FormData) => {
    const sim = d.get('temAlergia') === 'sim';
    return {
      temAlergia: (d.get('temAlergia') || '') as string,
      alergias: sim ? (d.getAll('alergias') as string[]) : [],
      alergiaOutra: sim ? String(d.get('alergiaOutra') || '').trim() : '',
    };
  };

  function erro(texto: string) {
    q('#bvErro').textContent = texto;
    q('#bvErro').hidden = !texto;
  }

  function ir(n: number) {
    passo = n;
    dlg!.querySelectorAll('section').forEach(s => {
      s.hidden = +s.dataset.p! !== n;
    });
    q('#bvN').textContent = `Passo ${n + 1} de 3. Leva cerca de 1 minuto.`;
    q('#bvVolta').hidden = n === 0;
    q('#bvOk').textContent = n === 2 ? 'Ver meu plano' : 'Continuar';
    erro('');
    dlg!.scrollTop = 0;
    q('#bvFala').textContent = window.Intro?.frase(`bv-${n}`) || '';
  }

  function avancar() {
    const o = dados();
    if (passo === 0 && erroBasico(o)) return erro(erroBasico(o));
    if (passo < 2) return ir(passo + 1);
    const d = new FormData(q('form') as HTMLFormElement);
    const saude = { doe: d.getAll('doe'), rem: d.getAll('rem'), lim: d.getAll('lim') };
    const marcou = saude.doe.length || saude.rem.length || saude.lim.length;
    const tem = d.get('tem');
    if (!tem) return erro('Responda Sim ou Não.');
    if (tem === 'sim' && !marcou) return erro('Marque o que se aplica ou escolha Não.');
    const al = alergia(d);
    if (!al.temAlergia) return erro('Responda se tem alergia: Sim ou Não.');
    if (al.temAlergia === 'sim' && !al.alergias.length && !/\p{L}{2}/u.test(al.alergiaOutra))
      return erro('Marque a sua alergia ou escolha Não.');
    const aceite = marcou || al.temAlergia === 'sim';
    if (aceite && !d.get('ok'))
      return erro('Para usar os dados de saúde, marque a autorização acima.');
    marcar();
    const semrem = tem === 'nao' ? ['1'] : [];
    const respostas = { ...o, ...saude, ...al, semrem, ok: aceite ? ['1'] : [], pendente: '' };
    ctx.salvar(respostas);
    dlg!.close();
    window.Intro?.resultado(respostas);
  }

  window.BoasVindas = {
    // O app chama a cada desenho da tela; só abre para quem nunca preencheu nem registrou nada.
    talvez(c: PedidoBv) {
      ctx = c;
      if (dlg || visto || !c.loaded || c.prof || Object.keys(c.docs).length || lido()) return;
      const abrir = () => {
        montar();
        ir(0);
        dlg!.showModal();
      };
      /* quem está no navegador vê antes a tela de baixar */
      if (!window.TelaBaixar?.antes(abrir)) abrir();
    },
  };
})();
