/* ---------- Treino guiado ---------- */
/* Afundo alterna as pernas, então a meta conta os dois lados */
const treinar = (id, meta, aoConcluir, aoFechar) =>
  window.Treinador.abrir({
    id,
    nome: EX[id].n,
    meta: id == 'afundo' ? meta * 2 : meta,
    mudo: !somLig,
    bip: () => som('marca'),
    aoConcluir,
    aoFechar,
  });
let iv;
/* Instrução da série leve: metade do esforço, para preparar o movimento */
function textoLeve(s, q) {
  const quanto = s.sec ? `${s.sec} segundos` : `${Math.ceil(q.reps / 2)} repetições`;
  const lado = EX[s.id].side ? ' de cada lado' : '';
  const como = comPeso(s.id) ? 'com metade da carga' : 'devagar';
  return `Série leve para preparar: ${quanto}${lado}, ${como}.`;
}
function play(ids, dt, curto) {
  treinando = true;
  pintar();
  iniciarSeries();
  const E = evo(),
    D = id => {
      const q = doseDe(id, E, dt);
      if (!curto) return q;
      return { ...q, sets: Math.min(curto.sets || 2, q.sets), rest: curto.rest ?? q.rest };
    },
    t0 = Date.now(),
    steps = [{ id: 'marcha', warm: 1, sec: curto ? curto.aquecer || 120 : 180 }],
    feitos = new Set(),
    par = window.Dupla?.pegar() || '';
  ids.forEach((id, n) => {
    const q = D(id);
    /* série leve antes do primeiro exercício: não conta como série feita */
    if (!n) {
      steps.push({ id, leve: 1, sec: EX[id].time ? Math.round(q.sec / 2) : 0 });
      steps.push({ rest: 1, sec: 30 });
    }
    for (let s = 1; s <= q.sets; s++) {
      const sec = EX[id].time ? q.sec : 0;
      if (par) steps.push(...Dupla.serie(id, s, sec, q.rest));
      else steps.push({ id, s, sec }, { rest: 1, sec: q.rest });
    }
  });
  steps.pop();
  steps.push({ id: 'alongar', cool: 1, sec: curto ? curto.alongar || 60 : 180 });
  /* mede o ritmo só no treino completo: o curto tem outro aquecimento */
  const planejadas = steps.filter(s => s.s).length,
    feitas = new Set();
  /* em dupla o relógio inclui as séries da outra pessoa: não serve para medir o ritmo */
  const ritmo = () =>
    curto || par
      ? null
      : window.Duracao?.medir(
          (Date.now() - t0) / 1000,
          [...feitas].map(f => ({ lado: !!EX[f.id].side, descanso: D(f.id).rest })),
          planejadas,
        );
  let i = 0;
  const nx = () => {
      const f = steps[i];
      if (!f.par) anotarSerie(f);
      if (f.s && !f.par) {
        feitos.add(f.id);
        feitas.add(f);
        som('serie');
      }
      i++;
      i < steps.length
        ? show()
        : (close(),
          feitos.size
            ? (window.Voz?.fim(),
              finish(
                dt,
                'forca',
                Math.max(1, Math.round((Date.now() - t0) / 60000)),
                [...feitos],
                ritmo(),
                !!curto,
              ))
            : toast('Nenhuma série feita, então o treino não foi registrado.'));
    },
    sair = () => {
      iniciarSeries(); // o que foi abandonado não entra no "Já fiz"
      close();
    },
    close = () => {
      clearInterval(iv);
      parar();
      window.Voz?.parar();
      $('dlg').close();
    };
  let inicioSerie = 0;
  /* a primeira série começa só com baixo e bateria; a última tem a banda completa */
  const camadasDe = (s, n) => (s.leve ? 1 : !s.s ? 3 : s.s == n ? 3 : s.s == 1 ? 1 : 2);
  /* últimos 6 segundos da série: virada e solo. Em repetições, 3 s cada uma */
  const finalDe = (s, reps) => () => {
    if (!s.s) return false;
    const r = window.Extra?.ritmo() ?? 1;
    if (s.sec) {
      const c = $('clk')?.textContent.split(':');
      return !!c && +c[0] * 60 + +c[1] <= 6;
    }
    return Date.now() - inicioSerie > ((reps * 3) / r - 6) * 1000;
  };
  const voltas = {},
    musica = () => {
      const s = steps[i],
        q = D((s.rest ? steps[i + 1] : s).id),
        x = s.rest ? steps[i + 1] : s,
        c = $('clk')?.textContent.split(':');
      tocar(x.id, {
        calmo: !!(s.rest || s.cool),
        dia: dt,
        ordem: Math.max(0, [...new Set(steps.map(y => y.id).filter(Boolean))].indexOf(x.id)),
        resta: s.rest && c?.length == 2 ? +c[0] * 60 + +c[1] || s.sec : s.rest ? s.sec : 0,
        voltas,
        camadas: camadasDe(s, q.sets),
        final: finalDe(s, q.reps),
        contar: !!s.s,
      });
      if (s.rest) figPausa = 0;
    }; /* no descanso a figura fica parada */
  function show() {
    window.Treinador?.fechar();
    clearInterval(iv);
    inicioSerie = Date.now();
    const s = steps[i],
      n = s.rest ? steps[i + 1] : s,
      e = EX[n.id],
      q = D(n.id),
      cam = !!(s.s && window.Treinador?.suporta(s.id));
    $('play').innerHTML =
      `<div class="row" style="justify-content:space-between;` +
      `flex-wrap:nowrap"><div class="bar" style="flex:1"><i style="width:` +
      `${(i / steps.length) * 100}%"></i></div><button class="link" ` +
      `id="quit">Sair</button></div><svg class="stage" data-live id="pf" ` +
      `role="img"></svg><div class="in"><h2>${s.troca ? 'Troquem' : s.rest ? 'Descanse' : e.n}</h2><p>` +
      `${
        (par && s.s ? `<b>${n.par ? 'Vez de ' + esc(par) : 'Sua vez'}.</b> ` : '') +
        (s.rest
          ? 'A seguir: ' +
            e.n +
            (n.s ? `, série ${n.s} de ${q.sets}` : '') +
            (par && n.s ? `, ${n.par ? 'vez de ' + esc(par) : 'sua vez'}` : '')
          : s.leve
            ? textoLeve(s, q)
            : s.warm
              ? `Aqueça por ${s.sec / 60} minutos.`
              : s.cool
                ? `Feche com ${s.sec / 60} ${s.sec > 60 ? 'minutos' : 'minuto'} de ` +
                  `alongamento.`
                : `Série ` +
                  s.s +
                  ` de ` +
                  q.sets +
                  `: ` +
                  (s.sec ? s.sec + ' segundos' : q.reps + ' repetições') +
                  `${e.side ? ' de cada lado' : ''}`)
      }</p>` +
      (`` +
        (s.sec
          ? '<div class="clock" id="clk" role="timer"></div>'
          : `<p class="small">${e.s[1]} ${e.s[2]}</p>`) +
        `<p `) +
      `class="small" id="faixa"></p><div class="row"><button class="btn" ` +
      (`id="nx">` +
        (s.troca
          ? 'Começar já'
          : s.rest
            ? 'Pular descanso'
            : s.warm
              ? 'Já aqueci'
              : s.cool
                ? 'Concluir treino'
                : s.leve
                  ? 'Concluí a série leve'
                  : 'Concluí a série') +
        `</button`) +
      `>${s.sec ? '<button class="ghost" id="ps">Pausar</button>' : ''}` +
      `${cam ? '<button class="ghost" id="cm">Contar com a câmera</button>' : ''}` +
      `${s.s || s.leve ? '<button class="link" id="tr">Trocar ou pular</button>' : ''}` +
      `${i ? '<button class="link" id="bk">Voltar</button>' : ''}<button ` +
      `class="link" id="rk" aria-pressed="${rockLig}">` +
      `${rockLig ? 'Desligar música' : 'Ligar música'}</button></div></div>`;
    const [pl, ideia] = PLAYLISTS[s.warm ? 'ignicao' : s.cool ? 'calmaria' : playlistDe(dt, curto)],
      mu = window.Banda?.faixaDe(n.id, dt);
    $('faixa').innerHTML =
      `♪ <b>${pl}</b>${mu ? ` · ${esc(mu.nome)}<br>${esc(mu.frase)}` : `<br>${ideia}`}`;
    $('faixa').hidden = !rockLig;
    window.Extra?.botoes($('faixa'), mu?.nome, () => show());
    let pausado = false;
    retomar = () => {
      if (!pausado) musica();
    };
    $('rk').onclick = () => {
      rockLig = !rockLig;
      try {
        localStorage.setItem('passo-prato-rock', rockLig ? '1' : '0');
      } catch {}
      $('rk').textContent = rockLig ? 'Desligar música' : 'Ligar música';
      $('rk').setAttribute('aria-pressed', rockLig);
      $('faixa').hidden = !rockLig;
      if (!rockLig) parar();
      else if (!pausado) musica();
    };
    setFig($('pf'), n.id);
    if (!s.par) painelSerie(s, q, $('play').querySelector('.in > p.small'));
    $('quit').onclick = e => (feitos.size ? confirmar(e.target, 'Sair sem salvar?', sair) : sair());
    $('nx').onclick = nx;
    $('nx').focus();
    if ($('bk'))
      $('bk').onclick = () => {
        i--;
        show();
      };
    if ($('tr')) $('tr').onclick = escolher;
    window.Voz?.passo($('play'), {
      tipo: s.rest
        ? 'descanso'
        : s.leve
          ? 'leve'
          : s.warm
            ? 'aquecer'
            : s.cool
              ? 'alongar'
              : 'serie',
      nome: e.n,
      serie: s.rest ? n.s : s.s,
      series: q.sets,
      reps: q.reps,
      sec: s.falta || s.sec || 0,
      lado: !!e.side,
    });
    if (cam)
      $('cm').onclick = () => {
        window.Voz?.pausarContagem();
        const pausei = s.sec && $('ps').textContent == 'Pausar';
        if (pausei) $('ps').click();
        treinar(
          s.id,
          s.falta || s.sec || q.reps,
          () => {
            if (steps[i] === s) nx();
          },
          () => {
            if (pausei && steps[i] === s && $('ps')?.textContent == 'Continuar') $('ps').click();
          },
        );
      };
    musica();
    try {
      if (somLig) AC ??= new (window.AudioContext || webkitAudioContext)();
    } catch {}
    window.Aviso?.passo({
      linha: $('nx').parentNode,
      ctx: somLig ? AC : null,
      id: s.rest ? n.id : null,
      pausado: () => pausado,
    });
    if (s.sec) {
      let left = (s.falta || s.sec) * 1000,
        end = Date.now() + left + (s.s && rockLig && window.Extra ? 1800 : 0),
        run = true,
        ult = 9;
      const f = () => {
        if (run) left = end - Date.now();
        const q = Math.min(s.falta || s.sec, Math.max(0, Math.ceil(left / 1000)));
        $('clk').textContent = Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0');
        if (run && q > 0 && q <= 3 && q != ult) {
          ult = q;
          som('conta');
        }
        if (left <= 0) {
          navigator.vibrate?.(200);
          som('ja');
          nx();
        }
      };
      iv = setInterval(f, 200);
      f();
      $('ps').onclick = () => {
        run = !run;
        pausado = !run;
        if (run) {
          end = Date.now() + left;
          musica();
        } else {
          parar();
          figPausa = Math.max(0, performance.now() - figT0);
        }
        $('ps').textContent = run ? 'Pausar' : 'Continuar';
      };
    }
  }
  /* Aparelho ocupado ou dor: troca só neste treino */
  function escolher() {
    clearInterval(iv);
    parar();
    window.Voz?.parar();
    retomar = null;
    if ($('clk')) {
      const [m, q] = $('clk').textContent.split(':');
      steps[i] = { ...steps[i], falta: +m * 60 + +q };
    }
    const de = steps[i].id,
      usados = steps.map(t => t.id),
      op = [[-1, 'Mais fácil'], ...(lento(pf()) ? [] : [[1, 'Mais difícil']])]
        .map(([k, t]) => [viz(de, k, usados), t])
        .filter(([x]) => x && !(curto?.semPeso && comPeso(x)));
    outras(de, usados).forEach(x => op.push([x, 'Outra opção']));
    $('play').innerHTML =
      `<div class="row" style="justify-content:flex-end"><button ` +
      `class="link" id="volta">Voltar ao treino</button></div><div ` +
      `class="in" style="align-content:center;justify-items:stretch"><h2>` +
      `Trocar ${EX[de].n.toLowerCase()}</h2><p>Se doeu, escolha o mais ` +
      `fácil ou pule.</p>${op
        .map(
          ([x, t]) =>
            `<button class="ghost" data-x="` + x + `">` + t + `: ` + EX[x].n + `</button>`,
        )
        .join('')}<button ` +
      `class="btn" id="pula">Pular este exercício</button></div>`;
    painelMotivo(de);
    $('volta').onclick = show;
    $('play')
      .querySelectorAll('[data-x]')
      .forEach(
        b =>
          (b.onclick = () => {
            const x = b.dataset.x,
              q = D(x);
            for (let j = i; j < steps.length; j++)
              if (steps[j].id == de) {
                const meia = steps[j].leve ? 2 : 1;
                const sec = EX[x].time ? Math.round(q.sec / meia) : 0;
                steps[j] = { ...steps[j], id: x, sec, falta: 0 };
              }
            /* o novo exercício pode ter menos séries: tira as que sobram, com o descanso */
            for (let j = steps.length - 1; j > i; j--)
              if (steps[j].id == x && steps[j].s > q.sets) steps.splice(j - 1, 2);
            show();
          }),
      );
    $('pula').onclick = () => {
      const resto = steps
        .slice(i)
        .filter(t => t.id != de)
        .filter((t, j, a) => !t.rest || (j > 0 && !a[j - 1].rest && !a[j + 1]?.cool));
      steps.splice(i, steps.length - i, ...resto);
      if (i > 0 && steps[i].cool && steps[i - 1].rest) {
        steps.splice(i - 1, 1);
        i--;
      }
      show();
    };
  }
  try {
    if (rockLig) {
      AC ??= new (window.AudioContext || webkitAudioContext)();
      window.Banda?.carregar(AC);
    }
  } catch {}
  window.Extra?.acordar(true);
  $('dlg').showModal();
  show();
}
$('dlg').addEventListener('close', () => {
  if ($('dlg').open) return;
  window.Extra?.acordar(false);
  clearInterval(iv);
  parar();
  window.Treinador?.fechar();
  if (!$('dlg').open) window.Voz?.parar();
});
/* a música segue com o app em segundo plano; ao voltar, religa só se o aparelho a parou */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && $('dlg').open && $('pf') && (!rk || AC?.state != 'running')) retomar?.();
});
$('exList').addEventListener('click', e => {
  const id = e.target.closest('[data-cam]')?.dataset.cam;
  if (id) {
    const q = doseDe(id);
    treinar(id, EX[id].time ? q.sec : q.reps);
  }
});
