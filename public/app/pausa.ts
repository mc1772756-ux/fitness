/* ---------- Volta depois de parar e semana leve ---------- */
/* Volta: consenso CSCCa/NSCA (doi 10.1519/SSC.0000000000000477), feito para atletas. A partir
   de 2 semanas parado, o volume cai 50% e depois 30%; atleta novo segue 50, 30, 20 e 10%.
   O app usa as 4 semanas aos 65+ (doi 10.1111/sms.12047) ou com 4 semanas paradas (escolha dele) */
const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const forcaAntes = (dt: string) => treinosFeitos().filter(t => t.kind == 'forca' && t.date! < dt);
function voltaDe(dt: string) {
  const datas = [...new Set(forcaAntes(dt).map(t => t.date))].sort();
  for (let i = datas.length; i > 0; i--) {
    const inicio = datas[i] || dt;
    const dias = diasEntre(datas[i - 1]!, inicio);
    if (dias < 14) continue;
    const longa = dias >= 28 || +pf().idade >= 65;
    const cortes = longa ? [0.5, 0.3, 0.2, 0.1] : [0.5, 0.3];
    const semana = Math.floor(diasEntre(inicio, dt) / 7);
    if (semana >= cortes.length) return null;
    /* carga menor só nas 2 primeiras semanas; nenhum estudo dá o número exato */
    const peso = semana > 1 ? null : dias >= 28 ? 0.85 : 0.9;
    return { dias, semana, cortes, corte: cortes[semana], peso };
  }
  return null;
}
/* Semana leve fora do plano de 12 semanas: a 7ª semana seguida de treino ou uma semana puxada */
function leveDe(dt: string) {
  const pl = plano();
  const semana = segD(dt);
  if ((pl && !pl.fim) || docs['semleve-' + semana]) return null;
  const antes = forcaAntes(semana);
  const na = (ini: string) => antes.filter(t => t.date! >= ini && t.date! <= somaD(ini, 6));
  const ruins = na(somaD(semana, -7)).filter(semanaPuxada);
  if (ruins.length >= 2) return { motivo: 'A semana passada foi puxada.' };
  let seguidas = 0;
  while (na(somaD(semana, -7 * (seguidas + 1))).length) seguidas++;
  if (seguidas % 7 != 6) return null;
  return { motivo: 'Você treinou 6 semanas seguidas.' };
}
/* sem data válida, vale o dia de hoje */
const dataDe = (dt?: string) => (/^\d{4}-\d\d-\d\d$/.test(dt!) ? dt : today());
const Pausa = {
  /* true: volta ou semana leve, sem aumentar peso */
  alivia: (dt?: string) => !!(voltaDe(dataDe(dt)!) || leveDe(dataDe(dt)!)),
  volta: (dt?: string) => voltaDe(dataDe(dt)!),
  /* quantas séries tirar: a metade arredonda para baixo, o resto para o mais perto */
  corte(series: number, dt: string) {
    const v = voltaDe(dataDe(dt)!);
    if (!v) return leveDe(dataDe(dt)!) ? 1 : 0;
    const resta = series * (1 - v.corte);
    return series - Math.max(1, v.corte >= 0.5 ? Math.floor(resta) : Math.round(resta));
  },
  render() {
    const b = $('alivio');
    const dt = today();
    const v = voltaDe(dt);
    const l = !v && leveDe(dt);
    b.hidden = (!v && !l) || !!pf().care.block;
    if (b.hidden) return;
    if (v) {
      const pct = v.cortes.slice(v.semana).map(c => `${c * 100}%`);
      const depois = pct
        .slice(1)
        .join(', ')
        .replace(/, ([^,]*)$/, ' e $1');
      b.innerHTML =
        `<h3>Volta com calma</h3><p>Você ficou ${v.dias} dias sem treino de força. ` +
        `Nesta semana há cerca de ${pct[0]} menos séries` +
        `${depois ? `, depois ${depois} menos` : ''}.` +
        `${v.peso ? ` Use perto de ${v.peso * 100}% do peso de antes.` : ''}</p>` +
        '<p class="small dim">Se parou por doença, espere passar a febre e os sintomas no ' +
        'corpo. Pare com dor no peito, falta de ar fora do comum, palpitação ou desmaio.</p>';
      return;
    }
    b.innerHTML =
      `<h3>Semana leve</h3><p>${(l as { motivo: string }).motivo} Nesta semana os treinos vêm com 1 série a menos ` +
      'e sem aumentar peso. Pare cada série sobrando 2 ou 3 repetições.</p>' +
      '<button class="link" id="lvNao">Treinar normal</button>';
    $('lvNao').onclick = () => {
      if (!ready()) return;
      const chave = 'semleve-' + segD(dt);
      save(chave, { type: 'semleve', date: dt });
      toast('Semana normal.', 'Desfazer', () => save(chave, null));
    };
  },
};
window.Pausa = Pausa;
