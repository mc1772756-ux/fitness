/* Boas-vindas: três passos curtos para quem abre o app pela primeira vez.
   Enquanto a parte de saúde não é respondida, o app sugere só o mais leve. */
(() => {
  const CHAVE = 'passo-prato-bv';
  let dlg,
    ctx,
    passo = 0,
    visto = false;
  const lido = () => {
    try {
      return localStorage.getItem(CHAVE);
    } catch {
      return null;
    }
  };
  const marcar = () => {
    visto = true;
    try {
      localStorage.setItem(CHAVE, '1');
    } catch {}
  };
  const q = s => dlg.querySelector(s);

  // Repete as opções do Perfil, para as duas telas dizerem sempre a mesma coisa.
  const opcoes = (nome, tipo) =>
    `<div class="chips">${[...document.querySelectorAll(`#f input[name="${nome}"]`)]
      .map(
        i =>
          `<label><input type="${tipo}" name="${nome}" value="${i.value}"><span>` +
          `${i.nextElementSibling.textContent}</span></label>`,
      )
      .join('')}</div>`;
  const grupo = (titulo, html) => `<fieldset><legend>${titulo}</legend>${html}</fieldset>`;
  const numero = (nome, rotulo) =>
    `<label>${rotulo}<input name="${nome}" inputmode="decimal" autocomplete="off"></label>`;

  function montar() {
    dlg = document.createElement('dialog');
    dlg.id = 'bv';
    dlg.setAttribute('aria-label', 'Boas-vindas');
    dlg.innerHTML =
      `<form novalidate style="max-width:560px;margin:auto;padding:22px ` +
      `18px 30px;display:grid;gap:18px">
<p class="small dim" id="bvN"></p>` +
      `
<section data-p="0"><h2>Sobre você</h2>` +
      `${grupo('Qual é seu objetivo?', opcoes('obj', 'radio'))}` +
      `${grupo('Sexo (define as calorias e o boneco)', opcoes('sexo', 'radio'))}<div ` +
      `class="two">${numero('idade', 'Idade')}` +
      `${numero('peso', 'Peso (kg)')}${numero('altura', 'Altura (cm)')}</div>` +
      `</section>
<section data-p="1" hidden><h2>Seu treino</h2>` +
      `${grupo('Quanto você se exercita hoje?', opcoes('nivel', 'radio'))}` +
      `${grupo('Onde você treina?', opcoes('local', 'radio'))}</section>` +
      `
<section data-p="2" hidden><h2>Sua saúde</h2><p>Marque o que se ` +
      `aplica a você.</p>${grupo('Condições', opcoes('doe', 'checkbox'))}` +
      `${grupo('Remédios', opcoes('rem', 'checkbox'))}` +
      `${grupo('Dor ou limitação', opcoes('lim', 'checkbox'))}<div ` +
      `class="chips"><label><input type="checkbox" name="nada"><span>Nada ` +
      `disso se aplica a mim</span></label></div><div class="chips"><label>` +
      `<input type="checkbox" name="ok"><span>Concordo em guardar meus ` +
      `dados de saúde para adaptar o app. Posso apagar quando ` +
      `quiser.</span></label></div></section>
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
    q('#bvDepois').onclick = () => dlg.close();
    // Fechar sem concluir (botão ou Esc) guarda o que já foi digitado e válido, ainda como pendente.
    dlg.addEventListener('close', () => {
      if (visto) return;
      marcar();
      ctx.salvar({ ...parcial(), pendente: '1' });
    });
    // "Nada disso" e as outras opções se excluem.
    f.addEventListener('change', e => {
      // Gravidez e amamentação somem (e desmarcam) quando a pessoa escolhe Masculino.
      if (e.target.name === 'sexo') {
        const g = f.querySelector('input[name="doe"][value="gest"]');
        const homem = e.target.value === 'm';
        g.closest('label').hidden = homem;
        if (homem) g.checked = false;
      }
      if (e.target.name === 'nada' && e.target.checked)
        f.querySelectorAll('[name=doe],[name=rem],[name=lim]').forEach(i => {
          i.checked = false;
        });
      else if (['doe', 'rem', 'lim'].includes(e.target.name)) f.elements.nada.checked = false;
    });
  }

  function dados() {
    const d = new FormData(q('form'));
    const o = {};
    for (const n of ['obj', 'sexo', 'nivel', 'local']) if (d.get(n)) o[n] = d.get(n);
    for (const n of ['idade', 'peso', 'altura'])
      o[n] = String(d.get(n) || '')
        .trim()
        .replace(',', '.');
    if (+o.altura > 0 && +o.altura < 3) o.altura = String(Math.round(o.altura * 100));
    return o;
  }

  const LIMITES = [
    ['idade', 12, 110, 'sua idade'],
    ['peso', 25, 350, 'seu peso em quilos'],
    ['altura', 100, 230, 'sua altura em centímetros'],
  ];
  const fora = (k, v) => {
    const [, a, b] = LIMITES.find(x => x[0] === k);
    return !(+v >= a && +v <= b);
  };
  function erroBasico(o) {
    for (const [k, a, b, n] of LIMITES)
      if (fora(k, o[k])) return `Confira ${n}: use um valor entre ${a} e ${b}.`;
    return '';
  }

  // O que vale guardar ao sair sem concluir: campos válidos. Saúde só com a autorização marcada.
  function parcial() {
    const o = dados(),
      d = new FormData(q('form')),
      out = {};
    for (const n of ['obj', 'sexo', 'nivel', 'local']) if (o[n]) out[n] = o[n];
    for (const [k] of LIMITES) if (!fora(k, o[k])) out[k] = o[k];
    if (d.get('ok'))
      Object.assign(out, {
        doe: d.getAll('doe'),
        rem: d.getAll('rem'),
        lim: d.getAll('lim'),
        ok: ['1'],
      });
    return out;
  }

  function erro(texto) {
    q('#bvErro').textContent = texto;
    q('#bvErro').hidden = !texto;
  }

  function ir(n) {
    passo = n;
    dlg.querySelectorAll('section').forEach(s => {
      s.hidden = +s.dataset.p !== n;
    });
    q('#bvN').textContent = `Passo ${n + 1} de 3. Leva cerca de 1 minuto.`;
    q('#bvVolta').hidden = n === 0;
    q('#bvOk').textContent = n === 2 ? 'Ver meu plano' : 'Continuar';
    erro('');
    dlg.scrollTop = 0;
  }

  function avancar() {
    const o = dados();
    if (passo === 0 && erroBasico(o)) return erro(erroBasico(o));
    if (passo < 2) return ir(passo + 1);
    const d = new FormData(q('form'));
    const saude = { doe: d.getAll('doe'), rem: d.getAll('rem'), lim: d.getAll('lim') };
    const marcou = saude.doe.length || saude.rem.length || saude.lim.length;
    if (!marcou && !d.get('nada'))
      return erro('Marque o que se aplica ou "Nada disso se aplica a mim".');
    if (marcou && !d.get('ok'))
      return erro('Para usar os dados de saúde, marque a autorização acima.');
    marcar();
    const semrem = d.get('nada') ? ['1'] : [];
    ctx.salvar({ ...o, ...saude, semrem, ok: marcou ? ['1'] : [], pendente: '' });
    dlg.close();
  }

  window.BoasVindas = {
    // O app chama a cada desenho da tela; só abre para quem nunca preencheu nem registrou nada.
    talvez(c) {
      ctx = c;
      if (dlg || visto || !c.loaded || c.prof || Object.keys(c.docs).length || lido()) return;
      montar();
      ir(0);
      dlg.showModal();
    },
  };
})();
