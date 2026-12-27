"""Falas da introdução e do fim do perfil, para gravar em public/vozes/voz-intro.
Cada item é id: (tom, frase). Tons: I irônica, C calma. Os textos "res-" são os mesmos de
public/voz/intro.ts, com "Plano pronto." antes.
"""
FRASES = {
    'bv-0': ('I', 'Este é o Passo e Prato. Prometo não julgar. Muito. Me conta quem é você.'),
    'bv-1': ('I', 'Agora a pergunta difícil: quanto você se exercita? '
                  'Ir do sofá até a geladeira não conta.'),
    'bv-2': ('C', 'Agora falando sério. Conte se tem doença, remédio ou dor, '
                  'para o treino não atrapalhar.'),
    'tut-exercicio': ('I', 'Aqui fica o treino do dia. Tem um botão de pouco tempo, '
                           'porque eu já conheço essa desculpa.'),
    'tut-dieta': ('I', 'Fotografe o prato antes de comer. '
                       'Prato vazio não conta, por mais honesto que pareça.'),
    'tut-agenda': ('I', 'Um plano de doze semanas. Sim, doze. '
                        'Não, uma segunda-feira só não resolve.'),
    'tut-dormir': ('I', 'Me diga como dormiu. Se foi mal, eu pego leve. '
                        'Viu? Até eu tenho coração.'),
    'tut-perfil': ('I', 'Aqui ficam seus dados. Pode mudar tudo, '
                        'menos a parte de ter que treinar.'),
    'res-emagrecer': ('I', 'Plano pronto. Você quer emagrecer, e a geladeira já está sabendo. '
                           'Siga o treino e a dieta, que o resultado aparece.'),
    'res-musculo': ('I', 'Plano pronto. Ganhar músculo, é? Ótimo. '
                         'Eles não vêm pelo correio: treine, coma direito e durma.'),
    'res-saude': ('I', 'Plano pronto. Mais saúde, objetivo de gente sensata. '
                       'Agora é a parte chata: treinar e comer bem. Você consegue.'),
    'res-naosei': ('I', 'Plano pronto. Você não sabe o que quer, então eu sugiro começar '
                        'pelo básico. De nada. Agora é treinar e seguir a dieta.'),
    'res-cuidado': ('C', 'Plano pronto. Já considerei o que você contou. Vá no seu ritmo, '
                         'siga a dieta e, se doer, pare. Um passo de cada vez.'),
}
