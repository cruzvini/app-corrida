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
| P-20 | 1 | desenvolvedor | design | baixa | Entre 18 e 26 semanas, os números do gráfico de volume encostam uns nos outros se todos aparecem | aberta |
| P-21 | 1 | desenvolvedor | ux | baixa | A folha do seletor de data no iPhone não tem título nem botões definidos | aberta |
| P-22 | 1 | desenvolvedor | design | baixa | Duas cores do protótipo não estão na tabela de tokens, e o progresso contraria a regra de `cor` e `traco` | aberta |
| P-40 | 1 | desenvolvedor | desenvolvedor | baixa | Trocar só a data em "Mudar o plano" derruba a meta sugerida, e o motor entende como plano novo (RN-46) | corrigida, a conferir |
| P-41 | 1 | desenvolvedor | desenvolvedor | média | A lista de "Fazer em outro dia" fica lenta no fim de planos longos: 0,5 s no computador, e mais que isso no celular | corrigida, a conferir |
| P-42 | 1 | desenvolvedor | desenvolvedor | média | No Android, a cópia de segurança do sistema leva os dados para a nuvem, e o Perfil diz que nada sai do celular (RN-52) | corrigida, a conferir |
| P-43 | 1 | desenvolvedor | ux | baixa | Sem pace, a intensidade inteira da RN-27 não cabe ao lado do nome do bloco | aberta |
| P-44 | 1 | desenvolvedor | ux | baixa | Situações sem texto em 2-ux.md: recusas raras, data além do limite, semana do objetivo na lista e outras | aberta |
| P-45 | 1 | desenvolvedor | ux | baixa | "Trocar" nos pendentes, aviso de volta depois de correr e marca do dia pela metade não têm regra | aberta |
| P-60 | 1 | desenvolvedor | ux | baixa | 2-ux.md não diz o que o "Voltar" faz ao editar uma resposta pelo resumo | aberta |
| P-61 | 1 | desenvolvedor | ux | baixa | S4 não diz como voltar à data sugerida depois de trocar, nem como fica um início fora dos seis botões | aberta |
| P-62 | 1 | desenvolvedor | ux | baixa | A contagem do setup no plano novo não tem regra: ele pula dois passos | aberta |
| P-63 | 1 | desenvolvedor | ux | baixa | "Mudar a data" sem data nova e os pontos de atenção em "Mudar o plano" não têm regra | aberta |
| P-64 | 1 | desenvolvedor | desenvolvedor | baixa | `identificar()` e `NOME_DO_PACOTE` ficaram sem uso nos dois pacotes: o app já usa o motor de verdade (ADR 0134) | aberta |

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

- Exemplo: 5 km em 70 min (14:00/km) é aceito pela RN-10. O leve daria perto de 16:00 a 18:00/km, e a RN-31.6 rejeita o plano.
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

### P-20: números das semanas no gráfico

- Origem: 3-design.md, "Plano, gráfico" ("acima de 26 semanas, um número a cada 4").
- Problema: com 26 semanas em 350 de largura, cada degrau tem 13, e um número de dois algarismos em 13 pt ocupa 15.
- Leitura adotada: até 26 semanas aparecem todos os números se couberem; se não, um a cada 2 ou a cada 4. A semana atual sempre aparece, e as vizinhas dela dão lugar.

### P-21: folha do seletor de data

- Origem: 2-ux.md, S4 ("abre o seletor do sistema").
- Problema: no iPhone, o seletor do sistema é um calendário que precisa de uma folha em volta, e ela não tem texto definido. No Android é um diálogo pronto do sistema.
- Leitura adotada: título com o nome da data ("Data do objetivo"), botões "Usar esta data" e "Cancelar". A data só muda com o primeiro.

### P-22: cores que só estão no protótipo

- Origem: 3-design.md, "Cor", e o CSS do protótipo.
- Problema: a alça da folha no escuro (`#4A4E58`) e o trilho do progresso sobre o azul (`rgba(255,255,255,0.3)`) não estão na tabela. A barra de progresso é um preenchimento em `traco`, e a regra diz que preenchimento é `cor`.
- Leitura adotada: segui o protótipo, com os tokens `alca` e `sobreCorTrilho` e o progresso em `traco`.

### P-40: só a data mudou, com meta sugerida

- Passos: "Melhorar o tempo" com a meta sugerida; em "Mudar outras respostas", trocar só a data. `mudarRespostas` apaga a meta, e `classificarMudanca` responde `plano`, em vez de `data`.
- Leitura adotada: a loja devolve a meta antiga antes de perguntar, e o plano continua de onde está. O certo é `classificarMudanca` ignorar a meta que era sugerida; aí `oQueMudou`, em `estado/loja.ts`, sai.
- Correção (rodada 1): `classificarMudanca` ignora a meta sugerida que caiu com a data, e a data nova mantém a meta. `oQueMudou` continua funcionando e já pode sair.

### P-41: lista de dias lenta

- Medida: plano de 44 semanas na 42ª, com 4 corridas e 8 outras atividades: `opcoesDeDia` leva 500 ms no Node. No começo de um plano, 5 a 15 ms.
- Causa: `comTreinos` (`treinos.ts` do motor) calcula a segunda-feira de todos os treinos para cada semana. Calcular uma vez e agrupar resolve.
- Do lado do app: o detalhe e "Mudar treino" já não montam a lista toda.
- Correção (rodada 1): cerca de 10 ms no mesmo caso, com teste que falha acima de 150 ms.

### P-42: cópia de segurança do Android

- Causa: sem `android.allowBackup: false` em `app.json`, o Android copia o banco do AsyncStorage para a conta Google. No iPhone, a biblioteca já fica fora do iCloud.
- Hoje, no Expo Go, não acontece. Vale para o primeiro app instalado de verdade.
- Correção (rodada 1): `android.allowBackup: false` em `app.json`. A [documentação do Expo](https://docs.expo.dev/versions/latest/config/app/) diz que o padrão é `true` e que `false` impede a cópia e a restauração. Falta conferir num app instalado, o que o Expo Go não permite.
- Resta: a partir do Android 12, a transferência direta de um aparelho para outro pode não seguir essa opção em todo fabricante. Não passa pela nuvem.

### P-43: intensidade no bloco

- Leitura adotada: como no protótipo, só o nome ("6 × 400 m", "Forte"). No bloco único vai inteira ("Leve, dá para conversar"), e no que já se chama "Leve 4 km", o que se sente ("Dá para conversar"). O leitor de tela diz sempre a frase inteira.

### P-44: textos que faltavam

- Leitura adotada, em `src/textos`: recusas em `recusas.ts` ("Já tem corrida feita", "Perto demais do objetivo", "As corridas que faltam já são curtas"); data além de 52 semanas; "25 km, contando o objetivo" na semana dele; "sem corrida nas últimas 4 semanas", no lugar de "corrida mais longa de 0 km"; "As corridas até domingo voltam uma etapa"; qualidade que vira leve "para não ser puxado com as pernas cansadas"; "Semana anterior, 1".
- No plano concluído que teve corrida e caminhada, o resumo não diz os km, porque parte seria estimada.

### P-45: pequenas regras do Hoje

- "Trocar" passa para a outra resposta. Se "Não fiz" ainda dá para encaixar, abre a folha.
- O aviso de volta conta os dias até hoje e some depois da primeira corrida marcada: a frase deixaria de ser verdade.
- Dia com um treino feito e outro ainda previsto fica sem marca na faixa; a silhueta cheia já mostra a corrida feita.
- "Seu plano está pronto" só aparece no primeiro plano. Nos outros, a confirmação da mudança diz o mesmo.

### P-60: voltar ao editar pelo resumo

- Leitura adotada: "Salvar" guarda, e "Voltar" devolve as respostas de antes, sem perguntar. Fechar o app no meio da edição reabre no mesmo passo, com o que já foi mudado, como em qualquer passo (RN-01).

### P-61: datas no S4

- Leitura adotada: trocada a data sugerida, aparece "Voltar à sugestão", o mesmo texto do S5. Início fora dos seis botões vira um sétimo botão, já marcado, com a data ("Segunda, 11 jan").
- No S5, só a distância, sem o tempo, não fica salva: os dois só viram resposta juntos.

### P-62: contagem no plano novo

- Leitura adotada: "abre S1, passa por S4 (e S5) e vai ao resumo" vira "1 de 3", ou "1 de 4" em "Melhorar o tempo". Nível, corrida mais longa e semana aparecem no resumo, com "Editar".

### P-63: mudar a data e o plano

- Leitura adotada: a folha da data só mostra "Mudar para {17 jan}" depois de escolher outra data; antes, só "Cancelar". Em "Mudar o plano", os pontos de atenção só aparecem depois de mudar algo, porque avaliam o plano novo, e não o que está em curso.

### P-64: teste de fumaça dos pacotes

- O layout raiz deixou de chamar `identificar()`. Falta tirar as duas funções de `packages/` e os dois testes.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
