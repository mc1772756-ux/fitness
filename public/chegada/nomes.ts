/* Nome de quem usa o app. Fica só no aparelho; é falado antes e depois do treino.
   Sugestões: os 300 primeiros nomes mais comuns do Brasil, na ordem do IBGE (Censo 2022).
   O IBGE publica sem acento; os acentos abaixo são a grafia mais usual. */
(() => {
  const LISTA = (
    'Maria José Ana João Antônio Francisco Pedro Carlos Lucas Luiz Paulo Gabriel Marcos ' +
    'Davi Rafael Luís Daniel Miguel Gustavo Felipe Guilherme Francisca Eduardo Matheus ' +
    'Júlia Bruno Marcelo Arthur Leonardo Rodrigo André Antônia Juliana Adriana Fernanda ' +
    'Márcia Samuel Fernando Patrícia Fábio Raimundo Amanda Vitor Alice Letícia Laura ' +
    'Aline Manoel Mateus Leandro Bruna Thiago Mariana Jéssica Sandra Anderson Beatriz ' +
    'Vitória Camila Larissa Márcio Ricardo Alexandre Jorge Gabriela Luciana Enzo Diego ' +
    'Vanessa Vinícius Edson Roberto Helena Luana Victor Tiago Isabela Sérgio Sebastião ' +
    'Vera Cláudia Júlio Renata Sônia Simone Eliane Débora Rafaela Cláudio Nicolas Rita ' +
    'Luciano Adriano Cristiane Henrique Sara Carla Heitor Rosângela Natália Alex Renato ' +
    'Luiza Jaqueline Sofia Caio Daniela Raquel Andreia Lara Bianca Josefa Fabiana Igor ' +
    'Lívia Ângela Marlene Geraldo Rogério Douglas Lorena Rosa Lúcia Flávio Luan ' +
    'Aparecida Elaine Raimunda Ronaldo Joana Joaquim Alessandra Terezinha Yasmin Flávia ' +
    'Daniele Danilo David Bernardo Thaís Mário Priscila Marina Robson Regina Viviane ' +
    'Jeferson Cícero Maurício Luzia Isabel Paula Sophia Silvana Wesley Isadora Sueli ' +
    'Alan Érica Daiane Murilo Reginaldo Milena Caroline Artur Tatiane Janaína Renan ' +
    'Valentina Andressa Marco Mônica Elias Marta Gilberto Michele Sabrina Solange ' +
    'Geovana Cristiano Edna Marli Eduarda Bárbara Silvia Manuela Rosana Ester Carolina ' +
    'Emerson Manuel Valéria Jean Cecília Eliana Heloísa Nicole Fabrício Diogo Wilson ' +
    'Laís Anna Cristina Célia Tereza Willian Nelson Andrea Rebeca Ruan Jonas Kauan ' +
    'Kátia Tânia Valdir Denise Roseli Elisângela Yasmim Marilene Pablo Breno Benedito ' +
    'Emanuel Brenda Everton Gisele Fátima Lorenzo Eva Gilmar Marcela Mauro Alessandro ' +
    'Fabiano Moisés Yuri Roberta Erick Pietro Emily Adilson Pâmela Raíssa Luciene ' +
    'Giovana Ítalo Gilson Otávio Josiane Ingrid Joel Jair Tatiana Severino Gabriele ' +
    'Clara Isabella Talita Emilly Vânia Vilma Vicente Wagner Théo Melissa Eloá Alana ' +
    'Ivan Taís Karina Alisson Sílvio Tamires Kelly Cíntia Mirian Maicon Hélio Cleiton ' +
    'Angélica Reinaldo Hugo Kauã Sandro Ivone Celso Josué Augusto Edilson Verônica ' +
    'Samara Juliano Elza Gael Elisa Rosilene Vagner Irene César ' +
    // pedidos pelo dono, fora do ranking
    'Valeska Veruska'
  ).split(' ');

  // "  ana  paula " vira "Ana Paula"; "de", "da" e "dos" ficam minúsculos
  const arrumar = (nome: unknown) =>
    String(nome || '')
      .trim()
      .split(/\s+/)
      .map((p, i) =>
        i && /^(d[aeo]s?|e)$/i.test(p)
          ? p.toLowerCase()
          : p.charAt(0).toLocaleUpperCase('pt-BR') + p.slice(1),
      )
      .join(' ');

  const semAcento = (p: string) =>
    p
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const GRAVADOS = new Set(LISTA.map(semAcento));

  /* Trechos gravados do nome (vozes/voz-nomes): "Ana Maria" são dois.
     Para no primeiro pedaço sem gravação; vazio quando nem o primeiro nome tem. */
  function falas(nome: unknown) {
    const ids: string[] = [];
    for (const p of arrumar(nome).split(' ')) {
      if (/^(d[aeo]s?|e)$/.test(p)) continue;
      if (!GRAVADOS.has(semAcento(p))) break;
      ids.push(semAcento(p));
    }
    return ids;
  }

  const sugestoes = document.createElement('datalist');
  sugestoes.id = 'nomes';
  sugestoes.append(...LISTA.map(n => new Option(n)));
  document.body.append(sugestoes);

  // cumprimento no alto da aba Exercício; sem nome, não aparece
  function pintar(nome: unknown) {
    const n = arrumar(nome),
      oi = document.getElementById('oi')!;
    oi.textContent = n ? `Oi, ${n}!` : '';
    oi.hidden = !n;
  }

  const CAMPO =
    '<label>Seu nome (opcional)<input name="nome" list="nomes" maxlength="30" ' +
    'autocapitalize="words" autocomplete="off"></label>';

  window.Nomes = { LISTA, arrumar, falas, pintar, CAMPO };
})();
