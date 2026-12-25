"""Frases faladas depois do treino, por situação, na ordem de prioridade.
Fonte única: a lista para aprovar, a amostra em áudio e a gravação saem daqui.
Cada item é (tom, frase). Tons: I irônica, E empolgada, C calma.
As falas entre as séries são neutras e não estão aqui.
"""
TONS = {'I': 'irônica', 'E': 'empolgada', 'C': 'calma'}

FRASES = {
    'Sentiu dor': [
        ('C', 'Treino registrado. Respeite a dor e, se ela continuar, procure um profissional.'),
        ('C', 'Anotei a dor. O próximo treino pode ser mais leve.'),
        ('C', 'Registrado. Hoje vale descansar e observar como o corpo responde.'),
    ],
    'Primeiro treino': [
        ('E', 'Essa foi a primeira vez! O mais difícil era começar.'),
        ('E', 'Começou! Daqui a um mês você vai lembrar de hoje.'),
        ('I', 'Olha só, quem diria. A promessa virou treino de verdade.'),
    ],
    'Volta depois de dias parado': [
        ('E', 'Que bom ter você de volta!'),
        ('E', 'A pausa acabou! A rotina está de volta.'),
        ('I', 'Ora, ora, quem resolveu aparecer.'),
        ('I', 'Seu tênis já estava pensando em procurar outra pessoa.'),
    ],
    'Recorde de carga': [
        ('E', 'Recorde novo! Essa carga passou todas as anteriores!'),
        ('E', 'Hoje você levantou mais do que nunca levantou aqui!'),
        ('I', 'Recorde. Os pesos antigos estão se sentindo ofendidos.'),
    ],
    'Dormiu mal e treinou': [
        ('I', 'O dia não começou bem, mas pelo menos terminou fazendo pose.'),  # tarde e noite
        ('I', 'Noite péssima e mesmo assim apareceu. Teimosia das boas.'),
        ('C', 'A noite não foi boa. Vá com calma e tente deitar mais cedo.'),
    ],
    'Natal (24 e 25 de dezembro)': [
        ('I', 'Treino no Natal. A família achou que você só tinha ido ao banheiro.'),
        ('I', 'Feliz Natal. Até o Papai Noel está sem saber o que dizer.'),
        ('E', 'Feliz Natal! Esse presente foi você quem se deu!'),
    ],
    'Ano-Novo (31/12 e 01/01)': [
        ('I', 'A meta de ano novo mal nasceu e já foi cumprida. Suspeito.'),
        ('I', 'Treinando na virada. Os fogos vão ter que competir.'),
        ('E', 'Fechando e abrindo o ano em movimento! Feliz Ano-Novo!'),
    ],
    'Sequência de treinos': [
        ('I', 'De novo por aqui? Já estou achando que é amor.'),
        ('I', 'Mais um seguido. A preguiça pediu para marcar uma reunião.'),
        ('E', 'Três treinos seguidos do plano! Isso já é hábito!'),
    ],
    'Meta de perda de peso (calorias, em dezenas)': [
        ('I', 'Cerca de 200 calorias. O sofá não faz esse número.'),
        ('I', 'Você gastou cerca de 200 calorias, e nem foi procurando o controle.'),
        ('E', 'Cerca de 200 calorias nesse treino! Bom trabalho!'),
    ],
    'Treino difícil': [
        ('E', 'Esse foi puxado, e você foi até o fim!'),
        ('I', 'Difícil, né? E ninguém ouviu você reclamar. Quase ninguém.'),
        ('I', 'Sobreviveu. Pode contar a história exagerando um pouco.'),
    ],
    'Treino curto': [
        ('I', 'Rapidinho. Nem deu tempo de inventar desculpa.'),
        ('I', 'Curto, mas quem olha de fora nem precisa saber.'),
        ('E', 'Poucos minutos, e contam muito!'),
    ],
    'Segunda-feira': [
        ('I', 'A famosa promessa de segunda, cumprida. Chamem a imprensa.'),
        ('I', 'Segunda-feira e você em movimento. Está tudo bem em casa?'),
        ('E', 'Venceu a segunda-feira! A semana começou do seu lado!'),
    ],
    'Terça-feira': [
        ('I', 'Terça. O dia que ninguém comemora, só você.'),
        ('I', 'Voltou depois da segunda. Isso já está ficando sério.'),
        ('E', 'Terça sem desculpa!'),
    ],
    'Quarta-feira': [
        ('I', 'Meio da semana, e a desculpa ainda não apareceu.'),
        ('I', 'Quarta vencida. O sofá está ficando preocupado.'),
        ('E', 'Metade da semana já tem treino seu!'),
    ],
    'Quinta-feira': [
        ('I', 'Quinta. A sexta já está te olhando com más intenções.'),
        ('I', 'Quinta resolvida. Ninguém pediu, mas você entregou.'),
        ('E', 'Quase sexta, e você não afrouxou!'),
    ],
    'Sexta-feira': [
        ('I', 'Sextou, mas só depois do treino. Que responsabilidade toda.'),
        ('I', 'Sexta à vista, e você aqui. Seus amigos não vão acreditar.'),
        ('E', 'Fechou a semana em alta!'),
    ],
    'Sábado': [
        ('I', 'Treino no sábado. Quem é você e o que fez com a outra pessoa?'),
        ('I', 'O sofá esperou a manhã inteira. Coitado.'),
        ('E', 'Sábado em movimento! O resto do dia é seu!'),
    ],
    'Domingo': [
        ('I', 'Domingo. Até o despertador achou exagero.'),
        ('I', 'Treino no domingo. Agora vai querer medalha, imagino.'),
        ('E', 'Até no domingo! A semana que vem já começa na frente!'),
    ],
    'Cedo (antes das 8 h)': [
        ('I', 'Antes das oito. O sol ainda está se espreguiçando.'),
        ('E', 'Mal amanheceu e já está resolvido!'),
    ],
    'Noite (depois das 20 h)': [
        ('I', 'A essa hora? Os vizinhos estão achando que é mudança.'),
        ('C', 'O dia foi longo e ainda coube treino. Boa noite.'),
    ],
    'Piadas (quando não há nada especial)': [
        ('I', 'Seu sofá mandou perguntar onde você estava.'),
        ('I', 'O controle remoto está com ciúmes.'),
        ('I', 'Pode contar para todo mundo. Ou só para o espelho.'),
        ('I', 'Levantar para buscar o celular não contava. Isso aqui contou.'),
        ('I', 'A preguiça pediu revanche.'),
        ('I', 'Se alguém perguntar, você nem cogitou pular. Combinado.'),
        ('I', 'Agora pode subir escada reclamando com propriedade.'),
        ('I', 'A desculpa de hoje vai ter que ficar para outro dia.'),
        ('I', 'A capa de herói está lavando. Volta amanhã.'),
        ('I', 'O cronômetro disse que você foi bem. Ele é meio puxa-saco.'),
        ('I', 'Seu eu de ontem não acreditava muito nisso.'),
        ('I', 'Já pode deitar no chão com dignidade.'),
    ],
}
