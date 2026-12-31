# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-01 | 1 | ux | produto | baixa | RN-48, RN-49, CA-30 e CA-31 falam das abas Piu e Notificações, que saem até a função existir (ADR 0238) | fechada: leitura confirmada na RN-48 e na RN-49 (rodada 2) |
| P-02 | 1 | ux | produto | baixa | RN-46 não diz o que vale quando o plano ainda não começou | fechada: leitura confirmada na RN-46 (rodada 2) |
| P-03 | 1 | ux | produto | baixa | RN-40 não diz de onde contar quando não há nenhuma corrida marcada como feita | fechada: leitura confirmada na RN-40 (rodada 2) |
| P-04 | 1 | ux | produto | baixa | Não há como voltar atrás de um "Não vou fazer" depois que outra mudança aconteceu | fechada: leitura confirmada na RN-43 (rodada 2) |
| P-05 | 1 | ux | produto | baixa | "Uma atividade a menos" (RK-4 e RK-6) não diz qual, e RN-33 pede alternativa aplicável direto | fechada: leitura confirmada na RN-33 (rodada 2) |
| P-06 | 1 | design | design | baixa | O design system Live Run (artifact) e `docs/telas/index.html` mostram a identidade anterior aos ADRs 0242 a 0244 | adiada para depois da validação do usuário no aparelho (rodada 2) |
| P-07 | 1 | desenvolvedor | produto | baixa | Mudar o plano no meio da corrida e caminhada recomeça da etapa 1 (RN-22 e RN-46) | fechada: leitura confirmada na RN-46 (rodada 2) |
| P-08 | 1 | desenvolvedor | produto | baixa | Com tempo recente lento, a faixa de pace passa de 15:00/km, que a RN-31 proíbe (RN-10 e RN-27) | fechada: leitura confirmada na RN-10 e na RN-27 (rodada 2) |
| P-09 | 1 | desenvolvedor | produto | baixa | Início na véspera do objetivo: uma regra exige corrida, a outra exige o dia livre (RN-14 e RN-20) | fechada: leitura confirmada na RN-14 e na RN-20 (rodada 2) |
| P-10 | 1 | desenvolvedor | produto | baixa | Objetivo numa segunda deixa o longão da semana anterior na véspera (RN-20, RN-23 e RN-31) | fechada: leitura confirmada na RN-20 e na RN-31 (rodada 2) |
| P-11 | 1 | desenvolvedor | produto | baixa | Polimento, pausa e retomada não dizem o que vale para quem ainda corre e caminha (RN-20 e RN-40) | fechada: leitura confirmada na RN-20 e na RN-40 (rodada 2) |
| P-12 | 1 | desenvolvedor | produto | baixa | O prazo sugerido pode passar das 52 semanas permitidas (RN-08 e RN-09) | fechada: leitura confirmada na RN-09 (rodada 2) |
| P-13 | 1 | desenvolvedor | produto | baixa | "Ganho acima do máximo" do RK-5 não diz se é o do prazo ou o do nível (RN-10 e RN-32) | fechada: leitura confirmada no RK-5 (rodada 2) |
| P-14 | 1 | desenvolvedor | produto | baixa | Semana mais leve na etapa 1 não tem etapa anterior (RN-45) | fechada: leitura confirmada na RN-45 (rodada 2) |
| P-15 | 1 | desenvolvedor | produto | baixa | Data nova dentro da semana de hoje, ou logo depois, não combina com "a semana atual não muda" (RN-46) | fechada: leitura confirmada na RN-46 (rodada 2), com a P-72 |
| P-16 | 1 | desenvolvedor | produto | baixa | Marcar como feito um treino que tinha sido tirado, com outra corrida já feita ou prevista no mesmo dia (RN-31 e RN-36) | fechada: leitura confirmada na RN-36 (rodada 2) |
| P-20 | 1 | desenvolvedor | design | baixa | Entre 18 e 26 semanas, os números do gráfico de volume encostam uns nos outros se todos aparecem | fechada: leitura confirmada em 3-design.md, Plano, gráfico (rodada 2) |
| P-21 | 1 | desenvolvedor | ux | baixa | A folha do seletor de data no iPhone não tem título nem botões definidos | fechada: leitura confirmada em 2-ux.md, regras do Setup (rodada 2) |
| P-22 | 1 | desenvolvedor | design | baixa | Duas cores do protótipo não estão na tabela de tokens, e o progresso contraria a regra de `cor` e `traco` | fechada: leitura confirmada, com contraste calculado, e tokens na tabela de 3-design.md (rodada 2) |
| P-40 | 1 | desenvolvedor | desenvolvedor | baixa | Trocar só a data em "Mudar o plano" derruba a meta sugerida, e o motor entende como plano novo (RN-46) | fechada: corrigida, conferida pelo QA |
| P-41 | 1 | desenvolvedor | desenvolvedor | média | A lista de "Fazer em outro dia" fica lenta no fim de planos longos: 0,5 s no computador, e mais que isso no celular | fechada: corrigida, conferida pelo QA |
| P-42 | 1 | desenvolvedor | desenvolvedor | média | No Android, a cópia de segurança do sistema leva os dados para a nuvem, e o Perfil diz que nada sai do celular (RN-52) | fechada para o uso no Expo Go: corrigida, e a configuração nativa gerada sai com `allowBackup="false"` (conferida por Segurança e Tech Lead). Conferir de novo no primeiro app instalado, com a P-97 |
| P-43 | 1 | desenvolvedor | ux | baixa | Sem pace, a intensidade inteira da RN-27 não cabe ao lado do nome do bloco | fechada: leitura confirmada em 2-ux.md, Blocos (rodada 2) |
| P-44 | 1 | desenvolvedor | ux | baixa | Situações sem texto em 2-ux.md: recusas raras, data além do limite, semana do objetivo na lista e outras | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-45 | 1 | desenvolvedor | ux | baixa | "Trocar" nos pendentes, aviso de volta depois de correr e marca do dia pela metade não têm regra | fechada: leitura confirmada em 2-ux.md, Hoje (rodada 2) |
| P-60 | 1 | desenvolvedor | ux | baixa | 2-ux.md não diz o que o "Voltar" faz ao editar uma resposta pelo resumo | fechada: leitura confirmada em 2-ux.md, regras do Setup (rodada 2) |
| P-61 | 1 | desenvolvedor | ux | baixa | S4 não diz como voltar à data sugerida depois de trocar, nem como fica um início fora dos seis botões | fechada: leitura confirmada em 2-ux.md, S4 e S5 (rodada 2) |
| P-62 | 1 | desenvolvedor | ux | baixa | A contagem do setup no plano novo não tem regra: ele pula dois passos | fechada: leitura confirmada em 2-ux.md, regras do Setup (rodada 2) |
| P-63 | 1 | desenvolvedor | ux | baixa | "Mudar a data" sem data nova e os pontos de atenção em "Mudar o plano" não têm regra | fechada: leitura confirmada em 2-ux.md, Mudar a data e Mudar o plano (rodada 2) |
| P-64 | 1 | desenvolvedor | desenvolvedor | baixa | `identificar()` e `NOME_DO_PACOTE` ficaram sem uso nos dois pacotes: o app já usa o motor de verdade (ADR 0134) | **fechada** em 2026-12-30, num `chore`: as duas saíram dos pacotes, com os dois testes. `VOCE_NAO_MUDOU_NADA` já tinha saído na entrega 003 |
| P-70 | 1 | qa | produto | alta | Depois de uma prova longa, o plano novo prescreve um longão do tamanho da prova toda semana: 42 km seis dias depois da maratona, sem aviso (RN-18, RN-41 e RN-46) | fechada: corrigida, conferida pelo QA (rodada 2); a parte que sobrou é a P-130 |
| P-71 | 1 | qa | desenvolvedor | alta | Com dois longões na semana, a proteção do longão não vale: 13 km previstos onde o limite é 8,5, sem ajuste e sem aviso (RN-39 e CA-17) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-72 | 1 | qa | desenvolvedor | média | "Mudar a data" diz "Esta semana: sem mudança" quando a semana muda inteira (RN-42.2) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-73 | 1 | qa | desenvolvedor | média | Depois de "Mudar o plano", as semanas anteriores somem do Plano, e o app diz que elas continuam no histórico (RN-46, RN-53 e CA-27) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-74 | 1 | qa | desenvolvedor | média | O aviso do ajuste da semana continua no Hoje depois que o plano mudou, com números que não valem mais (RN-39) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-75 | 1 | qa | desenvolvedor | média | Depois de uma parada, trocar o objetivo para perto de hoje traz de volta limiar e longão (RN-40 e CA-19) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-76 | 1 | qa | desenvolvedor | baixa | No dia da troca de plano, os conflitos não olham o plano anterior: dois longões em dias seguidos, sem aviso (RN-43 e RK-7) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-77 | 1 | qa | desenvolvedor | baixa | Abrir o app com o relógio um mês adiantado encolhe o plano, e corrigir o relógio não o devolve | adiada na rodada 2 |
| P-78 | 1 | qa | desenvolvedor | baixa | Em "Melhorar o tempo", a data sugerida no aviso de prazo curto pode não tirar o aviso (RN-32 e RN-33) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-79 | 1 | qa | desenvolvedor | baixa | Toque duplo em "Mudar treino" abre a folha e a fecha | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-80 | 1 | qa | ux | baixa | Três textos que não batem com o caso: "Veio de amanhã", "você volta uma etapa" na etapa 1 e o objetivo contado em "2 treinos de 34 min" | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-81 | 1 | qa | produto | baixa | "Semana mais leve" na etapa 7 dá um treino mais longo: 40 min no lugar de 38 (RN-45) | fechada: corrigida, conferida pelo QA (rodada 2); a tela ficou com a P-132 |
| P-82 | 1 | qa | desenvolvedor | baixa | "Trocar" de "Feito" para "Não feito" não oferece encaixar o treino puxado (P-45) | adiada na rodada 2 |
| P-83 | 1 | qa | produto | baixa | Quem já corre mais que o teto do nível recebe prazo curto e longão menor que o que faz hoje (RN-15 e RN-18) | fechada: leitura confirmada na RN-15, texto da RN-18 corrigido (rodada 2), com a P-70 |
| P-84 | 1 | qa | produto | baixa | "Corri e não marquei" não resolve quem ficou semanas sem abrir o app: essas semanas não têm o que marcar (RN-39 e RN-40) | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-90 | 1 | seguranca | produto | média | "Nada sai daqui" e "Tudo fica só neste celular" não se sustentam: no iPhone com Expo Go, que é o uso de hoje, a cópia de segurança do iCloud provavelmente leva o plano (RN-52) | fechada: corrigida, conferida por QA e Segurança (rodada 2) |
| P-91 | 1 | seguranca | desenvolvedor | baixa | Uma gravação que entra enquanto "Apagar tudo" roda traz os dados de volta (RN-51) | fechada: corrigida, conferida por QA e Segurança (rodada 2) |
| P-92 | 1 | seguranca | desenvolvedor | baixa | Um link com `?origem=__proto__` derruba o app | fechada: corrigida, conferida por QA e Segurança (rodada 2) |
| P-93 | 1 | seguranca | desenvolvedor | baixa | O mapa de rotas do Expo Router e a tela de rota inexistente, em inglês, vão no app de produção | fechada: corrigida, conferida por QA e Segurança (rodada 2) |
| P-94 | 1 | seguranca | desenvolvedor | baixa | Com `expo start --tunnel`, quem souber o endereço executa código no app aberto e lê os dados. Falta avisar para não usar | fechada (rodada 3): avisos no `CLAUDE.md` e em 4-desenvolvimento.md, conferidos por QA e Segurança |
| P-95 | 1 | seguranca | desenvolvedor | baixa | No Expo Go, o plano está preso ao computador que roda o servidor: em outro computador ele some da tela, continua no iPhone e "Apagar tudo" não o alcança | fechada (rodada 3): avisos no `CLAUDE.md` e em 4-desenvolvimento.md, conferidos por QA e Segurança |
| P-96 | 1 | seguranca | desenvolvedor | baixa | `npm audit --omit=dev`: 38 avisos, 1 crítico, todos em ferramentas de build. Três têm atualização compatível | **fechada** em 2026-12-30, num `chore`: as três foram atualizadas, e o crítico saiu. Sobram 24 avisos, sem atualização compatível |
| P-97 | 1 | seguranca | desenvolvedor | baixa | Antes do primeiro app instalado: permissões do Android que ninguém usa, transferência entre aparelhos, identificadores e licença das fontes | licença da fonte corrigida, conferida por QA e Segurança (rodada 2); o resto adiado para antes do primeiro app instalado |
| P-98 | 1 | seguranca | tech-lead | baixa | Agentes que leem a web e têm terminal não levam a regra contra instrução de página no próprio arquivo, e o "nada de push" é só texto | regra nos dois agentes conferida por Segurança (rodada 2); a trava para `git push` e a proteção da `main` dependem do usuário, com a recomendação em 7-tech-lead.md |
| P-99 | 2 | ux | desenvolvedor | baixa | "O que muda" compara o plano antigo inteiro com o que falta do novo: "10 semanas" vira "2 semanas" com a mesma data | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-100 | 2 | ux | desenvolvedor | baixa | O aviso de volta fala de treinos fortes que não existiam, e o de 28 dias oferece "Mudar a data", que não muda os treinos | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-110 | 2 | design | ux | baixa | Com dois motivos num aviso só, a segunda frase fica sem sujeito: "Semana para voltar aos poucos. (…) Passou de 9 para 8,5 km." | fechada: corrigida com a leitura adotada, conferida pelo QA (rodada 2) |
| P-111 | 2 | design | desenvolvedor | baixa | No detalhe de outra atividade, "Previsto" encosta no chão cinza | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-112 | 2 | design | desenvolvedor | baixa | Em lista, a silhueta fica até 8 pt abaixo do centro da linha e parece desalinhada do nome | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-113 | 2 | design | desenvolvedor | baixa | Antes do início, o título ocupa 4 linhas de 72 pt e nada domina | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-114 | 2 | design | desenvolvedor | baixa | O rodapé do setup, do resumo e de "Mudar o plano" corta o conteúdo sem fio: em 375 × 667, uma linha do resumo some sem sinal | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-115 | 2 | design | desenvolvedor | baixa | No dia do objetivo, a seta quebra a frase: "É hoje: >" | fechada: corrigida, conferida pelo QA (rodada 2) |
| P-120 | 2 | desenvolvedor | ux | baixa | Em "Corri e não marquei", o foco no campo e o teclado tiram da tela o apoio que explica por que o app pergunta | fechada (rodada 3): foco confirmado, e o motivo está na ajuda do campo; conferida pelo QA na web, falta o teclado do iPhone |
| P-121 | 2 | desenvolvedor | produto | baixa | Iniciante com maior corrida de até 4 km e 14 a 27 dias parado volta para a corrida e caminhada no plano novo (RN-22 e RN-40) | fechada: leitura confirmada na RN-40 (rodada 3) |
| P-122 | 2 | desenvolvedor | produto | baixa | A regra não diz o que fazer com o treino puxado levado para a semana de volta ou de recuperação (RN-40, RN-41 e RN-44) | fechada: leitura confirmada na RN-44, e texto da recusa confirmado em 2-ux.md, Mudar treino (rodada 3) |
| P-130 | 2 | qa | produto | média | Depois da recuperação de uma prova longa, o primeiro longão volta inteiro: três semanas de 5 km e, na quarta, 32 km, sem aviso (RN-15, RN-39 e RN-41) | fechada (rodada 3): regra corrigida na RN-15 e na RN-41, com números no Plano C; conferida pelo QA no motor e na tela |
| P-131 | 2 | qa | desenvolvedor | baixa | Com a letra a 200%, "Recomeçar do meu ponto de hoje" sai da tela (UX-08) | fechada (rodada 3): link e botão compacto quebram em linhas; conferida pelo QA a 200% em 375 × 667, falta a letra do iPhone |
| P-132 | 2 | qa | ux | baixa | "Semana mais leve" nas etapas 3, 7 e 8 mostra o mesmo texto antes e depois: "Corrida e caminhada 38 min" (RN-42.2 e RN-45) | adiada na rodada 3: pede campo novo nos dados salvos |
| P-133 | 2 | qa | ux | baixa | O aviso do RK-7 diz "O longão" sem dizer qual, quando há dois na semana | fechada (rodada 3): o aviso diz o dia; conferida pelo QA |
| P-134 | 2 | qa | desenvolvedor | baixa | "Maior longão: 14 km, sem mudança" conta semanas que já passaram sem a pessoa correr (RN-46) | adiada na rodada 3 |
| P-135 | 3 | desenvolvedor | produto | baixa | Começando do zero, quem muda a idade na segunda em que os longões voltam recebe 4 km, e quem não muda, 6 (RN-15 e RN-41) | leitura literal adotada, sem mudar código; a confirmar depois da entrega |
| P-140 | 3 | qa | produto | baixa | Na semana em que os longões voltam depois da maratona, ou de qualquer objetivo acima de 10 km, o Avançado já recebe dois treinos fortes e passa de 25 para 62 km (RN-25 e RN-41) | fechada na entrega [006](../006-pendencias-do-app/7-tech-lead.md): as leves voltam em duas semanas (RN-112, ADR 0275). Os treinos fortes já esperavam desde a 002 (ADR 0247) |
| P-141 | 3 | qa | desenvolvedor | baixa | No Plano, "16 km, longão de 8 km" numa semana em que o longão baixou para 5,5 km, ou saiu dela | fechada na entrega [006](../006-pendencias-do-app/7-tech-lead.md): a linha diz o longão que está na semana (RN-116) |
| P-142 | 3 | qa | ux | baixa | Mudança desfeita aparece no fim do Plano como se valesse, sem "Desfeita" (RN-49) | fechada na entrega [006](../006-pendencias-do-app/7-tech-lead.md): embaixo da frase, "Desfeita hoje às 9:10" (RN-117) |
| P-150 | 3 | tech-lead | ux | baixa | O antes e depois fala no passado antes de a pessoa confirmar: "Leve 5 km foi de sexta para sábado", em cima do botão "Mudar para sábado" (RN-42.2) | fechada na entrega [006](../006-pendencias-do-app/7-tech-lead.md): antes de confirmar, o presente (RN-118, ADR 0276) |
| P-151 | 3 | tech-lead | desenvolvedor | baixa | `replanejar.ts` tem 1.022 linhas com as quatro mudanças, a data e o plano novo num arquivo só | fechada na entrega [006](../006-pendencias-do-app/7-tech-lead.md): dividido por assunto, sem mudar comportamento (RN-121) |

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
- QA (rodada 1): 9,7 ms no plano de 44 semanas, na 42ª.

### P-42: cópia de segurança do Android

- Causa: sem `android.allowBackup: false` em `app.json`, o Android copia o banco do AsyncStorage para a conta Google. No iPhone, a biblioteca já fica fora do iCloud.
- Hoje, no Expo Go, não acontece. Vale para o primeiro app instalado de verdade.
- Correção (rodada 1): `android.allowBackup: false` em `app.json`. A [documentação do Expo](https://docs.expo.dev/versions/latest/config/app/) diz que o padrão é `true` e que `false` impede a cópia e a restauração. Falta conferir num app instalado, o que o Expo Go não permite.
- Resta: a partir do Android 12, a transferência direta de um aparelho para outro pode não seguir essa opção em todo fabricante. Não passa pela nuvem.
- Segurança (rodada 1): a configuração nativa gerada sai com `allowBackup="false"`. A frase "no iPhone, a biblioteca já fica fora do iCloud" vale para o app instalado, e não para o Expo Go (P-90).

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

### P-70: longão do tamanho da prova depois do objetivo

- Passos: Intermediário, 4 corridas, completar 42,2 km. Marcar tudo como feito, inclusive o objetivo. No dia seguinte, "Montar um plano novo", 10 km, aceitar as sugestões.
- Obtido: "Sugerida: 4 semanas cheias para subir aos poucos a partir de 42 km", e o plano traz longão de 42 km no domingo seguinte e nas duas semanas depois dele. Nenhum aviso. Com a meia maratona, 21 km toda semana para um objetivo de 10 km. Com "Sem objetivo definido", 42 km sem fim.
- Esperado: a RN-18 limita o longão a 32 km e a 2h30 ou 3h30, e ninguém treina 42 km seis dias depois de uma maratona. A causa está na regra: a RN-46 preenche com a maior corrida dos últimos 28 dias "sem o teto da RN-15", a prova entra nessa conta, e a RN-18 diz que longão inicial maior que o pico se mantém.
- Também no meio do plano: quem fez um longão de 27,5 km no plano da maratona e muda para 10 km recebe 27,5 km toda semana.
- Contorno: corrigir "Sua corrida hoje" no resumo.
- Caminho: `pontoDePartida` em `partida.ts` e `respostasParaMudar` em `replanejar.ts`.
- Sugestão a Produto: a prova não conta como corrida mais longa, o longão inicial respeita os tetos da RN-18 e o pico do objetivo novo, e a primeira semana depois do objetivo só tem leves.
- Teste para a suíte depois da correção: nenhum plano novo com longão acima dos tetos da RN-18, para todo nível e objetivo concluído.
- Produto (rodada 2): sugestão aceita, com três precisões. O teto é o maior entre o do nível e o pico do objetivo novo (RN-15); a recuperação dura 1, 2 ou 3 semanas, conforme o objetivo feito (RN-41); e o número informado no setup não levanta o teto, o que hoje acontece ao mudar o plano nos primeiros 28 dias (`doSetup`, em `respostasParaMudar`; lido no código, não executado). Exemplo com datas na RN-41.

### P-71: dois longões na semana

- Passos: Intermediário, corrida mais longa de 10 km, 4 corridas, 21,1 km até 13/06/2027, início em 22/12/2026. Não fazer os longões de 31/01, 07/02 e 14/02. No domingo 21/02, passar o longão de 8 km para segunda. Abrir na segunda.
- Obtido: segunda 8 km, quarta limiar 8 km e domingo **13 km**. Nenhum ajuste, nenhum aviso.
- Esperado: a maior corrida feita em 28 dias foi de 8 km, então o limite é 8,5 (RN-39, CA-17). Sem mover o treino, o app faz certo: domingo 8,5 km, leves e limiar 5,5 km, com o aviso.
- Causa: `longaoPorVir`, em `virada.ts`, olha só o primeiro longão da semana. O segundo passa sem conferência.
- O RK-7 também não avisa: `longoesAcimaDoPasso`, em `conflitos.ts`, conta como referência o longão que a pessoa não fez.
- Por que alta: passar o longão de domingo para segunda é uma mudança natural, e quem perde longões é quem mais precisa do limite.
- Teste para a suíte: na virada, todo longão previsto da semana fica no limite da RN-39, e não só o primeiro.

### P-72: data nova perto de hoje

- Passos: na quarta 13/01, "Mudar o plano", "Mudar a data do objetivo", domingo 17/01.
- Obtido: a folha diz "Esta semana: sem mudança". Ao confirmar, quarta passa de progressivo 5,5 para leve 3,5 km, quinta perde inferiores, sexta passa de 5,5 para 3,5 km, e o longão vira o objetivo. Em "Mudar outras respostas", a tela diz "A semana atual não muda." e, logo abaixo, lista os dias dela que mudam.
- Esperado: RN-42.2, o antes e o depois de todos os dias afetados antes de confirmar. Pela P-15, a semana muda quando a data cai nela ou até 3 dias depois.
- Também: se a data muda os dias já detalhados da semana que vem, a folha não os mostra. A prévia do motor já traz todos em `dias`.
- Caminho: `linhasDaDataNova` em `textos/mudancas.ts` tem a frase fixa, e `ConteudoDaPrevia.tsx` esconde os dias quando há `linhasDaData`. O apoio fixo está em `montarPrevia` e em `montarMudarPlano`.
- Teste para a suíte: se a prévia tem dia até domingo, nenhum texto diz que a semana não muda, e os dias aparecem.

### P-73: histórico depois do plano novo

- Passos: com três semanas feitas, "Mudar outras respostas", de 4 para 3 corridas, confirmar, abrir o Plano.
- Obtido: "Semanas anteriores, 1 a 3" some. Só dá para ver a semana atual e os 3 dias da faixa. O mesmo vale para o plano concluído depois de montar outro.
- Esperado: "O que você já fez continua no histórico", que o app promete na mesma tela, RN-46 ("passado e marcações ficam"), RN-53 (as semanas anteriores) e RN-36 (marcar sem limite de dias).
- Os dados não se perdem: estão em `anteriores`, com as 19 marcações do teste. Falta mostrar.
- Caminho: `anterioresDe`, em `estado/telas/plano.ts`, só lê `estado.plano`.
- Teste para a suíte: depois do plano novo, todo treino marcado continua alcançável pelo Plano.

### P-74: aviso de um plano que já mudou

- Passos: perder longões até aparecer "O longão de domingo ficou menor. Passou de 13 para 12 km". Sem tocar em "Entendi", mudar de 4 para 3 corridas.
- Obtido: o Hoje continua dizendo 12 km, e o longão do plano novo é de 11 km. O mesmo ocorre ao tirar o longão. Depois de "Recomeçar do meu ponto de hoje", sobra "O prazo ficou curto. Com isso, o prazo até 13 jun ficou curto.", sem o motivo. Depois de trocar a data, o aviso cita a data antiga.
- Esperado: o aviso só vale enquanto o treino dele está como ele diz.
- Caminho: `ajusteDaSemana`, em `consultas.ts`, procura qualquer ajuste automático da semana, mesmo com outra mudança por cima.
- Teste para a suíte: a distância que o aviso diz é a do longão previsto no plano.

### P-75: parada longa e data perto

- Passos: parar em 14/02 num plano de 21,1 km e voltar em 23/03. A semana tem leves de 3 km, como manda a RN-40. Trocar a data do objetivo para 30/03.
- Obtido: quarta limiar 5,5 km, sexta leve 5,5 km e domingo longão 8 km, com 37 dias sem correr. Com 15 a 23 dias parado, o limiar também volta.
- Esperado: RN-40, sem qualidade a partir de 7 dias e só leves de 3 km a partir de 28.
- Caminho: `comOObjetivoPerto`, em `replanejar.ts`, refaz a semana sem olhar a pausa.
- Há aviso de prazo curto e de semana puxada, e "Desfazer" funciona.
- Teste para a suíte: com 7 dias ou mais sem correr, nenhuma mudança de data traz qualidade para a semana de hoje.
- Produto (rodada 2): vale para toda mudança, e não só para a data. O plano novo também zera a pausa, porque `diasSemCorrer` conta do início dele (lido no código, não executado). Com 14 a 27 dias parado, ele parte de 70% da maior corrida (RN-40).

### P-76: conflito com o plano anterior

- Passos: domingo com longão de 21 km previsto; na segunda, plano novo; em "Não vou fazer" no longão do domingo seguinte, o app oferece passar para hoje, segunda.
- Obtido: longões em 21/02 e 22/02, sem aviso. Também com atividade de perna no domingo.
- Caminho: `conflitosDosDias` recebe só os treinos do plano atual.
- Achado em 7 de cerca de 6 mil sequências sorteadas.

### P-77: relógio adiantado por engano

- Passos: plano de 10 km em dia até 17/01, com tudo feito. Abrir uma vez com o relógio em 17/02, voltar a data e seguir marcando tudo.
- Obtido: longões de 2,5 a 5 km no lugar de 5,5 a 9,5 até o fim do plano, com "Faz 31 dias desde a sua última corrida" no registro, sem desfazer. Acontece de 28 dias em diante. Até 21, o plano se recupera sozinho. Fuso e virada de dia não causam isso.
- Contorno: "Mudar o plano".
- Produto (rodada 2): adiada. Quem testar mudando o relógio do aparelho não deve usar o plano de verdade.

### P-78: data sugerida que não resolve

- Passos: Iniciante, "Melhorar o tempo" em 42,2 km, 5 km em 25:00, data em 6 semanas. Tocar na alternativa com a data sugerida.
- Obtido: o aviso continua, agora sem outra data.
- Causa: a sugestão usa o pace do nível, e o aviso, o do tempo recente. Os tetos em horas dão picos diferentes.
- Só acontece de 30 km em diante, com tempo bem mais rápido que o do nível.

### P-79: toque duplo em "Mudar treino"

- Obtido: o segundo toque, de 80 a 400 ms depois, cai no véu e fecha a folha. A pessoa vê a tela piscar.
- Esperado: toque duplo vale um, como nos outros botões.
- É também a explicação mais provável para a falha intermitente do roteiro do Desenvolvedor. Com intervalos de gente, 90 idas e voltas nas folhas passaram sem nenhuma falha. Só falhou com toques em menos de 60 ms, ou com duas mudanças em menos de 500 ms, que o app ignora de propósito.

### P-80: textos

- Treino movido de amanhã para sábado: o Plano diz "Veio de amanhã". Sugestão: o dia da semana ou a data.
- Semana mais leve na etapa 1: "De hoje a domingo, você volta uma etapa." Não há etapa anterior: são 5 repetições no lugar de 8 (P-14).
- Objetivo de até 4 km a partir da caminhada: a última semana diz "2 treinos de 34 min", e um deles é o objetivo de 1 km.

### P-81: etapa 7 mais leve

- A etapa 7 tem 38 min e a 6 tem 40, com os mesmos 24 min correndo. A folha mostra "38 min" virar "40 min" numa mudança que promete aliviar.
- Produto (rodada 2): a 8 tem o mesmo problema (de 35 para 38 min), e a 3 também, por meio minuto. A RN-45 passa a usar a etapa mais alta com menos minutos correndo e que não dura mais no total, com a lista das nove.

### P-82: "Trocar" nos pendentes

- Passos: progressivo de ontem sem resposta, "Fiz", "Trocar".
- Obtido: vira "Não feito" direto. Pela P-45, se ainda dá para encaixar, abre a folha.

### P-83: teto do nível e o que a pessoa já corre

- Exemplo: Avançado com corrida de 30 km no mês, maratona em 11 semanas. O plano começa em 18 km, chega a 27,5 e avisa "não dá para chegar lá subindo aos poucos".
- A RN-15 corta em 18, e a RN-18 diz que "o plano nunca reduz o que a pessoa já corre". O Desenvolvedor seguiu a RN-15. Decidir junto com a P-70, que é o mesmo teto pelo outro lado.
- Produto (rodada 2): vale a RN-15. Uma corrida longa no mês não é base para repeti-la toda semana. O aviso de prazo curto continua e não bloqueia; melhorá-lo fica para depois.

### P-84: "Corri e não marquei"

- Exemplo: 30 dias correndo sem abrir o app. O botão leva ao Plano, mas as semanas que passaram fechadas não têm treinos (RN-39). A pessoa não consegue contar o que fez, e o aviso não sai.
- Contorno: "Recomeçar" e corrigir a corrida mais longa.
- Produto (rodada 2): o contorno vira o caminho do próprio botão quando alguma semana dos últimos 28 dias passou com o app fechado (RN-40).

### P-90: a promessa de que nada sai do celular

- Onde: `PERFIL.soAqui` e `PASSO_OBJETIVO.apoio` em `textos/telas.ts`, RN-52 e 2-ux.md.
- Caminho no iPhone com Expo Go: ele troca a pasta do AsyncStorage por `Documents/…/RCTAsyncLocalStorage` ([código do Expo Go](https://raw.githubusercontent.com/expo/expo/main/apps/expo-go/ios/Exponent/Versioned/Core/EXVersionManagerObjC.mm)). O iOS copia `Documents` para o iCloud, salvo marcação em contrário, e a marcação da biblioteca (`RNCAsyncStorage.mm`, `_ensureSetup`) é feita em outra pasta, `Application Support`.
- Certeza: **provável, não provado.** Li o código publicado, e não a versão instalada, e não achei o Expo Go marcando a pasta. Confirmar no iPhone: ver se o Expo Go aparece, e com que tamanho, na lista de apps do Backup do iCloud, em Ajustes.
- Também: no Android 12 ou mais novo, `allowBackup: false` pode não impedir a transferência direta entre aparelhos ([Google](https://developer.android.com/identity/data/autobackup)); na web, os dados ficam no navegador do computador.
- Por que média: é a única informação que a pessoa recebe sobre onde ficam os dados, vem antes da coleta e é absoluta. O dado em si é de baixo risco, e a cópia vai para a conta dela.
- Correção proposta: dizer o que o app controla. Exemplo, com o texto final de UX: "O app não envia os seus dados para ninguém. A cópia de segurança do celular pode guardar o plano." O S1 perde o "só". O teste em `replanejar.test.tsx` fixa a frase antiga.
- Produto (rodada 2): a RN-52 lista o que o app pode e o que não pode dizer, num texto só para o Expo Go e o app instalado. As duas frases também estão na galeria (`galeria/pecas.tsx`).

### P-91: gravação durante o "Apagar tudo"

- Provado com a loja e o repositório de verdade e um armazenamento lento, em dois casos: (a) na tela de falha, confirmar "Apagar tudo" e tocar em "Tentar de novo" antes de terminar, num dia novo; (b) o plano ainda sendo montado quando se apaga.
- Obtido: `apagarTudo` responde que deu certo, a tela fica vazia e o plano continua no disco. No caso (a), ele volta ao reabrir.
- Causa: `geracao` só sobe depois de apagar, e `abrir` e `montarPlano` não olham `apagando`. A gravação entra na fila atrás do apagar.
- Por que baixa: em (a), a janela é de milésimos de segundo; em (b), nenhuma tela de hoje permite. Com o Supabase ou a IA, a janela passa a segundos, e aí é alta.
- Correção: subir `geracao` ao começar a apagar, recusar gravação e leitura enquanto `apagando`, e um teste para cada caso.

### P-92: link que derruba o app

- Passos: abrir `/mudancas?origem=__proto__` (no app instalado, `appcorrida://mudancas?origem=__proto__`, que qualquer página pode oferecer).
- Obtido: exceção do React e tela vazia, no pacote web de produção. Com `constructor`, o voltar fica sem nome. Nenhum dado muda, e abrir pelo ícone volta ao normal.
- Causa: `origem in NOME_DA_ORIGEM` aceita o que vem do protótipo do objeto, em `nomeDaOrigem` (`textos/telas.ts`) e em `TelaDetalhe.tsx`.
- Correção: `Object.hasOwn`, como `leitura.ts` já faz, num lugar só.

### P-93: rotas do framework em produção

- `/_sitemap` lista os arquivos de rota e mostra versão do SDK e modo; endereço errado abre "Unmatched Route". Não expõem dado pessoal, e o código é público: é superfície sem uso e texto fora do idioma.
- Correção: `["expo-router", { "sitemap": false }]` em `app.json` e um `+not-found.tsx` que volta ao Hoje.

### P-94: servidor de desenvolvimento

- Conferido com o servidor no ar e um aparelho simulado: pela rede local, a lista de aparelhos não aparece, e o depurador recusa a conexão.
- Por um túnel, a conexão chega como se fosse do próprio computador. Com um repassador local no lugar do ngrok e o cabeçalho `Origin` forjado, `Runtime.evaluate` chegou ao aparelho: é ler o AsyncStorage inteiro.
- Ninguém usa `--tunnel` hoje, mas é a saída que aparece para quem quer abrir o app fora de casa.
- Correção: em `CLAUDE.md` e em "Como rodar no iPhone", só rede de confiança e nunca `--tunnel`. O pacote também vai sem cifra pela rede local.

### P-95: o plano e o computador

- Causa: sem conta Expo, a identidade do projeto no Expo Go é `@anonymous/app-corrida-<código>`, e o código é sorteado e guardado em `~/.expo/state.json` do computador. Conferido: outra pasta pessoal, outro código. Entrar na conta com um projeto EAS também pode trocá-la.
- Efeito: outro computador, ou essa pasta apagada, abre o app vazio. O plano antigo fica no Expo Go, fora do alcance de "Apagar tudo", e só sai limpando os dados do Expo Go ou apagando o Expo Go.
- Correção: avisar em "Como rodar no iPhone". Some com o app instalado.

### P-96: dependências com aviso

- Os mesmos 38 avisos existiam antes da branch. Pelo mapa do pacote de iOS e de web, nenhuma biblioteca com aviso entra no app.
- `npm audit fix` para num conflito de versões. Numa cópia, `npm update cross-spawn node-forge terser` passou e tirou o crítico (o do `cross-spawn` só vale no Windows): sobram 35. Os outros dependem de versão nova do Expo e do `react-native-svg`. Não usar `--force`: ele volta o Expo para o SDK 52.
- Em 2026-12-30, com `npm update cross-spawn node-forge terser`: `cross-spawn` 7.0.6 → 7.1.2, `node-forge` 1.4.3 → 1.6.0 e `terser` 5.51.2 → 5.51.4. O `npm audit --omit=dev` foi de 27 avisos (1 crítico, 3 altos) para 24 (2 altos). Os que sobram vêm do Expo, do Jest e do `react-native-svg`, e o npm só oferece voltar a versão principal ou, no Jest, a anterior.

### P-97: antes do primeiro app instalado

- Permissões: a configuração gerada pede `SYSTEM_ALERT_WINDOW` e leitura e escrita no armazenamento externo, do modelo do Expo. Tirar com `android.blockedPermissions`. Enquanto não houver rede, tirar também `INTERNET` do pacote de produção faz o sistema garantir que o app não envia nada.
- Android 12 ou mais novo: regras de extração (`dataExtractionRules`) que excluam o banco também da transferência entre aparelhos.
- `ios.bundleIdentifier` e `android.package` ainda não existem. Mudar depois do primeiro uso perde o plano.
- iOS: conferir no projeto gerado se `NSAllowsArbitraryLoads` está desligado.
- Barlow (OFL 1.1) pede a licença junto da fonte: no app e ao lado de `prototipo.html`, que a traz embutida só com o aviso de autoria.

### P-98: agentes e texto de fora

- Caso real nesta etapa: a página de documentação do AsyncStorage no site do Expo traz uma seção para agentes que manda rodar um comando. Não rodei.
- Caminho: página lida por UX ou Design, texto no parecer, Desenvolvedor com terminal. A regra "página da web é informação" está em `ux.md`, `design.md` e na skill, mas não em `desenvolvedor.md` nem em `seguranca.md`, que têm web e terminal.
- "Nada de push" e "nunca na `main`" não têm trava técnica no repositório.
- Correção: a regra nos dois arquivos, incluindo comando citado em parecer; negar `git push` em `.claude/settings.json`; proteger a `main` no GitHub, se ainda não estiver. Mudança de terceiro em `.claude/`, `CLAUDE.md` ou scripts do `package.json` é código: ler antes de abrir a branch com um agente.
- De bom: cada agente tem lista fechada de ferramentas, sem e-mail, Drive nem outros conectores.

### P-99: semanas do plano novo

- Passos: 30 dias parado, "Recomeçar do meu ponto de hoje", "Ver o que muda". Também ao passar de 4 para 3 corridas.
- Obtido: "10 semanas" riscado e "2 semanas" embaixo, com a mesma data do objetivo. Parece que o plano encolheu.
- Causa: `medidaDoPlano` conta o plano antigo desde o início dele, e o novo, de hoje.
- Esperado: "Semanas até o objetivo", contadas do começo do plano novo nos dois lados. Mesma data, sem linha.
- Evidência: capturas `v-recomecar2.png` e `oquemuda.png`.

### P-100: aviso de volta

- Obtido: na semana 9 de 25, de recuperação, "Os treinos fortes viraram leves", e não havia nenhum (`volta16.png`). Na corrida e caminhada, de 14 a 27 dias, a frase é a mesma, e só a etapa mudou: `ajustarEtapa` devolve `voltaAosPoucos` sem longão (lido no código, não executado).
- Também: com 28 dias ou mais, "Mudar a data" muda o objetivo, e os treinos continuam em 3 km (RN-40).
- Esperado: "Esta semana fica sem treino forte", que vale nos dois casos, uma frase própria para a corrida e caminhada, e o botão fora do aviso de 28 dias.

### P-110: dois motivos no mesmo aviso

- Passos: não fazer os longões de 10, 17 e 24/01 e ficar 7 dias sem correr. Na segunda ou depois, o Hoje mostra: "Semana para voltar aos poucos" / "Faz 7 dias desde a sua última corrida. (…) Passou de 9 para 8,5 km. A sua maior corrida…".
- Problema: o sujeito da segunda frase estava no título, que não aparece. Não dá para saber o que passou de 9 para 8,5. O texto novo de 2-ux.md mantém o caso ("o título do primeiro e as duas frases").
- Leitura adotada: quando não é o primeiro motivo, a frase começa com o treino: "O longão de {domingo} passou de {9} para {8,5} km." Com dois longões, a frase já traz os dias.

### P-111: chão no detalhe de outra atividade

- Obtido: 4 pt entre a última linha de texto e o chão, em `TelaDetalhe.tsx`. No Hoje são 22 (`cabecaSemMedida`).
- Esperado: 22, também quando há texto de apoio da situação.

### P-112: silhueta nas listas

- Obtido: o desenho é apoiado embaixo de uma caixa fixa de 28 (Plano), 26 (antes e depois) ou 32 (próximo treino). Medido no Plano: um leve fica 8,3 pt abaixo do centro da linha, e um limiar, 4,2.
- Esperado: nesses três lugares, a caixa tem a altura do desenho e fica centrada. Na `FaixaDeSeteDias`, a base fixa continua, porque os dias estão lado a lado.
- Origem: o protótipo era assim. Corrigido nele.

### P-113: título antes do início

- Obtido: "Seu plano começa segunda, 4 jan 2027" inteiro em `grande`.
- Esperado: "Seu plano começa" em `tipo` e a data em `grande`, 6 pt abaixo. O texto não muda, e o leitor de tela lê um cabeçalho só.

### P-114: fio do rodapé

- Obtido: só o detalhe usa `<Rodape comDivisoria>`. No resumo de "Melhorar o tempo" em 375 × 667, a tela termina depois de "Datas", e "Tempo de hoje" fica escondido. Em "O que muda", 10 pt do aviso de risco aparecem cortados.
- Esperado: o fio em todo rodapé de tela, e `comDivisoria` deixa de ser opção. Na `Folha`, só quando o conteúdo rola.

### P-115: seta no dia do objetivo

- Esperado: `TituloComSeta` sem a seta quando o card é o do objetivo. O toque e o rótulo do leitor de tela não mudam.

### P-120: apoio fora da tela

- Passos: 30 dias parado com o app fechado, "Corri e não marquei". A tela abre com o apoio à vista e, menos de 1 s depois, rola até o campo e põe o foco nele, como pede 2-ux.md.
- Obtido: em 390 × 844, sobra a última linha do apoio; em 375 × 667, nenhuma. Com o teclado do iPhone aberto deve sumir também, mas aqui não dá para conferir.
- Leitura adotada: o foco fica, porque é o que UX pediu, e o rótulo do campo diz o que responder. Sugestão: levar "Diga qual foi, e o plano se refaz com ela" para a ajuda do campo.

### P-121: Iniciante, pausa e corrida e caminhada

- Exemplo: Iniciante com 4 km de maior corrida marcada, 15 dias parado, "Mudar o plano". 70% dão 2,5 km, e abaixo de 3 a RN-22 manda começar na etapa 5. No plano que ele já tinha, o longão só baixaria para 2,5 km.
- Leitura adotada: a literal. É a mesma conta de quem informa 2,5 km no setup, e a mais leve das duas. A linha "Sua corrida hoje" diz 2,5 km, e a pessoa pode corrigir.
- Alternativa: manter a corrida contínua, com o mínimo de 3 km da RN-15.

### P-122: treino puxado levado para a semana de volta

- Exemplo: 8 dias parado, quinta. O limiar da semana que vem passa para sexta desta, no lugar de um leve. Também vale para o longão levado a uma semana de recuperação.
- Leitura adotada: o dia aparece na lista, apagado, com o motivo (recusa `semanaDeVolta`). Mover o que já está previsto na própria semana continua valendo.
- Alternativa: aceitar e transformar em leve com a mesma distância, como na RN-42.3.
- O texto da recusa, "Semana para voltar aos poucos.", é do Desenvolvedor das telas. Falta UX confirmar, também para a recuperação.

### P-130: longão inteiro logo depois da recuperação

- Passos: fazer um plano de 42,2 km inteiro, inclusive o objetivo. No dia seguinte, "Montar um plano novo" e aceitar tudo o que vem preenchido, que é outra vez 42,2 km.
- Obtido, longão/volume por semana, com a data que o próprio app sugere, 7 semanas depois:

  | Nível, corridas | 3 de recuperação | 4ª semana | Maior corrida marcada nos 28 dias antes | Avisos |
  |---|---|---|---|---|
  | Iniciante, 3 | – / 15 | **26 / 36** | 5 | RK-2 e RK-3, que falam de outra coisa |
  | Intermediário, 4 | – / 20 | **30 / 54** | 5,5 | nenhum |
  | Avançado, 5 | – / 25 | **32 / 76** | 7,5 | nenhum |

  Também para 30 km depois da maratona (18,5, 21 e 23,5). Depois da meia, são 17 km três semanas depois da prova, com 15 a 25 km por semana no meio: mais discutível, e a mesma conta.
- **O código faz o que a regra diz.** O furo é da regra: a RN-39 limitaria a 6 ou 8 km, mas "nos primeiros 28 dias do plano conta também o longão inicial", e as três semanas de recuperação cabem nesses 28 dias. A corrida que sustenta os 32 km foi feita sete semanas antes.
- **A própria regra se contradiz:** na mesma segunda da quarta semana, com as mesmas marcações, quem só troca a idade recebe 6, 12 e 18 km, porque aí o teto olha a maior corrida marcada em 28 dias. Quem não mexe recebe 26, 30 e 32.
- Esperado: RN-04 e RN-39, em que o risco está no salto em relação à maior corrida recente.
- Por que média, e não alta como a P-70: o longão vem 28 dias depois da prova, e não 6, e a pessoa já fez essa distância, sete semanas antes. Por que não baixa: é o caminho sem tocar em nada, e ninguém avisa.
- Contorno: corrigir "Sua corrida hoje" no resumo.
- Sugestão a Produto: depois da recuperação, o longão inicial fica no teto do nível, que é o número do exemplo da CA-34, ou em 70%, como na volta de 14 a 27 dias (RN-40). Daí sobe pela RN-16, e a data sugerida acompanha.
- Teste para a suíte depois da correção: para todo nível e par de objetivos, o primeiro longão depois da recuperação respeita o limite escolhido. O oráculo (`oraculo.ts`) muda num ponto só, em `partida`.

### P-131: botão cortado com letra grande

- Passos: 30 dias parado, 375 × 667, letra a 200%.
- Obtido: "Recomeçar do meu ponto" e o resto fora da tela. O texto não quebra e passa 158 pt da borda. O toque funciona. "Corri e não marquei" cabe.
- Vem da rodada 1: essa tela não estava na minha conferência de letra grande.
- Caminho: os links do `BlocoDeAviso`, em linha, sem largura máxima.

### P-132: antes e depois iguais

- Passos: Começando do zero, na etapa 7, "Deixar a semana mais leve".
- Obtido: três linhas "Corrida e caminhada 38 min", apagadas, como dia que não muda. A troca existe: de 2 × 12 para 4 × 5 min correndo. O registro mostra o mesmo.
- Acontece onde o total é igual: 3 para a 1 (34 min), 7 para a 5 (38) e 8 para a 4 (35). Nas outras seis, o total muda e a tela mostra.
- A frase de cima, "você corre menos tempo em cada treino", está certa. Falta ver quanto, por exemplo "24 para 20 min correndo".

### P-133: qual longão

- Passos: domingo com longão de 8 km, passar para segunda, com outro de 13 km no domingo seguinte.
- Obtido: "O longão fica 5 km maior que qualquer corrida das 4 semanas antes dele." Parece falar do que está sendo movido, e fala do outro.
- Esperado: dizer o dia, como nos avisos do Hoje.

### P-134: maior longão que ninguém correu

- Passos: 37 dias parado num plano de 21,1 km, "Mudar a data" para a semana que vem.
- Obtido: "Maior longão: 14 km, sem mudança". Os 14 km eram de uma semana que passou parada. Do que falta, o maior cai de 6 para 3 km.
- Esperado: contar o que falta e o que foi feito, como a P-99 fez com as semanas.
- Caminho: `medidaDoPlano` recebe o começo só no plano novo; na data nova, conta o plano todo.

### P-135: começando do zero, dois longões na mesma segunda

- Passos: Não praticante, maratona feita, plano novo com as sugestões. Na segunda 05/07/2027, mudar só a idade.
- Obtido: quem não muda corre 6 km, e quem muda, 4. Iniciante, Intermediário e Avançado recebem o mesmo, como pede a CA-42, que não fala deste nível.
- Causa: este nível não informa a corrida mais longa, e o plano parte da maior marcada em 28 dias. Nessa segunda só restam as leves, de 3,5 km.
- Leitura adotada: a literal, que é a mais leve das duas. Antes da P-130 a diferença era de 26 para 4 km.
- Alternativa: depois da recuperação, este nível parte do teto dele, como os outros.

### P-140: treino forte na semana da volta

- Passos: Avançado, 5 corridas, maratona depois de maratona, sugestões aceitas.
- Obtido: três semanas de 5 × 5 km e, na quarta, 62 km: terça progressivo de 11 (2 km fortes), sexta limiar de 11 (3 × 2 km) e domingo longão de 18. O Intermediário vai de 20 para 36 km, com um progressivo de 8.
- **O código faz o que a regra diz**, e o volume está no Plano C. O que a regra não prevê: a RN-25 deixa as 2 primeiras semanas do plano sem treino forte, mas depois de um objetivo elas já passaram na recuperação. Quem monta o primeiro plano ganha duas semanas de adaptação a esse volume, e quem volta da maratona, nenhuma.
- Por que baixa: a pessoa correu de 44 a 76 km por semana até cinco semanas antes, o longão respeita o teto do nível, e "Deixar a semana mais leve" resolve em dois toques.
- Sugestão: contar as 2 semanas da RN-25 a partir da volta dos longões depois de um objetivo acima de 10 km.
- **Tech Lead: o alcance é maior do que a maratona.** Medi no motor, com 5 corridas e as sugestões aceitas: depois da meia, 25, 25 e, na terceira semana, 62 km, com os mesmos dois treinos fortes. Com 4 corridas, vai de 20 para 51, com um. O primeiro caso possível com data sugerida é 08/02/2027 (Avançado que parte de 18 km); com data escolhida à mão, ainda em janeiro.
- Continua baixa: depois da meia, é o volume que a pessoa já fazia no pico (62 km); depois da maratona, cerca de 80% dele (76). O longão respeita o teto, e "Deixar a semana mais leve" tira os dois treinos fortes. Mas entra primeiro na próxima entrega.

### P-141: longão que não é mais aquele

- Passos: na segunda, "Deixar a semana mais leve", com longão de 8 km no domingo. Abrir o Plano.
- Obtido: em "Esta semana", "Longão 5,5 km". Mais abaixo, na lista das semanas, "16 km, longão de 8 km". Também ao passar o longão de domingo para segunda: a semana que o perdeu segue com "longão de 8 km".
- Esperado: o longão que está na semana, ou nenhum. O volume (16 km) e os dias estão certos.
- Vem da rodada 1. Só na semana de hoje e na próxima, que são as que têm dias.
- Caminho: `previstoDaSemana` (`textos/semanas.ts`) lê `semana.longaoKm`, que é da estrutura, e o volume vem dos treinos.

### P-142: desfeita, e não parece

- Passos: qualquer mudança, "Desfazer", abrir o Plano.
- Obtido: em "Mudanças no plano", "A semana 2 ficou mais leve. / Você mudou, hoje às 9:00". Ao tocar, a lista diz "Desfeita hoje às 9:00".
- Esperado: "Desfeita" também nessa linha. 2-ux.md, Plano, pede só "a última frase e quando", e por isso é de UX.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
