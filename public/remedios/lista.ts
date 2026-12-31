/* Remédios mais usados e a relação de cada um com a comida. Conferido em 25/12/2026 no
   MedlinePlus, no DailyMed (EUA) e no NHS. "f" é a página de onde a regra veio.
   Campos: q = quando tomar (jejum | antes | com | depois); w = minutos antes de comer;
   txt = o que a página diz; sem = 'ferro' tira leite, ovo, café e chá da refeição junta;
   longe = {grupo: [horas antes, horas depois]} que o outro remédio precisa respeitar;
   so = minutos em que nenhum outro remédio deve ser tomado; g = grupo do próprio remédio;
   risco = o app nunca sugere outro horário; hipo = pode baixar demais a glicose. */
{
  const R: InfoRemedio[] = [];
  const M = (c: string) => 'https://medlineplus.gov/druginfo/meds/' + c + '.html';
  const r = (nomes: string, fonte: string | null, o: Partial<InfoRemedio> = {}) => {
    const lista = nomes.split('|');
    R.push({
      nome: lista[0],
      nomes: lista,
      f: fonte && (fonte[0] == 'a' ? M(fonte) : fonte),
      ...o,
    });
  };
  const sal = 'Não use sal com potássio (sal light) sem falar com o médico.';
  const alcool = 'Pergunte ao médico sobre bebida alcoólica.';
  const pomelo = 'Pergunte ao médico antes de comer toranja (grapefruit).';
  const normal = 'A fonte não muda a alimentação.';
  const tanto = 'Pode ser com ou sem comida. ';

  /* pressão e coração */
  r('Losartana', 'a695008', {
    txt: tanto + 'O NHS pede para evitar suco de toranja. ' + sal,
    f2: 'https://www.nhs.uk/medicines/losartan/how-and-when-to-take-losartan/',
  });
  r('Valsartana', 'a697015', { txt: tanto + sal });
  r('Enalapril', 'a686022', { txt: tanto + sal });
  r('Captopril', 'a682823', { q: 'antes', w: 60, txt: 'Em jejum, 1 hora antes de comer. ' + sal });
  r('Anlodipino|amlodipina|amlodipino', 'a692044', { txt: tanto + 'Siga a dieta com pouco sal.' });
  r('Hidroclorotiazida|hctz', 'a682571', {
    txt: 'A fonte não dá regra de comida. Siga o médico sobre sal e potássio.',
  });
  r('Furosemida', 'https://www.nhs.uk/medicines/furosemide/how-and-when-to-take-furosemide/', {
    txt: tanto + 'Evite álcool e siga o que o médico disse sobre líquidos.',
  });
  r('Espironolactona', 'a682627', {
    txt: 'Pergunte quanto pode de banana, laranja e outros ricos em potássio. ' + sal,
  });
  r('Atenolol', 'a684031', { txt: tanto + normal });
  r('Propranolol', 'a682607', { txt: alcool });
  r('Metoprolol', 'a682864', {
    q: 'com',
    txt: 'O comprimido comum é com a refeição ou logo depois; o de liberação lenta, não precisa.',
  });
  r('Carvedilol', 'a697042', { q: 'com', txt: 'Tome com comida.' });
  r('Digoxina', 'a682301', { risco: 1, txt: 'Siga o médico sobre sal e potássio.' });
  r('Sinvastatina', 'https://www.nhs.uk/medicines/simvastatin/how-and-when-to-take-simvastatin/', {
    txt: tanto + 'Geralmente à noite. Evite suco de toranja.',
  });
  r('Atorvastatina', 'a600045', { txt: tanto + pomelo });
  r('Rosuvastatina', 'a603033', {
    txt: tanto + 'Antiácido de alumínio ou magnésio, só 2 horas depois.',
    longe: { antiacido: [2, 2] },
  });
  r('Ezetimiba', 'a603015', { txt: tanto });
  r('Clopidogrel', 'a601040', {
    risco: 1,
    txt: 'Avise o médico se também usa omeprazol.',
    com2: { Omeprazol: 'Clopidogrel e omeprazol podem interagir: converse com o médico.' },
  });
  r('Varfarina|warfarina|marevan', 'a682277', {
    risco: 1,
    txt:
      'Coma quantidades parecidas de verduras escuras (vitamina K) toda semana e não mude a ' +
      'dieta sem avisar o médico. ' +
      pomelo,
  });
  r(
    'Rivaroxabana|xarelto',
    'https://www.medicinesresources.nhs.uk/en/Medicines-Awareness/Safety-Alerts/' +
      'Safety-alerts/Rivaroxaban-Xarelto-reminder-that-15-mg-and-20-mg-tablets-should-be-' +
      'taken-with-food-/',
    { q: 'com', risco: 1, txt: 'Os comprimidos de 15 e 20 mg devem ser tomados com comida.' },
  );
  r('Apixabana|eliquis', 'a613032', { risco: 1, txt: normal });

  /* diabetes e peso */
  r('Metformina|glifage', 'a696005', {
    q: 'com',
    txt: 'Tome junto da refeição (a de liberação lenta, no jantar). ' + alcool,
  });
  r('Glibenclamida', 'a684058', {
    q: 'com',
    hipo: 1,
    risco: 1,
    txt: 'Com o café da manhã ou a primeira refeição principal. ' + alcool,
  });
  r(
    'Gliclazida|diamicron',
    'https://www.nhs.uk/medicines/gliclazide/how-and-when-to-take-gliclazide/',
    {
      q: 'com',
      hipo: 1,
      risco: 1,
      txt: 'Tome com a refeição e não pule nem atrase refeições. Melhor não beber álcool.',
    },
  );
  r('Glimepirida|amaryl', 'a696016', {
    q: 'com',
    hipo: 1,
    risco: 1,
    txt: 'Com o café da manhã ou a primeira refeição principal. ' + alcool,
  });
  r(
    'Insulina|nph|glargina|lantus|levemir|tresiba|degludeca|detemir|lispro|humalog|asparte|novorapid',
    'a697021',
    {
      hipo: 1,
      risco: 1,
      txt: 'O horário em relação à comida depende do tipo: siga a orientação e não pule refeições.',
    },
  );
  r('Repaglinida', 'a600010', {
    q: 'antes',
    w: 15,
    hipo: 1,
    risco: 1,
    txt: 'Até 30 minutos antes da refeição. Se for pular a refeição, pergunte antes ao médico o que fazer.',
  });
  r('Nateglinida', 'a699057', {
    q: 'antes',
    w: 15,
    hipo: 1,
    risco: 1,
    txt: 'Até 30 minutos antes da refeição. Se for pular a refeição, pergunte antes ao médico o que fazer.',
  });
  r('Dapagliflozina|forxiga', 'a614015', {
    txt: tanto + 'Avise se estiver comendo menos ou em dieta com pouco carboidrato.',
    jejumRuim: 1,
  });
  r('Empagliflozina|jardiance', 'a614043', {
    txt: tanto + 'Avise se estiver comendo menos ou em dieta com pouco carboidrato.',
    jejumRuim: 1,
  });
  r('Sitagliptina|januvia', 'a606023', { txt: tanto });
  r('Pioglitazona', 'a699016', { txt: tanto });
  r('Acarbose', 'a696015', {
    q: 'com',
    txt: 'Com a primeira garfada. Se for pular a refeição, pergunte antes ao médico o que fazer.',
  });
  r('Semaglutida em comprimido|rybelsus|semaglutida oral', 'a619057', {
    q: 'jejum',
    w: 30,
    so: 30,
    txt: 'Ao acordar, em jejum, com até 120 ml de água. Espere 30 minutos para comer.',
  });
  r(
    'Semaglutida (caneta)|semaglutida|ozempic|wegovy',
    'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=adec4fd2-6858-4c99-91d4-531f5f2a2d79',
    { txt: 'Uma vez por semana, a qualquer hora, com ou sem comida.' },
  );
  r('Liraglutida|saxenda|victoza', 'a611003', { txt: tanto });
  r('Tirzepatida|mounjaro', 'a622044', { txt: tanto });
  r('Orlistate|orlistat|xenical', 'a601244', {
    q: 'com',
    txt:
      'Em refeição com gordura, junto ou até 1 hora depois; sem a refeição, sem a dose. ' +
      'Vitaminas 2 horas longe.',
  });

  /* estômago, tireoide, ossos e sangue */
  r(
    'Omeprazol',
    'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b43f6b44-9de3-4efb-a467-487aee28f6a0',
    {
      q: 'antes',
      w: 0,
      txt: 'A bula dos EUA manda tomar antes de comer; o NHS aceita com ou sem comida.',
    },
  );
  r('Pantoprazol', 'a601246', { txt: 'O comprimido pode ser com ou sem comida.' });
  r('Levotiroxina|puran|euthyrox|synthroid', 'a682461', {
    q: 'jejum',
    w: 30,
    txt:
      'Em jejum, 30 a 60 minutos antes do café. Cálcio e ferro 4 horas longe. Soja, nozes e ' +
      'muita fibra podem atrapalhar: fale com o médico.',
    longe: { calcio: [4, 4], ferro: [4, 4], orlistate: [4, 4] },
  });
  r('Alendronato', 'a601011', {
    q: 'jejum',
    w: 30,
    so: 30,
    txt: 'Ao acordar, com um copo de água pura. Fique 30 minutos em pé ou sentado, sem comer.',
  });
  r('Carbonato de cálcio|cálcio|calcio', 'a601032', {
    q: 'com',
    g: 'calcio',
    txt: 'Com comida ou depois. Deixe 1 a 2 horas de outros remédios.',
    longe: { todos: [2, 2] },
  });
  r(
    'Sulfato ferroso|ferro|noripurum',
    'https://www.nhs.uk/medicines/ferrous-sulfate/how-and-when-to-take-ferrous-sulfate/',
    {
      g: 'ferro',
      sem: 'ferro',
      txt:
        'Melhor de estômago vazio (se incomodar, com comida). Não junto de ovo, leite, queijo, ' +
        'café ou chá.',
    },
  );
  r('Hidróxido de alumínio ou magnésio|antiácido|antiacido|maalox|mylanta', null, {
    g: 'antiacido',
    txt: 'Antiácidos atrapalham vários remédios: veja os avisos.',
  });

  /* dor, inflamação e infecção */
  r('Ibuprofeno', 'a682159', { q: 'com', txt: 'Com comida ou leite, se incomodar o estômago.' });
  r('Naproxeno', 'a681029', { q: 'com', txt: 'Com comida ou leite evita enjoo.' });
  r('Diclofenaco', 'a689002', {
    txt: 'Depende da apresentação: a cápsula é de estômago vazio. Siga a sua receita.',
  });
  r('Prednisona', 'a601102', {
    q: 'com',
    txt: 'Tome com comida. O médico pode pedir pouco sal e mais cálcio e potássio.',
  });
  r('Alopurinol', 'a682673', { q: 'depois', txt: 'De preferência depois de comer; beba água.' });
  r('Nitrofurantoína', 'a682291', { q: 'com', txt: 'Tome com comida.' });
  r('Ciprofloxacino|cipro', 'a688016', {
    txt:
      'Não tome só com leite ou iogurte (numa refeição completa pode). Cálcio, ferro, zinco e ' +
      'antiácidos: 6 horas antes ou 2 horas depois. Pouco café.',
    longe: { calcio: [6, 2], ferro: [6, 2], antiacido: [6, 2] },
  });
  r('Doxiciclina', 'a682063', {
    txt:
      'Cálcio e antiácido 2 horas longe; ferro 3 horas antes ou 2 depois. Se enjoar, pode ' +
      'com comida ou leite.',
    longe: { ferro: [3, 2], calcio: [2, 2], antiacido: [2, 2] },
  });
  r('Azitromicina', 'a697037', { txt: tanto + 'Se usa antiácido, pergunte o intervalo.' });
  r('Metronidazol', 'a689011', {
    txt: 'Nada de álcool durante o uso e por 3 dias depois.',
  });
  r('Ivermectina', 'a607069', { q: 'jejum', w: 30, txt: 'Em jejum, com água.' });

  /* humor, sono e neurologia */
  r('Fluoxetina', 'a689006', { txt: tanto + alcool });
  r('Escitalopram', 'a603005', { txt: alcool });
  r('Clonazepam|rivotril', 'a682279', { risco: 1, txt: pomelo + ' ' + alcool });
  r('Carbamazepina', 'a682237', {
    risco: 1,
    txt: 'Os comprimidos costumam ser com a refeição: siga a sua receita. ' + pomelo,
  });
  r('Ácido valproico|valproato|depakene', 'a682412', {
    risco: 1,
    q: 'com',
    txt: 'Com comida, para não irritar o estômago.',
  });
  r('Levodopa|prolopa|carbidopa', 'a601068', {
    risco: 1,
    txt: 'Fale com o médico antes de comer muito mais proteína. Ferro pode atrapalhar.',
  });
  r('Isotretinoína|roacutan', 'a681043', {
    q: 'com',
    txt: 'Junto das refeições. Não tome vitamina A sem perguntar.',
  });
  window.REMEDIOS = R;
}
