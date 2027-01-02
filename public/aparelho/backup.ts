// Backup dos dados em um arquivo e restauração em outro aparelho. Restaurar só
// acrescenta ou atualiza: nada é apagado.
(() => {
  const APP = 'passo-e-prato',
    VERSAO = 1,
    MAX = 200 * 1024 * 1024;
  const objeto = (v: unknown): v is Record<string, any> =>
    !!v && typeof v === 'object' && !Array.isArray(v);
  const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  const dia = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  // Tudo o que o app guarda no aparelho entra no backup, inclusive o que outras partes criarem com
  // este prefixo.
  const preferencia = (k: string) =>
    /^passo-prato-[\w-]+$/.test(k) &&
    k !== 'passo-prato-v1' &&
    k !== 'passo-prato-instalar' &&
    k !== 'passo-prato-baixar' &&
    !k.startsWith('passo-prato-avisos') &&
    !k.startsWith('passo-prato-entende');
  // Os textos vão parar na tela: tira < e > e chaves que mexem no protótipo.
  const limpar = (v: any, n = 0): any => {
    if (typeof v === 'string') return v.replace(/[<>]/g, '');
    if (n > 8) return null;
    if (Array.isArray(v)) return v.map(x => limpar(x, n + 1));
    if (!objeto(v)) return v;
    return Object.fromEntries(
      Object.entries(v)
        .filter(([k]) => !['__proto__', 'constructor', 'prototype'].includes(k) && !/[<>]/.test(k))
        .map(([k, x]) => [k, limpar(x, n + 1)]),
    );
  };
  const lista = (s: string) => {
    try {
      const x = JSON.parse(s!);
      return Array.isArray(x) && x.every(i => typeof i === 'string');
    } catch {
      return false;
    }
  };
  /* listas maiores que o limite comum: até 100 pratos e 200 nomes */
  const grande = (v: string) => v.length < 5e5 && !/[<>`\\]/.test(v);
  const VALORES: Record<string, (v: string) => boolean> = {
    'passo-prato-meus-pratos': grande,
    'passo-prato-nomes': grande,
    'passo-prato-cor': v => ['hora', 'viva', 'fria'].includes(v),
    'passo-prato-som': v => v === '0' || v === '1',
    'passo-prato-vibra': v => v === '0' || v === '1',
    'passo-prato-fixo': v => v === '0' || v === '1',
    'passo-prato-descanso': v => ['curto', 'normal', 'longo'].includes(v),
    'passo-prato-conferido': dia,
    'passo-prato-rock': v => v === '0' || v === '1',
    'passo-prato-musica': lista,
    'passo-prato-fotos': lista,
    'passo-prato-garrafa': (v: string) => v === '' || (+v >= 100 && +v <= 5000),
  };
  // Chaves novas passam se forem texto simples, sem caracteres que quebrem a tela.
  const simples = (v: string) => v.length < 1e5 && !/[<>`\\]/.test(v);
  const valorOk = (k: string, v: string) => (k in VALORES ? VALORES[k](v) : simples(v));
  const fotoOk = (f: unknown): f is FotoProgresso =>
    objeto(f) &&
    /^[\w-]{1,60}$/.test(f.id) &&
    dia(f.data) &&
    ['frente', 'lado', 'costas'].includes(f.pose) &&
    typeof f.img === 'string' &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(f.img);

  const PASSOS = ['fruta', 'verdura', 'feijao', 'integral', 'bebida', 'lanche'];
  const passo = (v: unknown) => PASSOS.includes(String(v));
  const inteiro = (v: unknown, de: number, ate: number) =>
    Number.isInteger(v) && (v as number) >= de && (v as number) <= ate;
  const talvez = (v: unknown, ok: (x: any) => boolean) => v === undefined || ok(v);
  const sim = (v: unknown) => typeof v === 'boolean';

  const semanaOk = (h: any) =>
    objeto(h) &&
    passo(h.id) &&
    inteiro(h.nivel, 1, 2) &&
    inteiro(h.meta, 2, 5) &&
    inteiro(h.feitos, 0, 7);

  const passoOk = (v: any) =>
    talvez(v.id, passo) &&
    talvez(v.nivel, x => inteiro(x, 1, 2)) &&
    talvez(v.meta, x => inteiro(x, 2, 5)) &&
    talvez(v.ini, dia) &&
    talvez(v.pausado, dia) &&
    talvez(v.como, x => ['facil', 'deu', 'dificil'].includes(x)) &&
    talvez(v.fora, sim) &&
    talvez(v.guardado, sim) &&
    talvez(v.ajustes, x => objeto(x) && Object.entries(x).every(([d, m]) => dia(d) && sim(m))) &&
    talvez(
      v.firmes,
      x => objeto(x) && Object.entries(x).every(([id, n]) => passo(id) && inteiro(n, 1, 2)),
    ) &&
    talvez(v.reoferta, x => Array.isArray(x) && x.every(passo)) &&
    talvez(v.hist, x => Array.isArray(x) && x.every(semanaOk));

  // Confere o formato do que o app conhece. Tipos novos (de versões com mais funções)
  // passam como estão.
  const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
  function docOk(v: unknown, { ex = [], mk = [] }: ContextoBackup): v is Registro {
    if (!objeto(v) || typeof v.type !== 'string' || ('date' in v && !dia(v.date))) return false;
    if (v.type === 'meal')
      return (
        dia(v.date) &&
        Array.isArray(v.items) &&
        v.items.every(
          (x: any) =>
            objeto(x) &&
            typeof x.n === 'string' &&
            num(x.kcal) &&
            num(x.p) &&
            (x.agua === undefined || num(x.agua)) &&
            (x.ing === undefined ||
              (Array.isArray(x.ing) && x.ing.every((i: unknown) => typeof i === 'string'))),
        )
      );
    if (v.type === 'treino') {
      if (v.fb !== undefined && typeof v.fb !== 'string') return false;
      if (v.dor !== undefined && !Array.isArray(v.dor)) return false;
    }
    if (v.type === 'treino')
      return (
        dia(v.date) &&
        typeof v.kind === 'string' &&
        (v.ids === undefined ||
          (Array.isArray(v.ids) && (!ex.length || v.ids.every(i => ex.includes(i)))))
      );
    if (v.type === 'med')
      return (
        dia(v.date) &&
        (!mk.length || mk.includes(v.k)) &&
        num(v.a) &&
        (v.b === undefined || num(v.b))
      );
    if (v.type === 'remedios')
      return (
        Array.isArray(v.lista) &&
        v.lista.every((x: any) => objeto(x) && typeof x.n === 'string' && /^\d\d:\d\d$/.test(x.h))
      );
    if (v.type === 'replano')
      return (
        dia(v.date) &&
        ['atraso', 'pulou', 'dormimal', 'cansado', 'semtempo'].includes(String(v.m)) &&
        (v.hora === undefined || HORA.test(String(v.hora))) &&
        (v.refs === undefined ||
          (objeto(v.refs) &&
            Object.entries(v.refs).every(([i, h]) => /^[0-3]$/.test(i) && HORA.test(String(h)))))
      );
    if (v.type === 'conselhos')
      return Array.isArray(v.l) && v.l.every((x: any) => objeto(x) && dia(x.d));
    if (v.type === 'acordar') return dia(v.date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v.h));
    if (v.type === 'pula') return dia(v.date) && Array.isArray(v.i) && v.i.every(num);
    if (v.type === 'agua') return dia(v.date) && num(v.n);
    if (v.type === 'passo') return passoOk(v);
    if (v.type === 'humor')
      return dia(v.date) && ['disposto', 'normal', 'cansado'].includes(String(v.v));
    if (v.type === 'deslize') return dia(v.date);
    if (v.type === 'pulo')
      return dia(v.date) && typeof v.id === 'string' && (!ex.length || ex.includes(v.id));
    if (v.type === 'evento')
      return (
        dia(v.date) &&
        dia(v.ate) &&
        typeof v.palavra === 'string' &&
        v.palavra.length <= 30 &&
        ['festa', 'semtempo', 'viagem', 'doente', 'chuva', 'semacademia'].includes(String(v.tipo))
      );
    if (v.type === 'conto')
      return (
        dia(v.date) &&
        ['incomodo', 'data', 'meta'].includes(String(v.a)) &&
        typeof v.txt === 'string' &&
        v.txt.length <= 80 &&
        (v.quando === undefined || dia(v.quando))
      );
    if (v.type === 'dia')
      return (
        dia(v.date) &&
        ['forca', 'caminhada', 'descanso'].includes(String(v.k)) &&
        (v.v === undefined || v.v === 'A' || v.v === 'B') &&
        (v.min === undefined || num(v.min))
      );
    if (v.type === 'carga')
      return dia(v.date) && typeof v.id === 'string' && num(v.kg) && num(v.reps) && num(v.at);
    if (v.type === 'teste')
      return (
        dia(v.date) && objeto(v.v) && Object.values(v.v).every((x: any) => objeto(x) && num(x.n))
      );
    return true;
  }

  function perfilOk(p: unknown, { def = {}, ex = [] }: ContextoBackup) {
    if (!objeto(p)) return null;
    const o: any = {};
    for (const [k, v] of Object.entries(p)) {
      if (k in def) {
        const d = def[k];
        if (
          Array.isArray(d)
            ? !Array.isArray(v)
            : objeto(d)
              ? !objeto(v)
              : d === null
                ? !(v === null || objeto(v))
                : typeof v !== 'string'
        )
          continue;
      }
      o[k] = v;
    }
    /* as mesmas faixas do formulário: fora delas, o valor não entra */
    const FAIXA = { idade: [12, 110], peso: [25, 350], altura: [100, 230] };
    for (const [k, [a, b]] of Object.entries(FAIXA))
      if (o[k] && !(+o[k] >= a && +o[k] <= b)) delete o[k];
    for (const k of ['hcafe', 'halm', 'hlan', 'hjan', 'hdorme', 'hacorda', 'hora'])
      if (o[k] && !/^([01]\d|2[0-3]):[0-5]\d$/.test(o[k])) delete o[k];
    if (o.orc && !(+o.orc >= 0)) delete o.orc;
    if (o.meta == 'eu' && !(+o.mkcal >= (o.sexo == 'm' ? 1500 : 1200) && +o.mkcal <= 6000))
      delete o.meta;
    if (o.meta == 'eu' && !(+o.mprot >= 20 && +o.mprot <= 350)) delete o.meta;
    if (o.troca && ex.length)
      o.troca = Object.fromEntries(
        Object.entries(o.troca as Record<string, string>).filter(
          ([a, b]) => ex.includes(a) && ex.includes(b),
        ),
      );
    return o;
  }

  // Lê o texto do arquivo. Devolve { erro } ou os dados já conferidos.
  function ler(
    texto: string,
    ctx: ContextoBackup = {},
  ): { erro: string } | (BackupLido & { erro?: undefined }) {
    let j;
    try {
      j = JSON.parse(texto);
    } catch {
      return { erro: 'Este arquivo não é um backup do app, ou está incompleto.' };
    }
    if (!objeto(j) || j.app !== APP)
      return { erro: 'Este arquivo não é um backup do Passo e Prato.' };
    if (!Number.isInteger(j.versao) || j.versao < 1)
      return { erro: 'Este backup está sem a versão e não pode ser lido.' };
    if (j.versao > VERSAO)
      return {
        erro:
          'Este backup foi feito por uma versão mais nova do ' +
          'app. Atualize o app e tente de novo.',
      };
    if (!objeto(j.docs)) return { erro: 'Este backup está incompleto.' };
    const docs: Docs = {};
    let ignorados = 0;
    for (const [id, bruto] of Object.entries(j.docs)) {
      const v = limpar(bruto);
      if (
        /^[\w-]{1,120}$/.test(id) &&
        !['perfil', '__proto__', 'constructor', 'prototype'].includes(id) &&
        docOk(v, ctx)
      )
        docs[id] = v;
      else ignorados++;
    }
    const prof = perfilOk(limpar(j.prof), ctx);
    const local = Object.fromEntries(
      Object.entries(objeto(j.local) ? j.local : {}).filter(
        ([k, v]) => preferencia(k) && typeof v === 'string' && valorOk(k, v),
      ),
    );
    const lista = Array.isArray(j.fotos) ? j.fotos : [];
    const fotos = lista
      .filter(fotoOk)
      .map(({ id, data, pose, img }: FotoProgresso) => ({ id, data, pose, img }));
    ignorados += lista.length - fotos.length;
    if (!prof && !Object.keys(docs).length && !fotos.length)
      return { erro: 'Este backup não tem dados para restaurar.' };
    return { prof, docs, local, fotos, ignorados, criado: dia(j.criado) ? j.criado : '' };
  }

  function montar(
    { prof, docs }: DadosBackup,
    local: Record<string, string | null>,
    fotos: FotoProgresso[],
    criado: string,
  ) {
    return JSON.stringify({
      app: APP,
      versao: VERSAO,
      criado,
      prof,
      docs,
      local,
      ...(fotos.length ? { fotos } : {}),
    });
  }

  // Os códigos das fotos doadas se somam, para dar para apagar todas no aparelho novo.
  function juntarCodigos(a: string | null, b: string | null) {
    const lista = (s: string) => {
      try {
        const x = JSON.parse(s!);
        return Array.isArray(x) ? x.filter(i => typeof i === 'string') : [];
      } catch {
        return [];
      }
    };
    return JSON.stringify([...new Set([...lista(a!), ...lista(b!)])]);
  }

  // Preferência restaurada: a do arquivo vale, menos nos casos em que se perderia algo.
  function juntar(k: string, atual: string | null, doArquivo: string) {
    if (k === 'passo-prato-fotos') return juntarCodigos(atual, doArquivo);
    // restaurar um arquivo velho não faz o lembrete esquecer um backup mais recente
    // nem o aviso de perfil em dia volta antes da hora
    const datas = ['passo-prato-backup-data', 'passo-prato-conferido'];
    if (datas.includes(k) && atual! > doArquivo) return atual;
    return doArquivo;
  }

  let api: ApiBackup | null = null,
    lido: BackupLido | null = null;
  const $ = (id: string) => document.getElementById(id);
  const preferencias = () => {
    const o: Record<string, string | null> = {};
    for (const k of Guardado.chaves()) if (preferencia(k)) o[k] = Guardado.ler(k);
    return o;
  };
  const hoje = () => new Date().toLocaleDateString('sv');
  const msg = (t: string) => {
    $('bkMsg')!.textContent = t;
  };
  const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

  /* ---------- Lembrete mensal ---------- */
  const CHAVE = 'passo-prato-backup-data',
    PRAZO = 30;
  let adiado = false,
    pediu = false;
  const ler1 = () => {
    return Guardado.ler(CHAVE) || '';
  };
  const anotar = () => {
    Guardado.gravar(CHAVE, hoje());
  };
  const dias = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);

  // Conta a partir do último backup (ou "Depois"); sem nenhum, do registro mais antigo.
  function vencido(docs: Record<string, Registro>, ultimo: string, agora: string) {
    const datas = Object.values(docs)
      .map(v => v?.date)
      .filter(dia)
      .sort();
    if (!datas.length) return false;
    return dias(dia(ultimo) ? ultimo : datas[0]!, agora) >= PRAZO;
  }

  function lembrar() {
    const caixa = $('bkLembra');
    if (!caixa || !api || window.claude) return;
    const { docs } = api.dados();
    // pede ao navegador para não apagar os dados quando faltar espaço
    if (!pediu && Object.keys(docs).length) {
      pediu = true;
      navigator.storage?.persist?.().catch(e => Erros.anotar('backup.lembrar', e));
    }
    const mostrar = !adiado && vencido(docs, ler1(), hoje());
    caixa.hidden = !mostrar;
    if (!mostrar || caixa.childElementCount) return;
    caixa.innerHTML = `
      <p><b>Faz um mês sem backup.</b> Se o navegador apagar os dados, eles se perdem.</p>
      <div class="row">
        <button class="btn" type="button" id="bkAgora">Salvar backup</button>
        <button class="link" type="button" id="bkDepois">Depois</button>
      </div>`;
    $('bkAgora')!.onclick = async () => {
      if (await salvar()) api!.toast('Backup salvo. O arquivo tem dados de saúde: guarde bem.');
    };
    $('bkDepois')!.onclick = () => {
      adiado = true;
      anotar();
      caixa.hidden = true;
    };
  }

  async function salvar() {
    if (!api!.pronto()) return;
    let fotos: FotoProgresso[] = [];
    try {
      if ($('bkFotos')!.checked) fotos = await window.Fotos.todas();
    } catch {
      msg('Não consegui ler as fotos. Desmarque a opção das fotos e tente de novo.');
      return;
    }
    const nome = `passo-e-prato-backup-${hoje()}.json`;
    let arquivo;
    try {
      const texto = montar(api!.dados(), preferencias(), fotos, hoje());
      arquivo = new Blob([texto], { type: 'application/json' });
    } catch {
      arquivo = null;
    }
    if (!arquivo || arquivo.size > MAX) {
      msg('O backup ficou grande demais. Desmarque as fotos e tente de novo.');
      return;
    }
    const u = URL.createObjectURL(arquivo);
    const a = document.createElement('a');
    a.href = u;
    a.download = nome;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 30000);
    const com = fotos.length ? ' com ' + plural(fotos.length, 'foto', 'fotos') : ' sem fotos';
    msg(`Arquivo ${nome} salvo${com}. Ele não tem senha: guarde em um lugar só seu.`);
    anotar();
    lembrar();
    return true;
  }

  async function escolher(e: Event) {
    const f = (e.target as unknown as Element).files![0];
    e.target!.value = '';
    lido = null;
    $('bkConf')!.hidden = true;
    if (!f) return;
    if (f.size > MAX) {
      msg('Arquivo grande demais para ser um backup do app.');
      return;
    }
    let r: BackupLido & { erro?: string };
    try {
      r = ler(await f.text(), api!.ctx) as BackupLido;
    } catch {
      r = { erro: 'Não consegui ler este arquivo.' } as typeof r;
    }
    if (r.erro) {
      msg(r.erro + ' Nada foi alterado.');
      return;
    }
    lido = r;
    msg('');
    const data = r.criado ? ' de ' + r.criado.split('-').reverse().join('/') : '';
    const registros = plural(Object.keys(r.docs).length, 'registro', 'registros');
    const fotos = plural(r.fotos.length, 'foto', 'fotos');
    const perfil = r.prof ? ' e o perfil' : '';
    const um = 'item com defeito será ignorado';
    const varios = 'itens com defeito serão ignorados';
    const ruins = r.ignorados ? ` ${plural(r.ignorados, um, varios)}.` : '';
    $('bkResumo')!.textContent =
      `Backup${data}: ${registros}, ${fotos}${perfil}.${ruins}` +
      ' Nada do que está neste aparelho será apagado,' +
      ' mas o perfil e os registros repetidos passam a ser os do arquivo.';
    $('bkConf')!.hidden = false;
  }

  async function restaurar() {
    const r = lido as BackupLido | null;
    if (!r) return;
    lido = null;
    $('bkConf')!.hidden = true;
    const erro = api!.importar(r.prof, r.docs);
    if (erro) {
      msg(erro);
      return;
    }
    let aviso = '';
    if (r.fotos.length) {
      try {
        await window.Fotos.somar(r.fotos);
      } catch {
        aviso = ' As fotos não couberam neste navegador.';
      }
    }
    let mudou = false;
    for (const [k, v] of Object.entries(r.local)) {
      try {
        const atual = Guardado.ler(k),
          novo = juntar(k, atual, v);
        if (atual !== novo && Guardado.gravar(k, novo!)) mudou = true;
      } catch (e) {
        Erros.anotar('backup.restaurar', e);
      }
    }
    const fim = 'Dados restaurados.' + aviso;
    // As preferências (sons, cores, música) só são lidas na abertura do app.
    if (mudou && !api!.conta()) {
      try {
        sessionStorage.setItem('passo-prato-restaurado', fim);
        location.reload();
        return;
      } catch (e) {
        Erros.anotar('backup.restaurar', e);
      }
    }
    msg(fim);
  }

  function iniciar(a: ApiBackup) {
    api = a;
    const s = $('bkS');
    if (!s || window.claude) return;
    s.hidden = false;
    s.innerHTML = `
      <h2>Backup</h2>
      <p style="margin:8px 0 10px">
        Salve seus dados em um arquivo para guardar ou levar para outro celular.
      </p>
      <p class="note" style="margin-bottom:10px">
        O arquivo tem dados de saúde e não tem senha.
        Quem abrir o arquivo consegue ler. Envie só para você.
      </p>
      <div class="chips">
        <label>
          <input type="checkbox" id="bkFotos">
          <span>Incluir minhas fotos de progresso (fotos do corpo)</span>
        </label>
      </div>
      <div class="row" style="margin-top:10px">
        <button class="btn" type="button" id="bkSalvar">Salvar backup</button>
        <label class="ghost" style="display:inline-flex;align-items:center;cursor:pointer">
          Restaurar backup
          <input type="file" id="bkArq" accept=".json,application/json"
            style="position:absolute;opacity:0;width:1px;height:1px">
        </label>
      </div>
      <div id="bkConf" class="note" style="margin-top:12px" hidden>
        <p id="bkResumo"></p>
        <div class="row">
          <button class="btn" type="button" id="bkSim">Restaurar</button>
          <button class="link" type="button" id="bkNao">Cancelar</button>
        </div>
      </div>
      <p id="bkMsg" class="small" role="status" style="margin-top:10px"></p>`;
    $('bkSalvar')!.onclick = salvar;
    $('bkArq')!.onchange = escolher;
    $('bkSim')!.onclick = restaurar;
    $('bkNao')!.onclick = () => {
      lido = null;
      $('bkConf')!.hidden = true;
      msg('Nada foi alterado.');
    };
    try {
      const t = sessionStorage.getItem('passo-prato-restaurado');
      if (t) {
        sessionStorage.removeItem('passo-prato-restaurado');
        msg(t);
        api.toast(t);
      }
    } catch (e) {
      Erros.anotar('backup.iniciar', e);
    }
    lembrar();
  }

  globalThis.Backup = { iniciar, lembrar, vencido, ler, montar, juntarCodigos };
})();
