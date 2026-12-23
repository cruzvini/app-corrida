# ADR 0240: Marcar e mudar o treino onde ele aparece

- **Status:** Aceita (revisada pelos ADRs 0252 e 0262)
- **Data:** 2026-12-22
- **Revisa:** [ADR 0065](0065-faixa-de-7-dias-centrada-no-hoje.md) (texto da faixa), [ADR 0066](0066-card-do-hoje-sem-acoes-rapidas.md), [ADR 0068](0068-dia-de-descanso-no-hoje.md), [ADR 0073](0073-selos-de-status-na-faixa.md) (pendente), [ADR 0076](0076-acoes-e-feedback-no-rodape-do-detalhe.md), [ADR 0080](0080-treino-feito-mostra-so-previsto-x-feito.md) e [ADR 0157](0157-acoes-diretas-no-detalhe.md)
- **Complementa:** [ADR 0236](0236-replanejar-por-regras-sem-ia.md) e [ADR 0237](0237-pendente-e-virada-da-semana.md)

## Contexto

O ADR 0066 deixou o card do Hoje sem ações porque o Strava marcaria quase tudo, e a marcação à mão seria exceção. Sem o Strava, ela é a regra: acontece em todo treino, e o plano depende dela. O mesmo vale para mudar um treino, que no design só existia dentro da conversa com o Piu.

Na pesquisa da entrega 001, treino perdido que não dá para passar para outro dia aparece em pelo menos sete tópicos do fórum da Garmin. No Runna, trocar duas corridas de lugar pede três movimentos, e o realinhamento não tem volta.

## Decisão

- **No card do Hoje:** "Marcar como feito" e, ao lado, "Mudar treino". As mesmas duas ações, com os mesmos nomes, ficam no rodapé do detalhe.
- **Feito não é um botão de liga e desliga.** Vira status, com "Desmarcar" à parte.
- **"Mudar treino" abre uma folha** com "Fazer em outro dia", "Não vou fazer" e "Deixar a semana mais leve". Opção que não vale agora continua visível, com o motivo.
- **O antes e o depois é a própria confirmação:** uma frase dizendo o que muda, uma linha por dia afetado e um botão. Se nada mais muda, só a frase.
- Depois de confirmar, a tela mostra o que mudou, com **"Desfazer"** junto.
- **Pendentes** ficam num grupo logo abaixo do treino de hoje, com "Fiz" e "Não fiz" em cada linha.
- **Dia de descanso** diz também qual é o próximo treino.
- **Faixa de 7 dias:** no lugar da abreviação do tipo ("Int" e "Inf" diferem por uma letra), a distância ou a duração. Dia pendente ganha marca própria, que não depende da cor.
- **Treino feito** mostra os blocos previstos. Previsto × feito volta com o Strava.

## Consequências

- Marcar custa um toque, e mudar o dia de um treino, quatro.
- O card do Hoje fica mais alto. O treino e o botão de marcar precisam caber sem rolar num iPhone de 375 × 667.
- Com o Strava, "Marcar como feito" perde uso, e o lugar dele no card deve ser revisto.
- Com o Piu, a folha pode ganhar "Falar com o Piu".
