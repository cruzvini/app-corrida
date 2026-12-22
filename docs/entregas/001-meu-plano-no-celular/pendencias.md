# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-01 | 1 | ux | produto | baixa | RN-48, RN-49, CA-30 e CA-31 falam das abas Piu e Notificações, que saem até a função existir (ADR 0238) | aberta |
| P-02 | 1 | ux | produto | baixa | RN-46 não diz o que vale quando o plano ainda não começou | aberta |
| P-03 | 1 | ux | produto | baixa | RN-40 não diz de onde contar quando não há nenhuma corrida marcada como feita | aberta |
| P-04 | 1 | ux | produto | baixa | Não há como voltar atrás de um "Não vou fazer" depois que outra mudança aconteceu | aberta |
| P-05 | 1 | ux | produto | baixa | "Uma atividade a menos" (RK-4 e RK-6) não diz qual, e RN-33 pede alternativa aplicável direto | aberta |
| P-06 | 1 | design | design | baixa | O design system Live Run (artifact) e `docs/telas/index.html` mostram a identidade anterior aos ADRs 0242 a 0244 | aberta |
| P-07 | 1 | desenvolvedor | produto | baixa | Mudar o plano no meio da corrida e caminhada recomeça da etapa 1 (RN-22 e RN-46) | aberta |
| P-08 | 1 | desenvolvedor | produto | baixa | Com tempo recente lento, a faixa de pace passa de 15:00/km, que a RN-31 proíbe (RN-10 e RN-27) | aberta |
| P-09 | 1 | desenvolvedor | produto | baixa | Início na véspera do objetivo: uma regra exige corrida, a outra exige o dia livre (RN-14 e RN-20) | aberta |
| P-10 | 1 | desenvolvedor | produto | baixa | Objetivo numa segunda deixa o longão da semana anterior na véspera (RN-20, RN-23 e RN-31) | aberta |
| P-11 | 1 | desenvolvedor | produto | baixa | Polimento, pausa e retomada não dizem o que vale para quem ainda corre e caminha (RN-20 e RN-40) | aberta |
| P-12 | 1 | desenvolvedor | produto | baixa | O prazo sugerido pode passar das 52 semanas permitidas (RN-08 e RN-09) | aberta |
| P-13 | 1 | desenvolvedor | produto | baixa | "Ganho acima do máximo" do RK-5 não diz se é o do prazo ou o do nível (RN-10 e RN-32) | aberta |
| P-14 | 1 | desenvolvedor | produto | baixa | Semana mais leve na etapa 1 não tem etapa anterior (RN-45) | aberta |
| P-15 | 1 | desenvolvedor | produto | baixa | Data nova dentro da semana de hoje, ou logo depois, não combina com "a semana atual não muda" (RN-46) | aberta |
| P-16 | 1 | desenvolvedor | produto | baixa | Marcar como feito um treino que tinha sido tirado, com outra corrida já feita ou prevista no mesmo dia (RN-31 e RN-36) | aberta |

## Detalhes

Nenhuma impede as próximas etapas: a "leitura adotada" é o que o Desenvolvedor constrói e o QA confere nesta rodada.

### P-01: abas Piu e Notificações nas regras

- Regra: RN-48, RN-49, CA-30, CA-31 e o "Fora do pedido" de `pedido.md`, que supõem as duas abas.
- Problema: a barra passa a ter três abas (ADR 0238).
- Leitura adotada:
  - RN-48 e CA-30: não há aba nem texto do Piu. O que a RN protege continua valendo: nenhum campo de mensagem, nenhuma resposta simulada e as mudanças de plano a um toque, no Hoje, no detalhe e no Plano.
  - RN-49 e CA-31: valem inteiras na tela "Mudanças no plano", aberta pela aba Plano.
- Se o usuário quiser as cinco abas já nesta entrega, reverter o ADR 0238 e construir as duas telas pelas RN-48 e RN-49. Nenhuma outra tela muda.

### P-02: mudar o plano antes de ele começar

- Regra: RN-46 ("vale de hoje").
- Problema: com o início marcado para segunda, mudar a idade na sexta faria o plano começar na sexta.
- Leitura adotada: antes do início, "Mudar o plano" mostra também a data de início, preenchida, e o plano novo parte dela.

### P-03: volta depois de parar, sem nenhuma corrida marcada

- Regra: RN-40 ("dias desde a última corrida feita").
- Problema: quem nunca marcou nada não tem última corrida feita.
- Leitura adotada: conta a partir do dia de início do plano. Pendente não conta como feita aqui, senão o CA-19 não passaria. Responder "Fiz" refaz a conta na hora.

### P-04: voltar atrás de "Não vou fazer"

- Regra: RN-43 e RN-47.
- Problema: a RN-47 desfaz só a mudança mais recente. Um leve de sexta tirado na segunda fica sem volta se a pessoa mexer em outro treino na terça.
- Leitura adotada: treino não feito de hoje ou futuro tem "Voltar para o plano" quando tirá-lo não mudou nenhum outro treino (leve, corrida e caminhada, outra atividade, ou puxado só tirado). Se mudou outros, só pelo "Desfazer".

### P-05: qual atividade tirar

- Regra: RN-32 (RK-4 e RK-6) e RN-33.
- Leitura adotada: o botão tira 1 da atividade com mais vezes na semana (RK-6: só entre as que contam como perna); no empate, a última da lista da RN-06. Se só há corridas, tira 1 corrida. Para 6 ou 7 corridas em Começando do zero ou Iniciante, o botão leva direto a 5, que é onde o aviso deixa de valer.

### P-06: design system e telas antigas

- Origem: os ADRs 0143 e 0148 pedem que o design system e as telas acompanhem cada decisão visual.
- Problema: cor, letra, forma e componentes mudaram, e os dois ainda mostram o que havia antes.
- Leitura adotada: nesta entrega, a referência é `prototipo.html` com `3-design.md`. Atualizar os dois só depois que o usuário validar o visual no aparelho, para não refazer duas vezes.

### P-07: mudar o plano na corrida e caminhada

- Exemplo: Não praticante na 6ª semana, na etapa 6, passa de 3 para 4 corridas. Plano novo pela RN-22 volta a 8 × 1 min.
- Leitura adotada: o plano novo parte da etapa em que a pessoa está, pelo que ela cumpriu, como a RN-46 já faz com a corrida mais longa. Sem nenhuma corrida em 28 dias, começa da primeira etapa do nível.

### P-08: pace fora de 2:30 a 15:00/km

- Exemplo: 5 km em 70 min (14:00/km) é aceito pela RN-10. O leve daria 16:00 a 18:05/km, e a RN-31.6 rejeita o plano.
- Leitura adotada: a faixa é cortada no limite. Se passa inteira, o bloco fica com a intensidade em palavras: limitar a 15:00 mandaria correr mais rápido que o leve da pessoa. Meta sugerida fora da faixa também não aparece.

### P-09: início na véspera do objetivo

- Exemplo: começar no sábado com objetivo no domingo. A RN-14 e o CA-09 pedem corrida no início; a RN-20 pede a véspera livre. No domingo com objetivo na segunda, a véspera livre ainda deixaria a semana sem corrida (RN-31.2).
- Leitura adotada: vale a corrida, com 2 km leves, e nada mais no dia.

### P-10: objetivo na segunda

- Exemplo: 4 corridas e objetivo em 15/03/2027. O longão de domingo, 14/03, cai na véspera.
- Leitura adotada: ele não acontece, como diz a RN-20, e a semana foge da contagem da RN-31.1. Com 1 corrida por semana, ela passa para o sábado, para a semana não ficar vazia. De segunda a quarta, a semana anterior também perde perna nos 3 dias antes.

### P-11: quem ainda corre e caminha

- Polimento (objetivo acima de 4 km antes de a pessoa terminar as etapas): volta uma etapa.
- Pausa de 14 a 27 dias: volta uma etapa, no lugar do longão a 70%.
- Pausa de 28 dias ou mais: a menor entre a etapa 5 e a da pessoa. Quem parou na etapa 2 não salta para 5 min seguidos.

### P-12: prazo sugerido acima de 52 semanas

- Exemplo: Não praticante, 2 corridas por semana e 42,2 km. São 18 semanas de etapas, e o total passa de 52.
- Leitura adotada: sugere o último domingo dentro das 52 semanas e mostra o RK-1 com a distância que cabe.

### P-13: limite do RK-5

- Exemplo: Intermediário, 3 semanas até o objetivo e meta 5% melhor. O teto do nível é 6%; o que 3 semanas preparam pela RN-10 é 0,9%.
- Leitura adotada: avisa quando a meta é mais rápida que a sugerida para o prazo. É o que a frase da UX diz ("em {10} semanas é mais do que o plano consegue preparar").

### P-14: semana mais leve na etapa 1

- Leitura adotada: 5 repetições no lugar de 8, os mesmos 70%.

### P-15: data nova perto de hoje

- Exemplos: na segunda, antecipar o objetivo para o sábado da mesma semana, ou para a segunda seguinte, com o longão no domingo; adiar na semana do objetivo.
- Leitura adotada: se o objetivo passa a cair nesta semana ou até 3 dias depois dela, os dias que faltam viram polimento, com a véspera livre. Se ele sai desta semana, no dia dele fica uma corrida leve. Passado e feito não mudam. Nos outros casos, a semana atual não muda.
- Também: o treino do objetivo já marcado como feito impede mudar a data.

### P-16: voltar a marcar um treino tirado

- Exemplo: o leve de quarta foi tirado, o longão foi para quarta, e na quinta a pessoa marca o leve como feito. Seriam duas corridas no dia.
- Leitura adotada: recusa, com "O lugar deste treino já foi ocupado".

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
