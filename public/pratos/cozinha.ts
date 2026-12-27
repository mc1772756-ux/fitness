/* Modo cozinha: um passo da receita por vez, em letra grande, com a tela acesa e um contador
   nos passos de espera. O botão entra na receita junto com os desenhos (pratos/abrir.js). */
(() => {
  const ESPERA =
    /cozinhe|\basse\b|\bferva|hidrate|tampe|tampad|pressão|geladeira|descans|vapor|micro-ondas|forno|congele/i;
  const TEMPO = /(\d+)\s*(minutos?|min\b|horas?)/i;
  const SEM_TEMPO = 5;

  /* minutos que o passo pede; 0 se ele não diz */
  const minutos = (texto: string) => {
    const [, n, unidade] = TEMPO.exec(texto) || [];
    return n ? +n * (/^h/i.test(unidade) ? 60 : 1) : 0;
  };
  const espera = (texto: string) => !!minutos(texto) || ESPERA.test(texto);

  const relogio = (seg: number) => {
    const h = Math.floor(seg / 3600),
      m = Math.floor(seg / 60) % 60,
      s = String(seg % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
  };

  /* fim = hora em que acaba; sem fim, está parado com "resta" segundos */
  interface Contador {
    receita: string;
    passo: number;
    total: number;
    resta: number;
    fim: number;
  }
  const contadores = new Map<string, Contador>();
  let tique = 0,
    receita = '',
    passos: { texto: string; svg: string }[] = [],
    atual = 0,
    trava: WakeLockSentinel | null = null,
    pedindo = false;

  let caixa: HTMLDialogElement | null = null;
  const q = (s: string) => caixa!.querySelector<HTMLElement>(`[data-c="${s}"]`)!;

  async function acender() {
    if (trava || pedindo || !caixa?.open) return;
    pedindo = true;
    try {
      const nova = await navigator.wakeLock?.request('screen');
      if (!caixa.open) await nova?.release();
      else if (nova) {
        trava = nova;
        nova.addEventListener('release', () => {
          if (trava === nova) trava = null;
        });
      }
    } catch (e) {
      Erros.anotar('pratos/cozinha.acender', e);
    }
    pedindo = false;
    q('tela').hidden = !!trava;
  }
  const apagar = () => {
    trava?.release().catch(e => Erros.anotar('pratos/cozinha.apagar', e));
    trava = null;
  };

  const chave = () => `${receita}|${atual}`;
  const segundos = (c: Contador) =>
    c.fim ? Math.max(0, Math.ceil((c.fim - Date.now()) / 1000)) : c.resta;
  const doPasso = () => {
    const total = (minutos(passos[atual].texto) || SEM_TEMPO) * 60;
    return contadores.get(chave()) || { receita, passo: atual, total, resta: total, fim: 0 };
  };

  function avisar(c: Contador) {
    const frase = `Tempo do passo ${c.passo + 1}: ${c.receita}.`;
    navigator.vibrate?.([300, 150, 300, 150, 300]);
    som('serie');
    if (caixa?.open) q('aviso').textContent = frase;
    else toast(frase);
  }

  function contar() {
    for (const c of contadores.values())
      if (c.fim && !segundos(c)) {
        c.fim = 0;
        c.resta = 0;
        avisar(c);
      }
    if (![...contadores.values()].some(c => c.fim)) {
      clearInterval(tique);
      tique = 0;
    }
    if (caixa?.open) contadoresNaTela();
  }

  /* o contador deste passo e os que correm em outros passos */
  function contadoresNaTela() {
    const tem = espera(passos[atual].texto) || contadores.has(chave());
    q('contador').hidden = !tem;
    if (tem) {
      const c = doPasso(),
        seg = segundos(c);
      q('tempo').textContent = seg ? relogio(seg) : 'Pronto!';
      q('iniciar').textContent = c.fim ? 'Pausar' : !seg ? 'De novo' : 'Iniciar';
      q('semTempo').hidden = !!minutos(passos[atual].texto) || contadores.has(chave());
    }
    const outros = [...contadores.values()].filter(
      c => c.fim && !(c.receita === receita && c.passo === atual),
    );
    q('outros').innerHTML = outros
      .map(c => {
        const daqui = c.receita === receita;
        const onde = daqui ? `Passo ${c.passo + 1}` : esc(c.receita);
        return (
          `<button type="button" class="fchip"${daqui ? ` data-ir="${c.passo}"` : ' disabled'}>` +
          `${onde}: ${relogio(segundos(c))}</button>`
        );
      })
      .join('');
  }

  function mostrar() {
    const { texto, svg } = passos[atual];
    q('num').textContent = `Passo ${atual + 1} de ${passos.length}`;
    q('desenho').innerHTML = svg;
    q('texto').textContent = texto;
    q('aviso').textContent = '';
    (q('voltar') as HTMLButtonElement).disabled = !atual;
    q('seguir').textContent = atual < passos.length - 1 ? 'Próximo' : 'Concluir';
    q('corpo').scrollTop = 0;
    contadoresNaTela();
  }

  /* mexe no contador do passo: começa, pausa ou muda o tempo */
  function mexer(acao: string) {
    const c = doPasso();
    let seg = segundos(c);
    if (acao === 'menos' || acao === 'mais') {
      seg = Math.max(60, seg + (acao === 'mais' ? 60 : -60));
      c.total = Math.max(c.total, seg);
      c.fim &&= Date.now() + seg * 1000;
      c.resta = seg;
    } else if (c.fim) {
      c.resta = seg;
      c.fim = 0;
    } else {
      c.resta = seg || c.total;
      c.fim = Date.now() + c.resta * 1000;
      tique ||= setInterval(contar, 500);
    }
    contadores.set(chave(), c);
    q('aviso').textContent = '';
    contadoresNaTela();
  }

  function clique(e: MouseEvent) {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const acao = b.dataset.c;
    if (acao === 'fechar') return caixa!.close();
    if (b.dataset.ir) atual = +b.dataset.ir;
    else if (acao === 'voltar') atual--;
    else if (acao === 'seguir') {
      if (atual === passos.length - 1) return caixa!.close();
      atual++;
    } else return mexer(acao === 'iniciar' || acao === 'menos' || acao === 'mais' ? acao : '');
    mostrar();
  }

  function montar() {
    if (caixa) return;
    caixa = document.createElement('dialog');
    caixa.className = 'cozinha';
    caixa.setAttribute('aria-label', 'Modo cozinha');
    caixa.innerHTML =
      '<header><b data-c="num"></b>' +
      '<button type="button" class="x" data-c="fechar" aria-label="Fechar">×</button></header>' +
      '<div class="corpo" data-c="corpo"><p class="nome" data-c="nome"></p>' +
      '<div data-c="desenho"></div><p class="passo-texto" data-c="texto" aria-live="polite"></p>' +
      '<div class="contador" data-c="contador"><p class="tempo" data-c="tempo"></p>' +
      '<p class="dim small" data-c="semTempo">A receita não diz o tempo: ajuste se precisar.</p>' +
      '<div class="row"><button type="button" class="ghost" data-c="menos">−1 min</button>' +
      '<button type="button" class="btn" data-c="iniciar"></button>' +
      '<button type="button" class="ghost" data-c="mais">+1 min</button></div></div>' +
      '<p class="tip" data-c="aviso" role="alert"></p>' +
      '<div class="row" data-c="outros"></div>' +
      '<details><summary>Ingredientes</summary><p data-c="ingredientes"></p></details>' +
      '<p class="dim small" data-c="tela" hidden>Este aparelho pode apagar a tela sozinho.</p>' +
      '</div><footer><button type="button" class="ghost" data-c="voltar">Voltar</button>' +
      '<button type="button" class="btn" data-c="seguir"></button></footer>';
    caixa.addEventListener('click', clique);
    caixa.addEventListener('close', apagar);
    document.body.append(caixa);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      contar();
      acender();
    });
  }

  function abrir(nome: string, lista: typeof passos, ingredientes: string) {
    if (!lista.length) return;
    montar();
    if (nome !== receita) atual = 0;
    receita = nome;
    passos = lista;
    atual = Math.min(atual, lista.length - 1);
    q('nome').textContent = nome;
    q('ingredientes').textContent = ingredientes;
    q('tela').hidden = true;
    caixa!.showModal();
    mostrar();
    acender();
  }

  window.Cozinha = { abrir, minutos, espera, relogio };
})();
