/* ---------- Perfil ---------- */
const chips = (name: string, type: string, opts: (string | number)[][]) =>
    `<div class="chips">${opts
      .map(
        ([v, t]) =>
          `<label><input type="${type}" name="${name}" id="${name}-${v}" ` +
          `value="${v}"><span>${t}</span></label>`,
      )
      .join('')}</div>`,
  fs = (l: string, h: string) => `<fieldset><legend>${l}</legend>${h}</fieldset>`;
const sec = (t: string, h: string, o?: number) =>
    `<details${o ? ' open' : ''}><summary>${t}</summary><div class="sec">${h}</div></details>`,
  tx = (id: string, l: string, ph = '') =>
    `<label>${l}<input id="${id}" name="${id}" placeholder="${ph}" autocomplete="off"></label>`,
  num = (id: string, l: string, m = 'numeric') =>
    `<label>${l}<input id="${id}" name="${id}" inputmode="${m}" autocomplete="off"></label>`,
  DIAS = [1, 2, 3, 4, 5, 6, 0].map(d => [d, DS[d]]);
$('f').innerHTML =
  sec(
    'Objetivo e corpo',
    (window.Nomes?.CAMPO || '') +
      fs(
        'Qual é seu objetivo?',
        chips('obj', 'radio', [
          ['emagrecer', 'Emagrecer'],
          ['saude', 'Ter mais saúde'],
          ['musculo', 'Ganhar músculo'],
          ['naosei', 'Não sei, sugira para mim'],
        ]),
      ) +
      (window.Foco?.html(chips, fs) || '') +
      (`<div class="two">` +
        (num('idade', 'Idade') +
          num('peso', 'Peso (kg)', 'decimal') +
          num('altura', 'Altura (cm)')) +
        `</div>`) +
      num('cintura', 'Cintura (cm), se quiser', 'decimal') +
      ('<details class="ajuda"><summary>Como medir a cintura</summary><p>Em pé, passe a fita na ' +
        'horizontal em volta da barriga, sem roupa, logo acima do osso do quadril. Anote ' +
        'ao soltar o ar normalmente, sem apertar a fita.</p></details>') +
      num('magra', 'Massa magra (%) da bioimpedância, se souber', 'decimal') +
      '<details class="ajuda"><summary>Medidas dos músculos (opcional)</summary><p>Em cm, no ' +
      'ponto mais grosso, sem apertar a fita. Só a panturrilha muda o treino: braço e coxa não ' +
      'têm referência confiável.</p></details>' +
      num('panturrilha', 'Panturrilha (cm)', 'decimal') +
      num('braco', 'Braço (cm)', 'decimal') +
      num('coxa', 'Coxa (cm)', 'decimal') +
      fs(
        'Sexo (define as calorias e o boneco dos exercícios)',
        chips('sexo', 'radio', [
          ['f', 'Feminino'],
          ['m', 'Masculino'],
        ]),
      ),
    1,
  ) +
  sec(
    'Treino e rotina',
    fs(
      'Quanto você se exercita hoje?',
      chips('nivel', 'radio', [
        ['ini', 'Pouco ou nada'],
        ['int', 'Às vezes'],
        ['adv', 'Quase todo dia'],
      ]),
    ) +
      fs(
        'Fora do treino, como é o seu dia? (opcional)',
        chips('trab', 'radio', [
          ['sentado', 'Mais sentado'],
          ['pe', 'Em pé ou andando'],
          ['pesado', 'Trabalho pesado'],
        ]),
      ) +
      fs(
        'E antes?',
        chips('hist', 'radio', [
          ['nunca', 'Sempre fui sedentário'],
          ['6m', 'Parei há mais de 6 meses'],
          ['pouco', 'Parei há pouco tempo'],
          ['ativo', 'Sempre treinei'],
        ]),
      ) +
      fs(
        'Onde você treina?',
        chips('local', 'radio', [
          ['casa', 'Em casa'],
          ['academia', 'Na academia'],
          ['ambos', 'Alterno os dois'],
        ]),
      ) +
      (`<div id="eqcBox">` +
        fs('O que você tem em casa? Sem nada também dá.', chips('eqcasa', 'checkbox', EQCASA)) +
        `<label>Pesos dos seus halteres, em kg (opcional)<input name="pesos" ` +
        `autocomplete="off" placeholder="Ex.: 2 4 6"></label>` +
        `</div>` +
        (`<div id="eqaBox">` +
          fs(
            'O que sua academia tem? Desmarque o que faltar.',
            chips('eqacad', 'checkbox', EQACAD),
          ) +
          `</div>`)) +
      (`<div id="acBox" hidden>` +
        fs('Quais dias são de academia?', chips('acad', 'checkbox', DIAS)) +
        `</div>`) +
      fs('Dias para o treino de força (2 a 5)', chips('dias', 'checkbox', DIAS)) +
      `<label>Melhor horário<input type="time" id="hora" name="hora"></label>` +
      fs(
        'Horários do seu dia',
        `<div class="two">${[
          ['hcafe', 'Café da manhã'],
          ['halm', 'Almoço'],
          ['hlan', 'Lanche'],
          ['hjan', 'Jantar'],
          ['hdorme', 'Dormir'],
          ['hacorda', 'Acordar'],
        ]
          .map(([i, l]) => `<label>${l}<input type="time" id="${i}" name="${i}"></label>`)
          .join('')}</div>`,
      ) +
      fs(
        'Alguma parte do corpo incomoda?',
        chips('lim', 'checkbox', [
          ['joelho', 'Joelho'],
          ['coluna', 'Coluna'],
          ['ombro', 'Ombro'],
        ]),
      ) +
      tx('lesao', 'Lesões ou cirurgias', 'Ex.: cirurgia no joelho em 2022') +
      num('sono', 'Horas de sono por noite', 'decimal'),
  ) +
  sec(
    'Saúde e remédios',
    `<p>Conte o que se aplica. O app adapta treino e alimentação, mas ` +
      `não diagnostica nem ajusta remédios.</p>` +
      fs(
        'Você tem alguma destas condições?',
        chips('doe', 'checkbox', [
          ['predm', 'Pré-diabetes'],
          ['dm2', 'Diabetes tipo 2'],
          ['dm1', 'Diabetes tipo 1'],
          ['has', 'Pressão alta'],
          ['dislip', 'Colesterol ou triglicérides altos'],
          ['cardio', 'Doença do coração ou AVC'],
          ['renal', 'Doença renal'],
          ['gest', 'Gravidez ou amamentação'],
          ['ta', 'Transtorno alimentar'],
          ['outra', 'Outra que exige acompanhamento'],
        ]),
      ) +
      tx('outra', 'Qual outra condição?') +
      fs(
        'Quais remédios você usa?',
        chips('rem', 'checkbox', [
          ['glp1', 'Semaglutida, liraglutida ou tirzepatida'],
          ['insulina', 'Insulina'],
          ['sulf', 'Gliclazida, glibenclamida ou glimepirida'],
          ['metf', 'Metformina'],
          ['sglt2', 'Dapagliflozina ou empagliflozina'],
          ['antih', 'Losartana, enalapril ou anlodipino'],
          ['betab', 'Propranolol, atenolol, metoprolol ou carvedilol'],
          ['diur', 'Diurético'],
          ['estatina', 'Estatina'],
        ]),
      ) +
      `<div id="giBox" hidden>${fs(
        'Sente algum destes efeitos?',
        chips('gi', 'checkbox', [
          ['enjoo', 'Enjoo'],
          ['preso', 'Intestino preso'],
          ['solto', 'Diarreia'],
        ]),
      )}</div>` +
      tx('outrem', 'Outros remédios', 'Ex.: levotiroxina') +
      chips('semrem', 'checkbox', [['1', 'Não uso nenhum remédio']]) +
      `<div id="libBox" hidden>${fs(
        'Seu médico já liberou exercícios?',
        chips('lib', 'radio', [
          ['sim', 'Sim'],
          ['nao', 'Ainda não'],
        ]),
      )}</div>`,
  ) +
  sec(
    'Comida',
    fs(
      'Tem alergia alimentar?',
      chips('temAlergia', 'radio', [
        ['nao', 'Não'],
        ['sim', 'Sim'],
      ]),
    ) +
      (`<div id="alBox" hidden>` +
        `<details class="ajuda" open><summary>Minhas alergias</summary>` +
        fs(
          'Nada disso será sugerido, nem dentro de um prato.',
          chips('alergias', 'checkbox', window.Alergia?.OPCOES ?? []),
        ) +
        tx('alergiaOutra', 'Outra alergia', 'Ex.: kiwi, corante') +
        `</details></div>`) +
      fs(
        'Quais refeições você faz?',
        chips('refeicoes', 'checkbox', [
          ['0', 'Café da manhã'],
          ['1', 'Almoço'],
          ['2', 'Lanche'],
          ['3', 'Jantar'],
        ]),
      ) +
      fs(
        'Toque uma vez no que gosta, duas vezes no que não come',
        '<div class="row flist" id="fpref"></div>',
      ) +
      tx('evitar', 'Outros alimentos que não come', 'Ex.: berinjela, camarão') +
      fs(
        'Quanto quer gastar com comida?',
        chips('gasto', 'radio', [
          ['eco', 'O mínimo possível'],
          ['medio', 'Preço médio'],
          ['livre', 'Sem limite'],
        ]),
      ) +
      fs(
        'Sua região (pratos típicos e preços)',
        chips('regiao', 'radio', [
          ['', 'Sem região'],
          ...Object.entries(window.REGIOES?.nomes || {}),
        ]),
      ) +
      num('orc', 'Orçamento de comida por semana em R$ (opcional)', 'decimal') +
      `<div id="suplBox" hidden>${fs(
        'Suplementos (opcional)',
        chips('supl', 'checkbox', [
          ['whey', 'Whey'],
          ['creatina', 'Creatina'],
        ]),
      )}<p class="small dim" id="suplDica" hidden>Pelo seu treino, a creatina pode ajudar.</p>` +
      `<div id="suplInfoP"></div></div>` +
      fs(
        'Que tipo de comida prefere?',
        chips('estilo', 'radio', [
          ['comum', 'Comida do dia a dia'],
          ['novo', 'Aceito novidades'],
        ]),
      ) +
      fs(
        'Alimentação',
        chips('dieta', 'checkbox', [
          ['v', 'Vegetariana'],
          ['e', 'Vegana'],
          ['g', 'Sem glúten'],
          ['l', 'Sem lactose'],
        ]),
      ) +
      fs(
        'Mostrar calorias e metas?',
        chips('nums', 'radio', [
          ['sim', 'Mostrar'],
          ['nao', 'Esconder os números'],
        ]),
      ) +
      fs(
        'Quem define suas metas de alimentação?',
        chips('meta', 'radio', [
          ['app', 'O app sugere'],
          ['eu', 'Eu defino'],
        ]),
      ) +
      (`<div class="two" id="mBox" hidden>` +
        (`` +
          (num('mkcal', 'Calorias por dia') +
            num('mprot', 'Proteína por dia (g)') +
            num('magua', 'Copos de água por dia')) +
          `</div>`)),
  ) +
  (`<div class="chips" id="nadaBox" hidden><label><input ` +
    `type="checkbox" name="nada" id="nada-1" value="1"><span>Nada disso ` +
    `de saúde se aplica a mim</span></label></div><div id="okBox" ` +
    `style="margin-top:20px" hidden><label style="display:flex;gap:12px;` +
    `align-items:flex-start;font-weight:500"><input type="checkbox" ` +
    `name="ok" id="ok-1" value="1" style="width:24px;height:24px;` +
    `flex:none"><span id="okT"></span></label></div><p class="tip" ` +
    `id="fErr" role="alert" hidden></p><div class="row"><button ` +
    `class="btn" type="submit">Salvar meu plano</button></div>`);
