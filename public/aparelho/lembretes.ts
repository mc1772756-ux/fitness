// Lembretes de água e sono no calendário do celular, junto com os treinos.
// Sem servidor e sem custo: tudo vira eventos dentro do arquivo .ics, e quem avisa é o calendário.
(() => {
  const CHAVE = 'passo-lembretes';
  const PRIMEIRO_COPO = 90; // minutos depois do café
  const ENTRE_COPOS = 150;
  const ULTIMO_COPO = 120; // minutos antes de dormir
  const MAX_COPOS = 5;
  const ANTES_DE_DORMIR = 30;
  const DIA = 1440;

  const minutos = (hora: string) => {
    const [h, m] = hora.split(':').map(Number);
    return h * 60 + m;
  };

  const relogio = (total: number) => {
    const t = (total + DIA) % DIA;
    const h = String(Math.floor(t / 60)).padStart(2, '0');
    const m = String(t % 60).padStart(2, '0');
    return `${h}${m}00`;
  };

  const lerEscolha = () => {
    return Guardado.lerJson<Record<string, boolean>>(CHAVE, {});
  };

  const horariosDeAgua = (perfil: Perfil) => {
    const cafe = minutos(perfil.hcafe || '07:00');
    let dorme = minutos(perfil.hdorme || '23:00');
    if (dorme <= cafe) dorme += DIA;
    const horas = [];
    let t = cafe + PRIMEIRO_COPO;
    while (t <= dorme - ULTIMO_COPO && horas.length < MAX_COPOS) {
      horas.push(t);
      t += ENTRE_COPOS;
    }
    return horas;
  };

  const eventoDiario = ({
    id,
    titulo,
    inicio,
    data,
    carimbo,
  }: {
    id: string;
    titulo: string;
    inicio: number;
    data: string;
    carimbo: string;
  }) => [
    'BEGIN:VEVENT',
    `UID:${id}@passo-e-prato`,
    `SEQUENCE:${Math.floor(Date.now() / 60000)}`,
    `DTSTAMP:${carimbo}`,
    `DTSTART:${data}T${relogio(inicio)}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${titulo}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${titulo}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
  ];

  // Quem tem limite de líquidos não recebe aviso para beber água.
  const podeAgua = (perfil: Perfil) => !perfil.care?.noWater && !perfil.care?.d?.renal;

  // Linhas de eventos para somar ao calendário. `data` no formato AAAAMMDD.
  const eventos = (perfil: Perfil, data: string, carimbo: string) => {
    const escolha = lerEscolha();
    const linhas = [];
    if (escolha.agua && podeAgua(perfil)) {
      horariosDeAgua(perfil).forEach((inicio, i) => {
        const titulo = 'Beber água';
        linhas.push(...eventoDiario({ id: `agua${i}`, titulo, inicio, data, carimbo }));
      });
    }
    if (escolha.sono) {
      const inicio = minutos(perfil.hdorme || '23:00') - ANTES_DE_DORMIR;
      const titulo = 'Hora de se preparar para dormir';
      linhas.push(...eventoDiario({ id: 'sono', titulo, inicio, data, carimbo }));
    }
    return linhas;
  };

  const opcao = (nome: string, texto: string) => {
    const label = document.createElement('label');
    const caixa = document.createElement('input');
    const rotulo = document.createElement('span');
    caixa.type = 'checkbox';
    caixa.checked = !!lerEscolha()[nome];
    caixa.addEventListener('change', () => {
      const escolha = { ...lerEscolha(), [nome]: caixa.checked };
      Guardado.gravarJson(CHAVE, escolha);
    });
    rotulo.textContent = texto;
    label.append(caixa, rotulo);
    return label;
  };

  const montar = () => {
    const botao = document.getElementById('ics');
    if (!botao) return;
    const chips = document.createElement('div');
    chips.className = 'chips';
    chips.style.marginBottom = '14px';
    chips.append(opcao('agua', 'Avisar para beber água'), opcao('sono', 'Avisar a hora de dormir'));
    const ajuda = document.createElement('p');
    ajuda.className = 'small dim';
    ajuda.style.marginTop = '10px';
    ajuda.textContent =
      'No Android, o Google Agenda não abre esse arquivo pelo celular. ' +
      'Se nada acontecer, abra o app no computador e importe em calendar.google.com.';
    botao.before(chips);
    botao.after(ajuda);
  };

  window.Lembretes = { eventos, horariosDeAgua };
  montar();
})();
