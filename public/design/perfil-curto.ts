// Perfil fechado: cada linha mostra um resumo, e as medidas opcionais ficam num item só.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const form = $('f');
  const secoes = () => [...form.querySelectorAll(':scope > details')];

  // separa "Objetivo e corpo" em duas linhas
  const [objetivo] = secoes();
  const corpo = document.createElement('details');
  corpo.innerHTML = '<summary>Corpo</summary><div class="sec"></div>';
  const corte = $('idade').closest('.two')!;
  const noCorpo = corpo.querySelector('.sec')!;
  while (corte.nextSibling) noCorpo.append(corte.nextSibling);
  noCorpo.prepend(corte);
  objetivo.querySelector('summary')!.textContent = 'Objetivo';
  objetivo.after(corpo);

  const medidas = document.createElement('details');
  medidas.id = 'medidasOp';
  medidas.innerHTML = '<summary>Medidas opcionais</summary><div class="sec"></div>';
  const [cintura, musculos] = document.querySelectorAll<HTMLDetailsElement>('#f details.ajuda');
  cintura.id = 'ajudaCintura';
  musculos.id = 'ajudaMusculos';
  cintura.open = musculos.open = true;
  const campo = (id: string): Element => $(id).closest('label')!;
  medidas
    .querySelector('.sec')!
    .append(
      campo('cintura'),
      cintura,
      campo('magra'),
      musculos,
      ...['panturrilha', 'braco', 'coxa'].map(campo),
    );
  noCorpo.append(medidas);
  const intro = [...form.querySelectorAll('.sec > p')].find(p => p.textContent.includes('Conte'));
  if (intro) intro.id = 'saudeIntro';

  const marcado = (nome: string) => [
    ...form.querySelectorAll<HTMLInputElement>(`input[name="${nome}"]:checked`),
  ];
  const rotulo = (i: Element) => i.nextElementSibling!.textContent!;
  const plural = (n: number, um: string, varios: string) => `${n} ${n == 1 ? um : varios}`;
  const RESUMOS = [
    () => marcado('obj').map(rotulo)[0]?.toLowerCase(),
    () =>
      [$('idade').value && `${$('idade').value} anos`, $('peso').value && `${$('peso').value} kg`]
        .filter(Boolean)
        .join(', '),
    () => {
      const dias = marcado('dias').length;
      return dias ? plural(dias, 'dia de força', 'dias de força') : '';
    },
    () => {
      const n = marcado('doe').length + marcado('rem').length;
      return n ? plural(n, 'item marcado', 'itens marcados') : 'nada marcado';
    },
    () => {
      const n = marcado('refeicoes').length;
      return n ? plural(n, 'refeição', 'refeições') : '';
    },
  ];
  function resumir() {
    secoes().forEach((d, i) => {
      const s = d.querySelector<HTMLElement>(':scope > summary')!;
      const texto = RESUMOS[i]?.() || '';
      if (s.dataset.resumo !== texto) s.dataset.resumo = texto;
    });
  }
  form.addEventListener('change', resumir);

  let fechou = false;
  Design.aoPintar(() => {
    // quem ainda não preencheu vê o começo aberto
    if (!fechou && !pf().pend) {
      for (const d of secoes()) d.open = false;
      fechou = true;
    }
    resumir();
  });
})();
