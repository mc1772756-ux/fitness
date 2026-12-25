"""Frases faladas depois do treino, por situação, na ordem de prioridade.
Fonte única: a lista para aprovar, a amostra em áudio e a gravação saem daqui.
"""
FRASES = {
    'Sentiu dor (frase neutra, sem elogio nem piada)': [
        'Treino registrado. Respeite a dor e, se ela continuar, procure um profissional.',
        'Anotei a dor. O próximo treino pode ser mais leve.',
        'Registrado. Hoje vale descansar e observar como o corpo responde.',
    ],
    'Primeiro treino': [
        'Essa foi a primeira vez. O mais difícil era começar.',
        'Pronto, você já não é mais quem vai começar na segunda.',
        'Começo registrado. Daqui a um mês você vai lembrar de hoje.',
    ],
    'Volta depois de dias parado': [
        'Que bom ter você de volta.',
        'Voltar conta mais do que nunca ter parado.',
        'A pausa acabou. A rotina está de volta.',
        'Seu tênis estava com saudade.',
    ],
    'Recorde de carga': [
        'Recorde novo. Essa carga era maior que todas as anteriores.',
        'Hoje você levantou mais do que nunca levantou aqui.',
        'Marca nova. Pode comemorar.',
    ],
    'Dormiu mal e treinou': [
        'O dia não começou bem, mas terminou bem.',  # só à tarde e à noite
        'A noite não foi boa, mas o dia já começou bem.',  # só de manhã
        'Mesmo dormindo mal, você apareceu. Agora capriche no descanso.',
        'Noite difícil, e mesmo assim você veio. Tente deitar mais cedo hoje.',
    ],
    'Natal (24 e 25 de dezembro)': [
        'Treino no Natal. Essa vale presente.',
        'Feliz Natal. O primeiro presente do dia já foi entregue por você.',
        'Feliz Natal. Até o Papai Noel tiraria o gorro para esse treino.',
    ],
    'Ano-Novo (31 de dezembro e 1º de janeiro)': [
        'Fechando o ano em movimento. Feliz Ano-Novo.',
        'Ano novo, corpo em movimento. Começou bem.',
        'A meta de ano novo já saiu do papel.',
    ],
    'Sequência de treinos': [
        'Mais um na sequência. A constância está aparecendo.',
        'Você está em sequência. Lembre de guardar um dia para descansar.',
        'Três treinos seguidos no plano. Isso já é hábito se formando.',
    ],
    'Meta de perda de peso (com as calorias, em dezenas)': [
        'Você gastou cerca de 200 calorias.',
        'Cerca de 200 calorias nesse treino. Bom trabalho.',
        'Conta do treino: cerca de 200 calorias gastas.',
    ],
    'Treino difícil': [
        'Esse foi puxado, e você foi até o fim.',
        'Esse foi difícil. Descanse bem.',
        'Não foi fácil, e é por isso que vale.',
    ],
    'Treino curto': [
        'Curto, mas feito.',
        'Poucos minutos ainda contam. E como contam.',
        'Rápido e resolvido.',
    ],
    'Segunda-feira': [
        'Segunda em movimento. A semana começou do seu lado.',
        'Venceu a segunda-feira. O resto da semana que se cuide.',
        'A famosa promessa de segunda, cumprida.',
    ],
    'Terça-feira': [
        'Terça sem desculpa. Feito.',
        'A segunda passou e você continuou. Boa.',
        'Terça também é dia, e você provou.',
    ],
    'Quarta-feira': [
        'Meio da semana, missão cumprida.',
        'Quarta vencida. Daqui para frente é descida.',
        'Metade da semana já tem treino seu.',
    ],
    'Quinta-feira': [
        'Quinta com treino. A sexta já está te olhando.',
        'Quase sexta, e você não afrouxou.',
        'Quinta resolvida.',
    ],
    'Sexta-feira': [
        'Sexta com treino. Agora o fim de semana é merecido.',
        'Sextou, mas só depois do treino.',
        'Fechou a semana em alta.',
    ],
    'Sábado': [
        'Treino no sábado. Isso é dedicação.',
        'O sofá esperou. Sábado feito.',
        'Sábado com movimento, o resto do dia é seu.',
    ],
    'Domingo': [
        'Domingo com treino. Pouca gente faz.',
        'Até no domingo. A semana que vem já começa na frente.',
        'Domingo ativo, consciência leve.',
    ],
    'Cedo (antes das 8 h)': [
        'Antes das oito e já resolvido.',
        'O sol mal acordou e você já terminou.',
    ],
    'Noite (depois das 20 h)': [
        'Exercício à noite. Agora é desacelerar.',
        'O dia foi longo e ainda coube treino. Boa noite.',
    ],
    'Piadas (quando não há nada especial)': [
        'Seu sofá mandou perguntar onde você estava.',
        'O controle remoto está com ciúmes.',
        'Pode contar para todo mundo. Ou só para o espelho.',
        'Levantar para buscar o celular não contava. Isso aqui contou.',
        'Você terminou. A preguiça pediu revanche.',
        'Se alguém perguntar, você nem cogitou pular. Combinado.',
        'Agora pode subir escada reclamando com propriedade.',
        'A desculpa de hoje vai ter que ficar para outro dia.',
        'Missão cumprida. A capa de herói está lavando.',
        'O cronômetro disse que você foi bem. Ele não costuma mentir.',
        'Parabéns. Seu eu de ontem não acreditava muito.',
        'Já pode deitar no chão com dignidade.',
    ],
}
