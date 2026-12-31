// Na tela: a sugestão na lupa ("Você quer...?") e o botão de baixar nos Ajustes.
(() => {
  type Juntar = (r: RespostaLupa, antes: boolean) => void;
  const botao = (r: string, faz: () => void | RespostaLupa) => ({ r, faz });
  const ir = (aba: string, alvo?: string) => () => Memoria.ir(aba, alvo);
  const responder = (id: string, texto: string) => () => window.Respostas!.responder(id, texto);

  /* função → botão que leva até ela */
  function botoes(s: SugestaoEntende, texto: string): RespostaLupa['b'] {
    const carga = /peso|carga|kg|quilo/i.test(texto) ? 'peso' : 'quando';
    const B: Record<string, RespostaLupa['b'][number]> = {
      o_que_comer: botao('Ver o que comer', responder('comer', texto)),
      quanto_falta: botao('Ver quanto falta', responder('falta', texto)),
      por_que_mudou: botao('Ver o que mudou', responder('mudou', texto)),
      proximo_treino: botao('Ver o próximo treino', responder('proximo', texto)),
      treino_curto: botao('Ver o treino curto', responder('quinze', texto)),
      historico_treino: botao('Ver o que já fiz', responder(carga, texto)),
      o_que_sabe: botao('Ver o que anotei', responder('sabe', texto)),
      trocar_prato: botao('Trocar o prato na Dieta', ir('dieta')),
      como_preparar: botao('Abrir as receitas', ir('dieta')),
      lista_compras: botao('Abrir a lista de compras', ir('dieta', 'compras')),
      como_fazer_exercicio: botao('Abrir os exercícios', ir('exercicio')),
      replanejar: botao('Refazer o dia', () => {
        Memoria.ir('inicio');
        setTimeout(() => window.MeuDia?.propor('atraso'), 80);
      }),
      simular_futuro: botao('Testar o futuro', () => ({
        t: 'Pergunte com "e se"',
        linhas: [],
        b: [],
        fichas: ['E se eu treinar 3 vezes?', 'E se eu parar 2 semanas?'],
      })),
      ver_evolucao: botao('Ver minha evolução', ir('perfil', 'relS')),
      lembretes_ajustes: botao('Abrir os Ajustes', ir('ajustes')),
      musica_caminhada: botao('Ir para o Exercício', ir('exercicio')),
      compartilhar_treino: botao('Compartilhar o treino', ir('exercicio', 'compartilhar')),
      perfil_saude: botao('Abrir o Perfil', ir('perfil')),
    };
    const F: Record<string, RespostaLupa['b'][number]> = {
      comida: botao('Anotar comida', ir('dieta')),
      agua: botao('Anotar água', ir('dieta')),
      sono: botao('Anotar o sono', ir('dormir')),
      cansaco: botao('Estou cansado', responder('cansado', texto)),
      treino: botao('Marcar o treino', ir('exercicio')),
      dor: botao('Falar da dor', ir('exercicio')),
      pulou: botao('Ver as refeições', ir('dieta')),
      atraso: B.replanejar,
      evento: B.replanejar,
    };
    if (s.f != 'anotar') return B[s.f] ? [B[s.f]] : [];
    return [...new Set(s.fatos.map(f => F[f]))].filter(Boolean).slice(0, 3);
  }

  /* quantas vezes a pessoa disse "Não é isso" a cada função; a frase não é guardada */
  const NAO = 'passo-prato-entende-nao';
  const recusas = () => Guardado.lerJson<Record<string, number>>(NAO, {});

  // ---- lupa ----
  let motor: Worker | null = null,
    pedido = 0,
    espera = 0;
  const esperando = new Map<number, (d: { f?: number[]; t?: number[]; erro?: string }) => void>();

  function perguntar(cfg: CfgEntende, frase: string) {
    if (!motor) {
      motor = new Worker('entende/motor.js');
      motor.onmessage = e => {
        esperando.get(e.data.id)?.(e.data);
        esperando.delete(e.data.id);
      };
    }
    const id = ++pedido;
    return new Promise<{ f?: number[]; t?: number[]; erro?: string }>(ok => {
      esperando.set(id, ok);
      motor!.postMessage({ id, cfg, frase, partes: window.EntendeEscolher.pedacos(frase) });
    });
  }

  /* chamada a cada letra: só pergunta quando a pessoa para de digitar */
  function sugerir(texto: string, doCodigo: RespostaLupa[], atual: () => boolean, juntar: Juntar) {
    clearTimeout(espera);
    if (texto.trim().split(/\s+/).length < 2 || texto.length > 200) return;
    espera = window.setTimeout(async () => {
      try {
        if (!(await window.EntendeGuardar.pronto()) || !atual()) return;
        const cfg = await window.EntendeGuardar.ler();
        const saida = await perguntar(cfg, texto.trim());
        if (saida.erro) throw new Error(saida.erro);
        if (!atual()) return;
        const feito = doCodigo.map(r => r.f).filter(Boolean) as string[];
        const probs = { f: saida.f!, t: saida.t! };
        const s = window.EntendeEscolher.escolher(probs, cfg, feito, recusas());
        const b = s ? botoes(s, texto) : [];
        if (!b.length) return;
        const t = doCodigo.length ? 'Ou você quer isto?' : 'Você quer isto?';
        const nao = botao('Não é isso', () => {
          Guardado.gravar(
            NAO,
            JSON.stringify({ ...recusas(), [s!.f]: (recusas()[s!.f] || 0) + 1 }),
          );
          return { t: 'Anotado. Vou sugerir isso menos.', linhas: [], b: [] };
        });
        juntar({ t, linhas: [], b: [...b, nao] }, !doCodigo.length);
      } catch (e) {
        Erros.anotar('entende.tela.sugerir', e);
      }
    }, 600);
  }

  // ---- ajustes ----
  const liga = document.getElementById('entendeB') as HTMLButtonElement | null,
    nota = document.getElementById('entendeT');

  async function pintar() {
    if (!liga || !nota || liga.disabled) return;
    const tem = await window.EntendeGuardar.pronto();
    liga.textContent = tem ? 'Apagar' : 'Baixar (80 MB)';
    liga.dataset.tem = tem ? '1' : '';
    nota.textContent = tem
      ? 'Ligado. A lupa sugere onde ir. A frase não sai do aparelho.'
      : 'Uma IA pequena ajuda a lupa a entender o que você escreve. Use no Wi-Fi.';
  }

  if (liga && nota) {
    liga.onclick = async () => {
      if (liga.dataset.tem) {
        motor?.terminate();
        motor = null;
        await window.EntendeGuardar.apagar();
        return pintar();
      }
      liga.disabled = true;
      try {
        await window.EntendeGuardar.baixar((n, total) => {
          liga.textContent = `Baixando ${Math.round((n / total) * 100)}%`;
        });
        liga.disabled = false;
        await pintar();
      } catch (e) {
        Erros.anotar('entende.tela.baixar', e);
        liga.disabled = false;
        liga.textContent = 'Tentar de novo';
        nota.textContent = 'Não baixou. Confira a internet e o espaço no aparelho.';
      }
    };
    Design.aoPintar(() => {
      if (tab == 'ajustes') pintar().catch(e => Erros.anotar('entende.tela.pintar', e));
    });
  }

  window.Entende = { sugerir, botoes };
})();
