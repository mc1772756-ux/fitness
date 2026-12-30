// O que a pessoa conta (incômodo, data marcada, meta). Só guarda depois do botão "Guardar".
(() => {
  const PARTES: Record<string, string> = {
    joelho: 'joelho',
    ombro: 'ombro',
    costas: 'costas',
    lombar: 'lombar',
    quadril: 'quadril',
    tornozelo: 'tornozelo',
    punho: 'punho',
    cotovelo: 'cotovelo',
    pescoco: 'pescoço',
    canela: 'canela',
    pe: 'pé',
  };
  const INCOMODO = /\b(incomod\w*|doi|doeu|doendo|dolorido|dolorida|dor)\b/;
  const PARTE = new RegExp(`\\b(${Object.keys(PARTES).join('|')})s?\\b`);
  const MARCADA =
    /\b(casamento|formatura|viagem|prova|festa|corrida|aniversario|ferias|concurso|batizado)\b/;
  const META = /^(quero|queria|minha meta|meu objetivo|meu sonho)\b/;
  /* doença, remédio, gravidez, exame e tristeza não ficam guardados */
  const PRIVADO = new RegExp(
    '\\b(doenc\\w*|diabet\\w*|cancer|hipertens\\w*|gravid\\w*|gestante|exame\\w*|cirurgia|' +
      'operac\\w*|peso|pesar' +
      '|emagrec\\w*|engord\\w*|gordura|quilos?|kg|hernia|artrose|triste\\w*|depress\\w*|ansiedade|terapia|psic\\w*)\\b',
  );
  const MAX = 10;
  const SAUDE = /\b(doenc\w*|diabet\w*|hipertens\w*|gravid\w*|gestante|cirurgia|hernia|artrose)\b/;

  /* outro nome próprio no meio da frase: não guarda dado de terceiros */
  const temNome = (original: string) =>
    original
      .split(/\s+/)
      .slice(1)
      .some(w => /^[A-ZÀ-Ú][a-zà-ú]{2,}/.test(w));

  /* `t` sem acento, `original` como a pessoa escreveu */
  function achar(t: string, original: string, hoje: string): Conto | null {
    const d = Datas.achar(t, hoje);
    const parte = PARTE.exec(t)?.[1];
    let c: Conto | null = null;
    if (parte && INCOMODO.test(t)) c = { a: 'incomodo', parte: PARTES[parte], txt: PARTES[parte] };
    else if (/\b(meu|minha)\b/.test(t) && MARCADA.test(t) && d && diasEntre(hoje, d.de) > 7)
      c = { a: 'data', txt: MARCADA.exec(t)![1], quando: d.de };
    else if (META.test(t)) c = { a: 'meta', txt: original.trim().slice(0, 80) };
    else if (PRIVADO.test(t) && /\b(meu|minha|estou|to|tenho|fiz|vou)\b/.test(t))
      c = { a: 'privado', txt: SAUDE.test(t) ? 'saude' : '' };
    if (!c || c.a == 'privado') return c;
    if (PRIVADO.test(t)) return { a: 'privado', txt: SAUDE.test(t) ? 'saude' : '' };
    if (c.a == 'meta' && temNome(original)) return { a: 'privado', txt: 'nome' };
    return c;
  }

  const lista = () =>
    Object.entries(docs)
      .filter(([, v]) => v.type == 'conto')
      .map(([chave, v]) => ({ chave, ...v }) as unknown as ContoSalvo)
      .sort((a, b) => a.date.localeCompare(b.date));

  function frase(c: Conto) {
    if (c.a == 'incomodo') return `Incômodo: ${c.parte}`;
    if (c.a == 'data')
      return `${c.txt[0].toUpperCase() + c.txt.slice(1)}: ${Datas.extenso(c.quando!)}`;
    return `Meta: ${c.txt}`;
  }

  const ativos = () => lista().filter(c => !c.fim && !(c.a == 'data' && c.quando! < today()));

  function guardar(c: Conto) {
    if (!ready() || ativos().length >= MAX) return false;
    const chave = 'conto-' + Date.now();
    save(chave, { type: 'conto', ...c, date: today() } as unknown as Registro);
    toast('Guardado.', 'Desfazer', () => save(chave, null));
    return true;
  }
  function apagar(chave: string) {
    const antes = docs[chave] ? { ...docs[chave] } : null;
    if (!antes || !ready()) return;
    save(chave, null);
    toast('Apagado.', 'Desfazer', () => save(chave, antes));
  }
  function mudar(chave: string, campos: Partial<ContoSalvo>) {
    if (ready() && docs[chave]) save(chave, { ...docs[chave]!, ...campos } as unknown as Registro);
  }

  /* cartão da lupa: mostra exatamente o que vai ficar salvo */
  function cartao(c: Conto): RespostaLupa {
    if (c.a == 'privado')
      return {
        t: 'Isso eu não guardo',
        linhas:
          c.txt == 'saude'
            ? ['Doença, cirurgia e gravidez ficam no Perfil, que cuida do treino.']
            : ['Não guardo nome de outra pessoa, remédio, exame nem como você se sente.'],
        b: c.txt == 'saude' ? [{ r: 'Abrir o Perfil', faz: () => Memoria.ir('perfil') }] : [],
      };
    if (ativos().length >= MAX)
      return {
        t: 'Já guardo 10 coisas',
        linhas: ['Apague uma em "O que você sabe de mim?".'],
        b: [],
      };
    return {
      t: 'Quer que eu guarde isto?',
      linhas: [
        frase(c),
        'Fica só neste aparelho e entra no seu arquivo de backup.',
        ...(c.a == 'incomodo' ? ['Daqui a 7 dias eu pergunto como está.'] : []),
      ],
      b: [
        {
          r: 'Guardar',
          faz: () => ({ t: guardar(c) ? 'Guardado.' : 'Não deu para guardar.', linhas: [], b: [] }),
        },
      ],
    };
  }

  window.Contos = { achar, lista, frase, guardar, apagar, mudar, cartao };
})();
