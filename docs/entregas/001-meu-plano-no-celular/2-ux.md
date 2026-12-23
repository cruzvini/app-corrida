# 2. UX: Meu plano no celular

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)

## Rodada 3

Só textos, já trocados nas seções. Nenhuma tela, fluxo ou ADR muda, e não houve pesquisa nova.

| Pendência | O que mudou | Onde |
|---|---|---|
| P-130 | O S4 dizia de onde o plano parte ("a partir de 12 km"), mas não por que tão abaixo do que a pessoa acabou de fazer. Ganha uma frase. A nota do S2 e do resumo diz o mesmo motivo: "correr 30 km uma vez" não serve a quem fez um plano inteiro | S2, S4, Mudar o plano (nota da corrida) |
| P-133 | O aviso diz o dia do longão | Mudar treino, risco |
| P-122 | "Semana para voltar aos poucos" confirmado para a volta e para a recuperação. É o título do aviso de volta, e a fase de base já descreve a recuperação como "voltar a correr mais aos poucos". Uma recusa só basta | Mudar treino |
| P-120 | O foco no campo fica. O motivo da pergunta passa para a ajuda do campo, que continua à vista com o teclado aberto. O apoio não muda | Hoje, "Corri e não marquei" |

A P-131 não muda nada aqui: a regra é a de UX-08.

**O QA confere** (Plano C, sugestões aceitas):

- Intermediário, maratona depois de maratona, S4: "Sugerida: 21 semanas cheias, 3 delas de recuperação, para subir aos poucos a partir de 12 km, com 4 corridas por semana, no nível Intermediário. Voltar direto aos 30 km de antes, logo depois das semanas leves, aumenta o risco de lesão." No resumo: "…O primeiro longão é de 12 km, porque vem depois da recuperação."
- Sem a frase nova: Avançado, meia depois de meia (volta nos mesmos 17 km), e qualquer nível, 10 km depois de 5.

## Rodada 2

Textos e estados das regras novas de Produto e as minhas baixas. As mudanças estão no próprio texto; aqui fica a lista. Sem pesquisa nova e sem ADR: são precisões dos ADRs 0238 a 0241.

| Pendência | O que mudou | Onde |
|---|---|---|
| P-90 | S1, Perfil e "Apagar tudo?" dizem que o app não envia os dados e que a cópia de segurança do celular pode incluí-los | S1, Perfil, Erros e sistema |
| P-70 | As semanas leves depois do objetivo são "de recuperação", e o S4 diz quantas são e por quê. S2 e resumo dizem o primeiro longão quando ele é menor que a corrida informada | Rótulo da semana, S2, S4, Resumo, Plano |
| P-71 | Aviso para dois longões menores na mesma semana | Hoje, Avisos |
| P-72 | "A semana atual não muda" sai do app. A primeira linha diz quantos dias mudam, e eles aparecem | Mudar a data, Mudar o plano |
| P-73 | "Semanas anteriores" junta todos os planos, separadas por plano, da mais nova à mais antiga | Plano |
| P-74 | Quando o aviso some, e o que fica | Hoje, Avisos |
| P-75 | A folha da data diz por que a semana continua leve. O plano novo depois de uma pausa diz de onde parte | Mudar a data, Mudar o plano |
| P-84 | "Corri e não marquei" tem dois caminhos | Hoje |
| P-80, P-81 | "Veio de" sempre com o dia da semana ou a data; "você corre menos tempo em cada treino" no lugar de "volta uma etapa"; o objetivo contado à parte | Nomes e formatos, Mudar treino, Plano |
| P-21, P-43, P-45, P-60 a P-63 | Leitura do Desenvolvedor confirmada e escrita aqui | cada tela |
| P-44 | Confirmada, menos "As corridas até domingo voltam uma etapa", que mudou com a P-81 | Recusas |

**Atrito que vi nas capturas do app rodando**, com a mudança mínima:

1. **"O que muda" assusta sem motivo (P-99).** Ao recomeçar, "10 semanas" vira "2 semanas" com a mesma data: o antes é o plano inteiro, e o depois, só o que falta. Passa a contar o que falta dos dois lados.
2. **O aviso de volta diz o que não houve (P-100).** "Os treinos fortes viraram leves" aparece em semana de recuperação, que não tem treino forte, e, pelo código, também na corrida e caminhada.
3. **"Mudar a data" no aviso de 28 dias não leva a nada (P-100):** a data muda, e os treinos seguem em 3 km. O botão sai, e ficam as duas ações que resolvem.
4. **"Continua no histórico":** nada no app tem esse nome. O texto passa a dizer onde está.
5. **Semana anterior que não abre não diz por quê.** Ganha uma nota.

Regras: [`1-produto.md`](1-produto.md) (RN, RK e CA). Decisões desta etapa: ADRs [0238](../../decisions/0238-tres-abas-ate-o-piu-e-a-caixa-de-entrada.md) a [0241](../../decisions/0241-plano-em-uma-tela-com-a-semana-primeiro.md). Lacunas nas regras e a leitura que adotei: [`pendencias.md`](pendencias.md), P-01 a P-05.

**Como ler:** texto entre aspas é o texto exato da interface. `{chaves}` são valores. Cor, fonte, espaço e ícone são do Design.

## Pesquisa e o que ela mudou

| Achado | Fonte | O que mudou aqui |
|---|---|---|
| Remarcar treino perdido é pedido antigo no fórum da Garmin: a busca trouxe sete tópicos sobre isso. No que li, há também quem pausou por lesão e voltou com o plano adiantado | [Garmin Forums](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-web/361356/why-won-t-garmin-let-us-reschedule-a-missed-workout) | "Fazer em outro dia" existe também no pendente. A volta depois de parar aparece no topo do Hoje |
| No Runna, só se move um treino por vez, para um dia sem corrida. Trocar dois de lugar custa três movimentos | [Ajuda do Runna, calendário](https://support.runna.com/en/articles/18483746-runna-labs-how-to-use-your-training-calendar) | A troca é um passo só, e a lista de dias já diz o que acontece em cada um |
| O realinhamento do Runna só aparece depois de mais de três treinos perdidos ou de uma semana, e a escolha não tem volta | [Ajuda do Runna, realinhamento](https://support.runna.com/en/articles/18514748-runna-labs-how-to-use-the-plan-realignment-feature) | Pergunta já no dia seguinte, e "Desfazer" ao lado de toda mudança confirmada |
| Para registrar sem relógio, a ajuda do Runna manda criar uma atividade com distância e tempo e depois ligar ao treino | [Ajuda do Runna, registro manual](https://support.runna.com/en/articles/18483769-runna-labs-how-to-log-link-or-manually-add-an-activity) | "Marcar como feito" com um toque, no Hoje, sem digitar nada |
| Entre as notas de 1 a 3 do Runna, repetem-se volume que sobe rápido demais e pouca opção de ajuste | [Trustpilot](https://ie.trustpilot.com/review/runna.com) | O app diz de onde saiu o prazo, por que o longão mudou e o que dá para mudar |
| Quem começa pergunta se pode pular treino perdido. A resposta comum é que a semana do plano não precisa coincidir com a do calendário e que repetir é normal | [Couch to 5K, HealthUnlocked](https://healthunlocked.com/couchto5k/posts/141393225/missed-a-run-should-i-skip-over-it) | Semana repetida é dita como parte do caminho, sem tom de falha |
| Pedir no começo só o que faz falta para começar, com o motivo, e evitar tutorial | [NN/g, onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/) | Sem boas-vindas nem tour. Cada campo diz para que serve |
| Confirmação em ação de rotina vira toque automático. Botão deve dizer a ação | [NN/g, confirmação](https://www.nngroup.com/articles/confirmation-dialog/) | Só três diálogos no app (desfazer, apagar e descartar). O antes e o depois confirma o resto |
| Menos abas são mais fáceis de navegar, e aba não some nem é desativada conforme o conteúdo | [Apple HIG, tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) | Três abas que sempre têm conteúdo. As outras entram com a função e ficam |

**Limites:** as buscas não trouxeram tópicos do Reddit, e a voz do usuário aqui vem do Trustpilot, da Garmin e do HealthUnlocked. Não usei os apps concorrentes; li a ajuda deles. Nada disto substitui o uso do app nos treinos de verdade.

## O que muda no design existente

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| 5 abas | 3: Plano, Hoje, Perfil | Duas só teriam explicação | 0238 |
| Setup em 7 passos, a partir do nível | 5 telas, a partir do objetivo | Data dependia de resposta posterior; total mudava no meio | 0239 |
| "Montando seu plano" | sem tela | Geração local é imediata | 0239 |
| Ações só no detalhe | Marcar e mudar no card do Hoje | Marcar é a rotina sem o Strava | 0240 |
| "Dia de descanso" e mais nada | com o próximo treino | A segunda pergunta de quem abre o app | 0240 |
| "Int", "Inf", "Sup" na faixa | distância ou duração | Abreviações quase iguais | 0240 |
| Pendente sem marca | com marca própria | Sem o Strava, pendente é comum | 0240 |
| "Semana 3 de 10 da base" | "Semana 3 de 10, fase de base" | Lia-se como base de 10 semanas | texto |
| Plano e detalhe do plano | uma tela, semana atual primeiro | Objetivo e fases repetidos | 0241 |
| "~50 min" | "cerca de 50 min" | O leitor de tela lê o til | texto |
| "Longo" | "Longão" | Um nome só no app, o de Produto | texto |

**Fica como está:** tom de voz (0033), detalhe em tela própria (0036), corrida em primeiro e a outra atividade resumida (0067), folha para dia com dois treinos na faixa (0069), antes riscado e depois com seta (0088, 0145), frases sem ponto médio (0166), intensidade em palavras (0216), diálogo próprio (0163), sugestão com o motivo (0209) e risco que não bloqueia (0210).

## Telas e navegação

| Tela | Como chega | Volta para |
|---|---|---|
| Setup (S1 a S5 e resumo) | sem plano ativo | passo anterior |
| Hoje, Plano, Perfil | barra de abas; abre no Hoje | – |
| Detalhe do treino | Hoje, faixa, Plano | tela de origem |
| Mudanças no plano | Plano; "Ver antes e depois" no Hoje | tela de origem |
| Mudar o plano | Plano, Perfil, Hoje | tela de origem |
| Folhas (Mudar treino, treinos do dia, data) | por cima da tela | fecham com "Fechar", arrastar ou tocar fora, sem mudar nada |

- Tela por cima cobre a barra de abas. O voltar leva o nome da origem ("Hoje", "Plano", "Perfil").
- Voltar do Android: fecha a folha, depois a tela, depois vai ao Hoje, depois sai.
- **Quando o Piu e as Notificações existirem:** Piu entre Plano e Hoje, Notificações entre Hoje e Perfil. Nenhuma aba atual muda de lado.

## Nomes e formatos

| Item | Formato |
|---|---|
| Distância | "5 km", "5,5 km", "21,1 km"; repetição abaixo de 1 km em metros, "800 m" |
| Pace | "6:45 a 7:35/km" ou "5:41/km" |
| Tempo de prova | "56:50", "1:45:30" |
| Duração estimada | "cerca de 50 min", "cerca de 1 h 20 min", arredondada para 5 min |
| Duração da corrida e caminhada | "34 min", inteira (34,5 vira 35) |
| Data | "terça, 22 dez"; em espaço curto, "ter, 22 dez"; com o ano só se não for o atual |
| Dia em frase `{dia}` | "hoje", "ontem", "amanhã"; até 6 dias de distância, só "quarta"; além disso, "quarta, 6 jan". Com preposição: "na sexta", "no domingo", "hoje", "amanhã" |
| De onde o treino veio | "Veio de {quarta}": sempre o dia da semana ou, a mais de 6 dias, a data. Nunca "hoje", "ontem" ou "amanhã" |
| Intervalo | "18 a 24 jan", "28 dez a 3 jan" |
| Treino `{Treino}` | tipo e medida: "Leve 5 km", "Corrida e caminhada 34 min", "Superiores". No meio da frase, em minúscula |

Singular e plural sempre certos ("1 corrida", "2 corridas"). Sem "~", sem "·" e sem emoji.

| Tipo | Nome | "Como fazer", no detalhe |
|---|---|---|
| Leve | "Leve" | "Corra num ritmo em que dá para conversar. Se faltar ar, desacelere." |
| Longão | "Longão" | "É o treino mais importante da semana. Vá devagar: aqui vale a distância, não a velocidade." |
| Longão com final moderado | "Longão" | "Vá devagar até o último trecho e só então aperte um pouco." |
| Progressivo | "Progressivo" | "Comece leve e acelere aos poucos. O último trecho é o mais forte." |
| Limiar | "Limiar" | "Ritmo firme, que você seguraria por cerca de uma hora. Dá para falar frases curtas." |
| Intervalado | "Intervalado" | "Corra forte nas repetições e trote devagar entre elas. A última deve sair no ritmo da primeira." |
| Ritmo do objetivo | "Ritmo do objetivo" | "É um ensaio do ritmo do dia. Termine com a sensação de que dava para fazer mais." |
| Corrida e caminhada | "Corrida e caminhada" | "Corra devagar, num ritmo em que dá para conversar. Use a caminhada para recuperar o fôlego." |
| Objetivo | "Objetivo" | "Comece mais devagar do que dá vontade e cresça no final." |
| Outra atividade | "Superiores", "Inferiores", "Natação", "Ciclismo", "Funcional", "Esporte com bola", "Ioga ou pilates" | "O plano só reserva o dia e cuida para não pesar antes de um treino puxado. O treino em si é com você." |

| Nível (RN-03) | Nome na interface | Descrição |
|---|---|---|
| Não praticante | "Começando do zero" | "Não corre, ou ainda não passa de 5 minutos sem parar." |
| Iniciante | "Iniciante" | "Até 2 corridas por semana. 5 km sem parar ainda é difícil." |
| Intermediário | "Intermediário" | "2 ou 3 corridas por semana. Já corre 5 km sem parar." |
| Avançado | "Avançado" | "3 ou mais corridas por semana há meses. Faz 10 km com conforto e já treinou ritmo." |

"Não praticante" é nome de cadastro; no código, a regra continua com o dela.

**Rótulo da semana:**

| Caso | Texto |
|---|---|
| Com data | "Semana {3} de {10}, fase de base" / "fase de construção" / "fase específica" / "polimento" |
| Descarga, ou recuperação depois do objetivo (RN-41) | "Semana {5} de {10}, de recuperação" |
| Semana do objetivo | "Semana {10} de {10}, a do objetivo" |
| Sem objetivo | "Semana {3}"; na descarga e na recuperação, "Semana {4}, de recuperação" |

As duas têm o mesmo nome porque pedem o mesmo da pessoa: correr leve. O motivo da segunda está no S4.

**Blocos** (nome à esquerda; pace ou intensidade à direita, RN-27):

| Tipo | Linhas |
|---|---|
| Leve, longão, bloco único | "Ritmo" e a faixa. Não repete a distância, que já está em destaque |
| Longão com final moderado | "Leve {9} km" / "Moderado {3} km" |
| Progressivo | "Leve {4} km" / "Moderado {2,5} km" / "Forte {1,5} km" |
| Limiar, intervalado, ritmo do objetivo | "Aquecimento {2,5} km" / "{3} × {1 km}" / "Trote de {250 m} entre as repetições" / "Desaquecimento 1 km" |
| Corrida e caminhada | "Caminhada 5 min" / "Corra {1 min}, caminhe {2 min}, {8} vezes" / "Caminhada 5 min". Etapas 8 e 9: "Corrida {25} min" no meio |
| Objetivo | "Ritmo da meta" e o pace; sem meta, "Ritmo" e a intensidade |

**Intensidade sem pace, à direita:** inteira no bloco único ("Leve, dá para conversar"); só o que se sente quando o bloco já diz o nome ("Leve 4 km", "Dá para conversar"); só o nome nos outros ("6 × 400 m", "Forte"). O leitor de tela diz sempre a frase inteira.

## Setup

**Regras de todos os passos**

- Topo: voltar, "{2} de {5}" e barra. O total é 5, ou 6 em "Melhorar o tempo", e só depende do passo 1. O passo 1 não tem voltar; num plano novo depois do concluído, tem "Fechar", e o total é 3, ou 4 em "Melhorar o tempo", porque S2 e S3 já estão respondidos e aparecem no resumo.
- "Continuar" sempre ativo, acima do teclado. Se falta algo, rola até o primeiro campo com problema, mostra o erro embaixo dele e põe o foco ali. O erro some quando o valor fica válido.
- Cada resposta é salva ao mudar (RN-01).
- Risco (RN-32) aparece no passo em que nasce, logo abaixo do campo, e não impede de continuar.
- **Editar pelo resumo:** abre o mesmo passo com "Salvar" no lugar de "Continuar", sem contagem, e volta ao resumo. Se a mudança pede um dado que ainda não existe, os passos que faltam vêm em seguida, antes do resumo. "Voltar" devolve as respostas de antes, sem perguntar. Fechar o app no meio reabre no mesmo passo, com o que já foi mudado.
- **Folha do seletor de data, no iPhone:** título "Início do plano" ou "Data do objetivo", o calendário e os botões "Usar esta data" e "Cancelar". A data só muda com o primeiro. No Android, é o diálogo do sistema.

### S1. Objetivo

| Elemento | Texto e comportamento |
|---|---|
| Marca | "Live Run" |
| Título | "Qual é o seu objetivo?" |
| Apoio | "Poucas perguntas e você já vê o seu primeiro treino. O app não envia os seus dados: eles ficam neste celular e podem entrar na cópia de segurança dele." |
| Opção 1 | "Completar uma distância" / "Os primeiros 5 km, uma meia maratona." |
| Opção 2 | "Melhorar o tempo numa distância" / "Com data marcada, para uma prova ou um teste." |
| Opção 3 | "Sem objetivo definido" / "Só correr com regularidade." |
| Distância | abre dentro da opção 1 ou 2: atalhos "5 km", "10 km", "21,1 km", "42,2 km" e "Outra", que abre o campo "Distância" com "km" fixo e teclado decimal |
| Erros | "Escolha um objetivo." / "Escolha a distância." / "Use uma distância de 1 a 100 km." |

Trocar entre as opções 1 e 2 mantém a distância. Num plano novo ou em "Mudar o plano", o apoio não aparece.

### S2. Como você corre hoje

| Elemento | Texto e comportamento |
|---|---|
| Título | "Como você corre hoje?" |
| Apoio | "Na dúvida entre dois, fique com o mais leve." |
| Opções | os quatro níveis, nada marcado |
| Corrida mais longa | abre dentro do nível escolhido, menos em "Começando do zero". Rótulo "Sua corrida mais longa nas últimas 4 semanas", "km" fixo, teclado decimal. Ajuda: "Sem parar para caminhar. É a base do plano. Se não correu, coloque 0." |
| Nota, se o número passa do teto da RN-15 | embaixo do campo, no lugar da ajuda: "O primeiro longão é de {18} km. Correr {30} km uma vez não é o mesmo que correr {30} km toda semana." Na recuperação de um objetivo acima de 10 km: "O primeiro longão é de {12} km, porque vem depois da recuperação." |
| Idade | sempre visível, depois das opções. Rótulo "Sua idade", "anos" fixo. Ajuda: "Antes dos 18 e a partir dos 60, o plano descansa mais vezes." |
| Erros | "Escolha um nível." / "Informe a distância, mesmo que seja 0." / "Use um número de 0 a 100 km." / "Informe a sua idade." / "Use uma idade de 10 a 100 anos." |
| Risco | RK-2 |

### S3. Semana

| Elemento | Texto e comportamento |
|---|---|
| Título | "Quantas corridas por semana?" |
| Corridas | sete botões, "1" a "7"; começa em 3 |
| Apoio | "O plano escolhe os dias. Depois, dá para mudar qualquer treino de dia." |
| Seção | "Outras atividades, se você faz" / "Elas entram na semana para as pernas não chegarem cansadas nos treinos puxados." |
| Botões | "Musculação", "Natação", "Ciclismo", "Funcional", "Esporte com bola", "Ioga ou pilates". Tocar põe a atividade na lista com 1 vez |
| Lista | nome e contador de − e +. Chegar a 0 tira da lista e devolve o botão |
| Musculação | dois contadores, "Superiores" (começa em 1) e "Inferiores" (começa em 0). Ajuda: "Treino que inclui pernas conta em inferiores." O total não aparece |
| Nota, de 7 atividades em diante | "São {8} atividades por semana, então algum dia pode ter duas. O plano escolhe qual." |
| Limite | "+" para em 7 por atividade e em 14 no total. Erro, se as corridas passarem do total: "O limite é de 14 atividades por semana. Tire {1} para continuar." |
| Risco | RK-3, RK-4 e RK-6 |

### S4. Datas

| Elemento | Texto e comportamento |
|---|---|
| Título | "Quando você quer começar?" |
| Início | seis botões: "Hoje", "Amanhã" e os 4 dias seguintes ("Quinta"), cada um com a data curta embaixo; e "Outra data", que abre o seletor do sistema, até 60 dias. Começa em "Hoje". Data fora dos seis vira um sétimo botão, já marcado: "{Segunda, 11 jan}" |
| Nota, se não for segunda | "Sua primeira semana é curta: vai de {quarta} a domingo, só com treinos leves." Se for domingo: "Sua primeira semana tem só o domingo, com um treino leve." |
| Nota, se há semanas de recuperação (RN-41), nos três objetivos | "As {3} primeiras semanas são só de treinos leves, para você se recuperar dos {42,2 km}." Só uma: "A primeira semana é só de treinos leves, para…". Corrida e caminhada: "As {2} primeiras semanas ficam na etapa em que você está, para…". Se ela vai até o objetivo novo: "Até lá, os treinos são só leves, para…" |
| As duas notas juntas | "Sua primeira semana é curta: vai de {quarta} a domingo." e, em seguida, a da recuperação |
| Seção, só em Completar | "Até quando?" |
| Data sugerida, já marcada | "{Domingo, 28 mar 2027}" / "Sugerida: {13} semanas cheias para subir aos poucos a partir de {5} km, com {3} corridas por semana, no nível {Iniciante}." Começando do zero: "Sugerida: {13} semanas cheias para ir da caminhada até {5} km, com {3} corridas por semana." Com recuperação: "Sugerida: {7} semanas cheias, {3} delas de recuperação, para subir…" Se ela vem de um objetivo acima de 10 km e o plano parte de menos que a corrida mais longa (a mesma folga da nota do S2), soma no fim: "Voltar direto aos {30} km de antes, logo depois das semanas leves, aumenta o risco de lesão." |
| Outra data | "Escolher outra data", abre o seletor no mês da sugerida, com o mínimo e o máximo da RN-08. Depois de trocar, aparece também "Voltar à sugestão" |
| Seção, em Melhorar o tempo | "Data do objetivo", campo "Escolher data". Ajuda: "O dia da prova ou do teste." |
| Erros | "Escolha a data do objetivo." / "A data do objetivo ficou antes do início. Escolha outra." / "A data do objetivo fica a mais de 52 semanas do início. Escolha outra." |
| Risco | RK-1 |

Mudar o início recalcula a data sugerida, se ela estiver em uso. "Sem objetivo definido" só tem o início.

### S5. Tempo e meta, só em "Melhorar o tempo"

| Elemento | Texto e comportamento |
|---|---|
| Título | "Qual é o seu tempo hoje?" |
| Apoio | "Com um tempo dos últimos 3 meses, cada treino vem com o pace. Sem ele, o treino diz o esforço em palavras." |
| Distância | atalhos "5 km", "10 km", "21,1 km" e "Outra" (1,5 a 42,2) |
| Tempo | um campo com teclado numérico que preenche da direita para a esquerda: 2800 vira 28:00, 14530 vira 1:45:30 |
| Meta | aparece quando o tempo é válido. Rótulo "Sua meta para {10 km}", já com a sugestão. Nota: "Sugestão: hoje você faria em cerca de {58:23}." Se a pessoa mudar, o link "Voltar à sugestão" |
| Nota da RN-10 | "O seu objetivo é bem mais longo que esse tempo, então a previsão é menos precisa." |
| Sem tempo | botão secundário "Não tenho um tempo recente", que segue sem meta |
| Erros | "Escolha a distância do seu tempo." / "Use uma distância de 1,5 a 42,2 km." / "Informe o tempo ou siga sem ele." / "Confira o tempo: daria um pace de {0:06}/km." / "Confira a meta: daria um pace de {1:10}/km." |
| Risco | RK-5 |

Distância e tempo só ficam salvos juntos.

### Resumo

| Elemento | Texto e comportamento |
|---|---|
| Título | "Confira o seu plano" |
| Pontos de atenção, se houver risco | uma linha por risco: o título do aviso e "Ver opções", que abre o passo dele |
| Linhas, cada uma com "Editar" | "Objetivo": "Completar 10 km", "10 km em 56:50", "10 km em menos tempo" (sem meta) ou "Correr com regularidade" |
| | "Sua corrida hoje": "Iniciante, corrida mais longa de 5 km, 34 anos". Com 0: "Iniciante, sem corrida nas últimas 4 semanas, 34 anos". Num plano novo, as notas de "Mudar o plano" |
| | "Semana": "3 corridas, superiores 2 vezes, inferiores 1 vez e natação 1 vez" |
| | "Datas": "De hoje, 22 dez, a domingo, 28 mar 2027. São 14 semanas, contando a primeira, que é curta." Início na segunda: "São {13} semanas." Sem objetivo: "A partir de hoje, 22 dez, sem data final" |
| | "Tempo de hoje", só em Melhorar o tempo: "5 km em 28:00" ou "Sem tempo recente, treinos por esforço" |
| Aviso | "Este plano não substitui orientação médica ou profissional." |
| Botão | "Montar meu plano". Se passar de 0,4 s, vira "Montando seu plano" e não aceita outro toque |
| Falha (RN-13) | acima do botão: "Não consegui montar o plano" / "As suas respostas estão salvas. Tente de novo ou mude alguma delas." O botão vira "Tentar de novo" |

Fora da sugestão de data, o total de semanas sempre conta a de entrada, para bater com "Semana 1 de 14".

### Avisos de risco

Formato: título, frase e botões das alternativas. Tocar aplica, e o aviso some se o risco acabou. Abaixo, uma vez por passo: "Dá para continuar assim. Fica anotado no Plano."

| Risco | Título | Frase | Botões |
|---|---|---|---|
| RK-1 | "Prazo curto para {21,1 km}" | "Em {8} semanas não dá para chegar lá subindo aos poucos, e subir rápido aumenta o risco de lesão." | "{21,1 km} até {6 jun}", "{12 km} até {14 mar}" |
| RK-2 | "Distância grande para agora" | Até 42,2 km: "Acima de 25 km, o corpo pede mais tempo de corrida do que o seu nível indica." Acima: "Passar da maratona pede um preparo que este plano não cobre." | "Mudar para {21,1 km}" |
| RK-3 | "Poucas corridas para {15 km}" | "Com {2} por semana, quase tudo fica no longão, e ele pesa mais." | "Correr {3} vezes" |
| RK-4, corridas | "Pouca recuperação" | "{6} corridas por semana é muito para quem está começando. O corpo se adapta no descanso." | "Correr 5 vezes" |
| RK-4, sem dia livre | "Nenhum dia livre na semana" | "O corpo se recupera no descanso. Um dia livre já ajuda." | "Tirar 1 de {natação}" ou "Correr {6} vezes" (P-05) |
| RK-5 | "Meta puxada" | "Sair de {58:23} para {50:00} em {10} semanas é mais do que o plano consegue preparar com segurança." | "Usar {56:50}" |
| RK-6 | "Pernas cansadas no longão" | "Com essa combinação, {inferiores} cai na véspera do longão." | "Tirar 1 de {inferiores}" |

## Hoje

**Ordem na tela**

1. Data ("Terça, 22 dez") e rótulo da semana.
2. Aviso de volta depois de parar **ou** confirmação da mudança que a pessoa acabou de fazer.
3. **Treino de hoje.**
4. Outra atividade do dia, resumida.
5. O plano mudou.
6. Pendentes.
7. Faixa de 7 dias.
8. Plano pronto.

Data, treino e "Marcar como feito" cabem sem rolar em 375 × 667 com quatro blocos e fonte padrão. Os itens 2, 5, 6 e 8 só existem quando há o que dizer, e nunca são janela.

### Card do treino, por estado

| Estado | Conteúdo | Ações |
|---|---|---|
| Corrida prevista | tipo; distância em destaque e duração estimada ao lado (corrida e caminhada: o contrário); blocos | "Marcar como feito" (principal), "Mudar treino" |
| Feito | tipo e medida, "Feito". "Na semana: {2} de {4} corridas, {12} de {23} km." Última da semana: "Semana completa: {4} corridas e {23} km." Corrida e caminhada: sem km. "Próximo treino: {sexta}, {leve 5 km}", se houver. No objetivo, só: "Você chegou aos {10 km}." | "Desmarcar" |
| Não feito | tipo e medida, "Não feito". "Tudo bem. O próximo é {sexta}, {leve 5 km}." | "Voltar para o plano" (P-04) |
| Só outra atividade | nome dela no lugar da corrida, sem medida nem blocos | as mesmas da corrida |
| Descanso | "Dia de descanso" / "Próximo treino: {quinta}, {limiar 8 km}", que abre o detalhe | – |
| Dia do objetivo | "É hoje: {10 km}" / meta, se houver: "Meta de {56:50}, ritmo de {5:41}/km" / "Comece mais devagar do que dá vontade." | "Marcar como feito", "Mudar treino" |
| Antes do início | "Seu plano começa {segunda, 4 jan}" / "Primeiro treino: {leve 5 km}", que abre o detalhe. Rótulo no topo: "Falta 1 dia" ou "Faltam {3} dias" | "Mudar o plano" |
| Concluído | "Plano concluído" / "Foram {13} semanas até os {10 km}, com {38} de {46} treinos e {214} km." Se houve corrida e caminhada, sem os km, que seriam em parte estimados. Sem faixa e sem rótulo da semana. O pendente do objetivo vem acima, se houver | "Montar um plano novo", "Ver o plano que terminou" |

- Tocar no conteúdo do card abre o detalhe. Os botões ficam fora dessa área.
- "Marcar como feito" vale na hora, sem confirmação. O card muda no lugar e o leitor de tela anuncia "Feito".
- Outra atividade junto com corrida: uma linha, "Superiores", com "Marcar" ou "Feito" à direita. Tocar no nome abre o detalhe. Rótulo do leitor de tela: "Marcar {superiores} como feito".
- "Montar um plano novo" abre S1 com as respostas preenchidas, passa por S4 (e S5) e vai ao resumo. A corrida mais longa vem como na RN-46.

### Avisos

| Aviso | Texto | Ações |
|---|---|---|
| Mudança feita | "Pronto. {Frase da mudança}" (tabela em "Frases das mudanças"). Plano novo com recuperação: soma a nota do S4, "As {3} primeiras semanas são…" | "Desfazer". Some ao sair da tela |
| Volta, 28 dias ou mais | "Faz {30} dias desde a sua última corrida" / "O plano antigo ficou puxado para voltar direto. Até você recomeçar, os treinos são leves, de 3 km." Corrida e caminhada: "são de corrida e caminhada." | "Recomeçar do meu ponto de hoje" (abre Mudar o plano, com corrida mais longa em 0); "Corri e não marquei" (abaixo). Nunca "Mudar a data" |
| Volta, 7 a 13 dias, ou longão que já cabia | "Semana para voltar aos poucos" / "Faz {9} dias desde a sua última corrida. Esta semana fica sem treino forte." | "Ver antes e depois", "Entendi" |
| Volta, 14 a 27 dias | mesmo título / "Faz {16} dias desde a sua última corrida. Esta semana fica sem treino forte, e o longão, em {7} km." Corrida e caminhada: "Faz {16} dias desde a sua última corrida. Os treinos desta semana voltam para uma etapa anterior." | as mesmas |
| Longão menor (RN-39) | "O longão de {domingo} ficou menor" / "Passou de {13} para {8,5} km. A sua maior corrida das últimas 4 semanas foi de {8} km, e um salto grande aumenta o risco de lesão." | as mesmas |
| Dois longões menores na semana | "Os longões de {segunda} e {domingo} ficaram menores" / "O de {segunda} passou de {10} para {8,5} km, e o de {domingo}, de {13} para {8,5} km. A sua maior corrida…" Se só um baixou, vale a linha de cima | as mesmas |
| Etapa repetida | "Esta semana repete a anterior" / "Você fez {1} de {3} treinos. Repetir ajuda mais do que pular uma etapa." | as mesmas |
| Prazo ficou curto junto | soma ao aviso: "Com isso, o prazo até {14 mar} ficou curto." | mais "Mudar a data", menos na volta de 28 dias ou mais |
| Plano pronto | "Seu plano está pronto" / "{14} semanas, até {domingo, 28 mar 2027}." Sem objetivo: "As próximas 4 semanas já estão no Plano." Só no primeiro plano; nos outros, a confirmação diz o mesmo | "Ver o plano inteiro". Some ao abrir o Plano, ao marcar o primeiro treino ou no dia seguinte |

- Dois motivos juntos: um aviso só, com o título do primeiro e as duas frases.
- "Entendi" dispensa de vez. O registro continua em Mudanças no plano.
- **O aviso some inteiro** quando deixa de valer (RN-39): ao desfazer, com data nova, com plano novo, ou quando um treino que ele cita muda de dia, de distância ou sai. Nada entra no lugar, porque a confirmação da mudança já está no topo.
- O aviso de 28 dias ou mais é o único que fica depois de uma data nova, sem a frase do prazo: os treinos continuam em 3 km até recomeçar.
- Os avisos de volta contam os dias até hoje e somem na primeira corrida marcada.
- Havendo pendentes, os avisos de 7 dias ou mais terminam com "Correu e não marcou? Responda abaixo, e a conta é refeita."
- Treino que mudou mostra no card a nota "Era {longão 12 km}."

**"Corri e não marquei" (RN-40)**

| Últimos 28 dias | Leva para |
|---|---|
| Todas as semanas têm treinos | Plano, com "Semanas anteriores" aberta e no alto da tela. A mais recente vem primeiro |
| Alguma passou com o app fechado, sem treinos | direto ao passo "Como você corre hoje?", dentro de "Mudar o plano", com o nível marcado, a corrida mais longa vazia e o foco nela. Apoio, no lugar do normal: "O app ficou fechado, e essas semanas não têm treinos para marcar. Diga qual foi a sua corrida mais longa, e o plano se refaz com ela." Ajuda do campo, no lugar da normal: "Sem parar para caminhar. Essas semanas não têm treinos para marcar, e o plano se refaz com esta distância." |

- No segundo caminho, "Salvar" leva às respostas, e daí segue "Mudar o plano" até confirmar. "Voltar" sai para o Hoje, sem mudar nada.
- "Começando do zero" não tem o campo. O apoio vira: "O app ficou fechado, e essas semanas não têm treinos para marcar. Se você já corre mais de 5 minutos sem parar, escolha Iniciante e diga qual foi a sua corrida mais longa."

### Pendentes (RN-37)

- Título: "Você fez este treino?" ou "Você fez estes treinos?"
- Linha: "{Ontem}, {leve 5 km}" com "Fiz" e "Não fiz". Do mais recente ao mais antigo, até 3; depois, "Ver mais {2}". Tocar no nome abre o detalhe.
- **"Fiz"**: vira "Feito", com "Trocar". **"Não fiz"**: vira "Não feito", com "Trocar". A linha respondida fica até a pessoa sair da tela. "Trocar" passa para a outra resposta; se "Não fiz" ainda dá para encaixar, abre a folha (de "Feito" para "Não feito", só depois da P-82).
- **"Não fiz" em treino puxado que ainda cabe na semana (RN-43)**: abre a folha "Dá para encaixar", abaixo. Fechar sem escolher deixa pendente.
- O toque em "Não fiz" já é a confirmação da RN-42.2: nada além do próprio treino muda.

### Faixa de 7 dias

- 3 dias antes, hoje e 3 depois. Cada dia: dia da semana, número, medida ("8 km", "34 min") e marca de situação. Dia só com outra atividade: o ícone dela. Descanso: "–".
- Marcas diferentes na forma: feito, não feito, sem resposta, dia misto (feito e não feito). Previsto não tem marca, nem o dia com um treino feito e outro ainda previsto.
- Tocar abre o detalhe. Dois treinos: folha com o dia no título e uma linha por treino, com a situação. Descanso não é tocável.
- Antes do início, dias sem plano ficam vazios.

## Mudar treino (RN-42 a RN-45)

**Folha 1.** Título "Mudar treino"; embaixo, "{Leve 5 km}, {hoje}".

| Opção | Apoio | Quando não vale: a linha fica, sem toque, com o motivo |
|---|---|---|
| "Fazer hoje", só em treino futuro | "Vem de {sexta} para hoje." Se hoje tem corrida: "Troca com {leve 5 km} de hoje." | "Hoje já tem duas atividades." / "Semana para voltar aos poucos." |
| "Fazer em outro dia" | "Você escolhe o dia e vê o que muda." | – |
| "Não vou fazer" | "Não precisa compensar depois." | – |
| "Deixar a semana mais leve", só em corrida da semana atual | "As corridas até domingo ficam 30% menores." Corrida e caminhada: "Você corre menos tempo em cada treino até domingo." | "Esta semana já está mais leve." / "Não falta nenhuma corrida até domingo." / "Não vale na semana do objetivo." / "As corridas que faltam já são curtas." |

No treino do objetivo, só: "Mudar a data do objetivo" / "O plano continua de onde está e se ajusta à data nova."

**Fazer em outro dia.** Lista de dias, com "Esta semana" e "Semana que vem" como títulos. Cada linha: o dia e o que acontece.

| Dia | Texto |
|---|---|
| Sem corrida | "Livre" ou "Tem {superiores}" |
| Com corrida | "Troca com {leve 5 km}" |
| Com leve, e o dia original já passou ou o destino é na outra semana | "Entra no lugar de {leve 5 km}" |
| Gera conflito | o texto acima e "Mexe em outros treinos" |
| Não pode | sem toque: "Já tem treino puxado", "Já tem duas atividades", "Já tem {superiores}" (mesmo tipo), "Já tem corrida feita", "Perto demais do objetivo", "Semana para voltar aos poucos" (de volta ou de recuperação, RN-44) ou, para corrida em outra semana, "Só no lugar de um leve" |

**Antes e depois** (mesma folha, com voltar para a lista):

1. Título: a frase da mudança, sem o ponto.
2. Uma frase por ajuste que o plano fez: "{Inferiores} vai para {segunda}, para não pesar antes do {longão}." / "{Limiar} de {quarta} vira leve, com a mesma distância, para não ter dois treinos puxados seguidos." Se o motivo é uma atividade de perna na véspera: "…para não ser puxado com as pernas cansadas."
3. Uma linha por dia afetado: dia, antes e depois. Se só o próprio treino muda, no lugar das linhas: "Nenhum outro treino muda."
4. Risco, se sobrar (RK-7): "Semana puxada" / "{Quarta} e {quinta} ficam com treinos puxados seguidos." ou, se o primeiro já passou (P-76), "Ontem já tinha treino puxado, e hoje fica com outro." ou "{Inferiores} fica na véspera do {longão}." ou "O longão de {domingo} fica {2} km maior que qualquer corrida das 4 semanas antes dele." O dia segue "Dia em frase"; com data, leva vírgula depois: "O longão de {domingo, 10 jan}, fica…". Botão, se houver dia melhor: "Fazer {na sexta}".
5. Botão principal com a ação ("Mudar para {sexta}") e "Cancelar".

**Não vou fazer.**

| Caso | Folha |
|---|---|
| Nada mais muda | "Tirar {leve 5 km} de {hoje}?" / "Tudo bem. Nenhum outro treino muda, e não precisa compensar." Botões "Tirar este treino" e "Cancelar" |
| Dá para encaixar | "Dá para encaixar {na sexta}" / "{Limiar 8 km} entra no lugar de {leve 5 km}. Nenhuma corrida cresce para compensar." As linhas de antes e depois. Botões "Passar para {sexta}" e "Seguir sem esse treino" |

**Semana mais leve.** "Deixar a semana mais leve?" / "De hoje a domingo, as corridas ficam 30% menores e sem treino forte. Os dias não mudam." Corrida e caminhada: "De hoje a domingo, você corre menos tempo em cada treino. Os dias não mudam." As linhas de antes e depois. Botões "Deixar mais leve" e "Cancelar".

Se o dia virar com a folha aberta, a confirmação refaz a conta e mostra de novo, com "O dia virou. Confira antes de confirmar."

### Frases das mudanças

Servem ao antes e depois, à confirmação no Hoje, ao detalhe e ao registro. No registro, o dia vai com a data ("quarta, 6 jan"), nunca "hoje" ou "ontem", que mudam de sentido depois.

| Mudança | Frase |
|---|---|
| Mover | "{Limiar 8 km} foi de {quarta} para {sexta}." |
| Trocar | "{Longão 9 km} e {leve 5 km} trocaram de dia." |
| Tirar | "{Leve 5 km} de {quarta} saiu do plano." |
| Encaixar | "{Limiar 8 km} passou de {quarta} para {sexta}, no lugar de {leve 5 km}." |
| Semana mais leve | "A semana {3} ficou mais leve." |
| Data do objetivo | "O objetivo passou para {17 jan}." |
| Plano novo | "Plano novo: {10 km} até {28 mar}." Sem objetivo: "Plano novo, sem data final." |
| Automática | o título do aviso do Hoje |

## Detalhe do treino

**Ordem:** voltar; tipo; "{Quarta, 6 jan}. {Rótulo da semana}"; situação; distância em destaque e duração estimada; blocos ("Blocos"); "Como fazer"; nota de mudança, se houver ("Veio de {quarta}." / "Era {limiar 8 km}."), com "Ver mudança". Rodapé fixo com as ações.

| Situação | Texto | Rodapé |
|---|---|---|
| Previsto, hoje | "Previsto" | "Marcar como feito", "Mudar treino" |
| Previsto, futuro | "Previsto" / "Dá para marcar como feito no dia. Para adiantar, toque em Mudar treino." | "Mudar treino" |
| Pendente | "Sem resposta" / "O dia passou e o plano não sabe se você fez." | "Fiz", "Não fiz", "Fazer em outro dia" (se ainda vale) |
| Feito | "Feito" | "Desmarcar" |
| Não feito, hoje ou futuro | "Não feito" / "Tudo bem. Não precisa compensar." | "Marcar como feito" (só hoje), "Voltar para o plano" (P-04) |
| Não feito, passado | "Não feito" / "Tudo bem. Não precisa compensar." | "Marcar como feito" |

- "Desmarcar" volta a previsto (hoje) ou pendente (passado), sem confirmação.
- Marcar como feito um treino cujo "não feito" gerou a última mudança (RN-47): "Feito. A mudança que ele tinha causado foi desfeita."
- Se marcar mexe na conta da semana (RN-39): vale o aviso do Hoje, mostrado também aqui.
- Depois de uma mudança, a folha fecha, e a confirmação com "Desfazer" aparece no topo.
- Outra atividade: sem medida e sem blocos.
- Treino de um plano anterior: embaixo do tipo, só a data, sem o rótulo da semana. Dá para marcar e desmarcar; sem "Mudar treino" e sem "Fazer em outro dia".

## Plano

**Ordem na tela**

1. **Objetivo.** "{10 km}" em destaque; "{Domingo, 14 mar 2027}. Faltam {82} dias."; "Meta de {56:50}", se houver. Sem objetivo: "Correr com regularidade" / "Sem data final". Riscos aceitos: "Você seguiu com: {prazo curto para 21,1 km}." Botão "Mudar o plano".
2. **"Esta semana"**, com "{12} de {23} km feitos" (corrida e caminhada: "{2} de {3} treinos feitos") e "{18 a 24 jan}. {Rótulo da semana}". Sete linhas, de segunda a domingo: dia, treino e situação ("Feito", "Não feito", "Sem resposta", "Hoje", "Veio de {quarta}"). Descanso: "Descanso". Dois treinos: duas linhas no mesmo dia, cada uma tocável. Dias antes do início não aparecem.
3. **"Semana que vem"**, recolhida: "{25 a 31 jan}. {4} corridas, {25} km." Corrida e caminhada: "{25 a 31 jan}. {3} treinos de {34} min." Abre no lugar, com os dias.
4. **"Plano inteiro"**: gráfico "Volume por semana", com "Previsto" e "Feito", "Semanas anteriores" e a lista de semanas por fase.
5. **"Mudanças no plano"**: a última frase e quando, ou "Nenhuma mudança até agora."

| Fase | Título | Apoio |
|---|---|---|
| Base | "Base, semanas {1 a 4}" | "Acostumar o corpo a correr mais." Se começa com recuperação: "Recuperar do último objetivo e voltar a correr mais aos poucos." |
| Construção | "Construção, semanas {5 a 7}" | "Crescer aos poucos na distância e no ritmo." |
| Específica | "Específica, semanas {8 e 9}" | "Treinar para o seu objetivo." |
| Polimento | "Polimento, semana {10}" | "Descansar para chegar bem." |

| Semana na lista | Texto |
|---|---|
| Passada | "Semana {2}, {11 a 17 jan}" / "{18} de {23} km feitos". Abre no lugar, com os dias. Todas recolhidas em "Semanas anteriores" (abaixo) |
| Passada sem detalhe | "0 de {23} km feitos", sem toque |
| Atual | "Semana {3}, {18 a 24 jan}, esta semana" |
| Futura | "Semana {6}, {8 a 14 fev}" / "{27,5} km, longão de {9,5} km"; na descarga, mais ", de recuperação"; na recuperação depois do objetivo, "{20} km, de recuperação". Corrida e caminhada: "{3} treinos de {38} min". Sem toque |
| Do objetivo | "{25} km, contando o objetivo". Corrida e caminhada: "{1} treino de {34} min e o objetivo de {1 km}"; sem outro treino, "Só o objetivo, de {1 km}". Vale também em "Semana que vem" |

**"Semanas anteriores" (RN-53)**, recolhida, entre o gráfico e as fases:

| Situação | O que aparece |
|---|---|
| Só este plano | "Semanas anteriores, {1 a 3}" (ou "Semana anterior, 1") / "{69} de {72} km feitos" |
| Com planos trocados ou concluídos | "Semanas anteriores, desde {4 jan}" / o total de todos. Ao abrir, um título por plano: "Este plano" e, nos outros, o objetivo dele, "{Completar 10 km}" / "{4 a 24 jan}. {69} de {72} km feitos". Cada semana abre como qualquer passada |
| Nenhuma semana passou em nenhum plano | a linha não aparece |

- **Da mais nova à mais antiga**, nos planos e nas semanas: é a recente que a pessoa procura para marcar, e com vários planos ela ficaria no fim.
- Semana em que o plano mudou: aparece uma vez em cada plano, só com os dias dele ("Semana 4, 11 a 13 jan" e "Semana 1, 14 a 17 jan"). Enquanto ela é a atual, os dias dos dois ficam juntos em "Esta semana".
- Plano sem semana para mostrar não tem título: o de agora, na primeira semana, e o que foi trocado no dia em que nasceu.
- Se há semana sem detalhe, no fim: "Semana que não abre passou com o app fechado e não tem treinos para marcar."

**Outras regras da lista**

- No fim: "Os treinos de cada dia aparecem uma semana antes." e "Feito soma a distância prevista dos treinos que você marcou."
- Sem objetivo: sem fases, e a lista mostra as próximas 4 semanas.
- Concluído: "Plano concluído" no lugar da contagem de dias, sem "Esta semana" e "Semana que vem", lista aberta, e o botão vira "Montar um plano novo". "Semanas anteriores" só aparece se houve outro plano antes, sem as semanas deste, que já estão abertas.
- O gráfico cabe na largura até 52 semanas e não é tocável: a lista diz os mesmos números.

**Botão "Mudar o plano"** abre uma folha:

| Opção | Apoio |
|---|---|
| "Mudar a data do objetivo", se houver data | "O plano continua de onde está e se ajusta à data nova." |
| "Deixar a semana mais leve" | o mesmo da folha do treino, com os mesmos motivos quando não vale |
| "Mudar outras respostas" | "Objetivo, nível, corridas por semana e atividades." |

No fim da folha: "Para mudar um treino só, toque nele e em Mudar treino."

**Mudar a data.** Seletor do sistema e, na mesma folha, o que muda, que se atualiza a cada data, nesta ordem:

1. "Esta semana e a próxima: sem mudança" ou "Esta semana e a próxima: {5} dias mudam" (um só: "1 dia muda").
2. "Plano: {10} para {12} semanas" e "Maior longão: {12} para {13} km". Igual: "Plano: {12} semanas, sem mudança".
3. Com 7 dias ou mais sem correr: "Faz {16} dias desde a sua última corrida, então esta semana continua sem treino forte." Com 28 ou mais: "Faz {37} dias desde a sua última corrida. Até você recomeçar, os treinos são leves, de 3 km." Corrida e caminhada, de 14 a 27: "…então esta semana continua numa etapa anterior."; com 28 ou mais, "…são de corrida e caminhada."
4. RK-1, se for o caso, antes dos dias, para não ficar no fim da folha.
5. Os dias que mudam, com o antes e o depois, sob "Esta semana" e "Semana que vem". O título só aparece se há dia embaixo dele.

- O que muda agora vem primeiro porque o calendário do iPhone ocupa quase a folha toda. Depois de escolher a data, a folha rola até a linha 1, e o leitor de tela a lê.
- Botões "Mudar para {17 jan}" e "Cancelar", sempre à vista. Antes de escolher outra data, só "Cancelar".

## Mudar o plano (RN-46)

1. **Respostas.** Título "Mudar o plano". Apoio: "Toque no que mudou. O plano só muda depois que você confirmar." As linhas do resumo do setup, sem o início (P-02), com "Editar". Pontos de atenção só depois de mudar algo, porque avaliam o plano novo. Botão "Ver o que muda". Se nada mudou: "Você ainda não mudou nada."
2. **O que muda.** Só as linhas que mudam, com antes e depois: "Objetivo", "Data", "Semanas até o objetivo", "Maior longão" e os dias que mudam, sob "Esta semana" e "Semana que vem". Apoio: "Vale a partir de {hoje}. O que você já fez continua no Plano, em Semanas anteriores." Com recuperação (RN-41), a nota do S4 vem depois do apoio. Botões "Confirmar o plano novo" e "Cancelar".

**"Semanas até o objetivo"** conta do começo do plano novo até a data, dos dois lados. Mesma data, mesmo número, e a linha não aparece. Se o plano antigo ou o novo não tem objetivo, ela também não aparece: a de "Data" já diz.

**Nota na linha "Sua corrida hoje"**, também no resumo de um plano novo depois do concluído:

| Quando | Nota |
|---|---|
| A maior veio das marcações | "É a maior que você marcou nas últimas 4 semanas. Confira." Se o objetivo foi feito nesse prazo: "É a maior que você marcou nas últimas 4 semanas, sem contar o objetivo. Confira." |
| O número passa do teto da RN-15 | soma: "O primeiro longão é de {12} km." Na recuperação de um objetivo acima de 10 km: "O primeiro longão é de {12} km, porque vem depois da recuperação." |
| 14 a 27 dias sem correr (RN-40) | a linha já vem com o valor de que o plano parte ("corrida mais longa de {6 km}"), e a nota: "A sua maior corrida marcada foi de {9} km, mas faz {15} dias que você não corre. Por isso o plano parte de {6} km. Se correu nesse tempo, corrija." |
| O mesmo, em corrida e caminhada | "Faz {15} dias que você não corre. Por isso o plano volta uma etapa." Na etapa 1, sem nota |

A terceira mostra o valor reduzido para que corrigir para {9} tenha efeito: o que está na linha é o que o plano usa. A regra não muda.

**Se só a data mudou**, valem as frases de "Mudar a data". O apoio é "O plano continua de onde está. Esta semana e a próxima não mudam." ou, se algum dia muda, "O plano continua de onde está. Os dias abaixo mudam." O botão é "Mudar para {17 jan}".

**Saída.** Depois de confirmar, abre o Hoje com a confirmação. Falha: o texto do resumo do setup. Voltar com algo mudado abre o diálogo de descarte.

## Mudanças no plano (RN-49)

- Título "Mudanças no plano". Lista da mais nova à mais antiga: a frase, e embaixo "Você mudou, {hoje às 7:42}" ou "Ajuste da semana, {segunda, 4 jan}".
- Tocar abre no lugar: o motivo, as linhas de antes e depois e, na mais recente, "Desfazer". A mais recente já vem aberta.
- Não dá mais para desfazer: "Não dá mais para desfazer: {um treino afetado já foi marcado / um dia afetado já passou}."
- Desfeita: continua na lista com "Desfeita {hoje às 8:10}".
- No fim: "Só a mudança mais recente pode ser desfeita."
- Vazia: "Nenhuma mudança até agora" / "Quando você mudar um treino ou o plano se ajustar, o antes e o depois ficam aqui."
- Entram as mudanças confirmadas e as automáticas. Marcar, desmarcar e "Não fiz" sem outro efeito não entram.

## Perfil

1. Título "Perfil".
2. **"Seus dados"**: "Nível", "Idade", "Corridas por semana", "Outras atividades" ("Nenhuma", se vazio) e "Tempo recente", se houver. Botão "Mudar o plano", que abre direto as respostas.
3. **"Neste celular"**: "O app não envia os seus dados. Eles ficam neste celular e podem entrar na cópia de segurança dele. Se você desinstalar o app ou trocar de celular, pode perder o plano." Ação "Apagar tudo".
4. "O Live Run não substitui orientação médica ou profissional."

## Erros e sistema

| Situação | O que aparece |
|---|---|
| Abrindo | a abertura do app fica até os dados carregarem; nenhuma tela vazia antes |
| Não leu os dados | tela cheia: "Não consegui abrir o seu plano" / "Tente de novo. Se continuar, dá para apagar tudo e recomeçar." Botões "Tentar de novo" e "Apagar tudo" |
| Não salvou | a mudança volta atrás na tela, e no topo: "Não consegui salvar. Tente de novo." |
| Virou o dia ou o app voltou do fundo | Hoje, faixa e Plano se refazem, sem aviso |
| Sem internet | nada: o app não usa |

| Diálogo | Título | Texto | Botões |
|---|---|---|---|
| Desfazer | "Desfazer esta mudança?" | "O plano volta a como estava antes. Depois, não dá para refazer." | "Cancelar", "Desfazer" |
| Apagar | "Apagar tudo?" | "O plano, as marcações e as suas respostas somem do app, e não dá para desfazer. Uma cópia de segurança já feita pelo celular não é apagada." | "Cancelar", "Apagar tudo" |
| Descartar | "Descartar o que você mudou?" | "O plano continua como está." | "Continuar mudando", "Descartar" |

Não existe outro diálogo no app.

**Recusas.** Nenhuma ação falha calada. Além das que estão em cada tela, valem as frases de `textos/recusas.ts`, que conferi. As que a pessoa pode encontrar:

| Situação | Texto |
|---|---|
| Marcar ou voltar um treino tirado, com outra corrida no dia (RN-36) | "O lugar deste treino já foi ocupado." |
| Mudar um treino que saiu do plano por outra mudança | "Este treino não está mais no plano." |
| Dia depois do prazo de 7 dias | "Longe demais do dia original." |
| Desfazer o ajuste de 28 dias parado | "Não dá mais para desfazer: faz muitos dias desde a sua última corrida." |
| O plano não aceita a mudança | "Não consegui fazer esta mudança. Tente outra." |

## Acessibilidade

- **Alvo de toque:** 44 pt no mínimo, 8 pt entre alvos vizinhos. Vale para os sete botões de corridas, a faixa e "Fiz" / "Não fiz".
- **Ordem de leitura:** a da tela, de cima para baixo. Título de tela e de seção são cabeçalhos.
- **Fonte do sistema:** até 200% sem cortar nem sobrepor. A partir de 130%, bloco e pace ficam um sobre o outro, os botões de uma linha empilham e a faixa rola de lado, com hoje visível.
- **Situação nunca só pela cor:** palavra no card, na lista e no detalhe; forma na faixa.
- **Foco:** folha aberta recebe o foco no título e prende a leitura; ao fechar, volta para quem abriu. Erro de campo recebe o foco e é lido junto com o rótulo.
- **Anúncios:** "Feito", "Desmarcado", a confirmação da mudança, "Não consegui salvar" e o erro de validação.
- **Movimento reduzido:** nenhuma informação depende de animação.

| Elemento | Rótulo do leitor de tela |
|---|---|
| Card do Hoje | "{Intervalado}, {8,5} quilômetros, cerca de {50} minutos. {Blocos}. Abre o detalhe" |
| Bloco | "{3} repetições de {1} quilômetro, de {5} minutos e {50} a {6} minutos e {10} por quilômetro" |
| "Mudar treino" | "Mudar treino, {leve 5 quilômetros}, {hoje}" |
| "Fiz" / "Não fiz" | "Fiz, {leve 5 quilômetros} de {ontem}" / "Não fiz, …" |
| Dia da faixa | "{Sexta, 25 de dezembro}, {leve, 5 quilômetros}, {sem resposta}". Hoje começa com "Hoje" |
| Antes e depois | "{Quarta, 6 de janeiro}. Antes: {limiar, 8 quilômetros}. Depois: {descanso}" |
| Botão de corridas | "{3} corridas por semana", com o estado de selecionado |
| Contador | "{Natação}, {2} vezes por semana", ajustável; − e + leem "Diminuir" e "Aumentar" |
| Progresso do setup | "Passo {2} de {5}" |
| "Editar" | "Editar {objetivo}" |
| Aba Hoje | "Hoje, dia {22}" |
| Gráfico | fora da leitura: a lista de semanas diz o mesmo |

## Para as próximas etapas

- **Design:** as telas de setup, Hoje, detalhe e Plano mudam de estrutura; Notificações e Piu ficam guardadas para depois. Definir a marca do pendente, a hierarquia entre "Marcar como feito" e "Mudar treino", a barra com três abas e o aviso de mudança no topo.
- **Desenvolvedor:** o antes e o depois é um componente só, usado na folha, no Hoje, no registro e em Mudar o plano. Os passos do setup servem também a "Editar". As frases de mudança e os formatos ficam num módulo só de textos.
- **QA:** além dos CAs, conferir:

| # | Critério |
|---|---|
| UX-01 | Em 375 × 667, o Hoje mostra data, treino com quatro blocos e "Marcar como feito" sem rolar |
| UX-02 | Completar, com distância de atalho, chega ao primeiro treino em 10 toques e dois números |
| UX-03 | Do Hoje, passar o treino para outro dia leva 4 toques, com o antes e o depois no caminho |
| UX-04 | O total de passos do setup não muda depois do passo 1 |
| UX-05 | Nenhuma tela mostra "Piu", "Strava", "22h", "~" ou "·" |
| UX-06 | Fechar qualquer folha sem confirmar não muda nada e não registra nada |
| UX-07 | Opção que não vale agora aparece com o motivo |
| UX-08 | Com fonte a 200%, nenhum texto é cortado e toda ação é alcançável |
| UX-09 | Com leitor de tela, dá para completar o setup, marcar e mudar um treino |
| UX-10 | Toda mudança confirmada mostra "Desfazer" na mesma tela |
| UX-11 | Nenhuma tela mostra "Nada sai daqui", "só neste celular", "A semana atual não muda" nem "histórico" |
| UX-12 | Data nova que muda dias: a primeira linha diz quantos, e o número é o das linhas de antes e depois |
| UX-13 | Depois de um plano novo, um treino marcado no plano antigo abre em 3 toques a partir do Plano: "Semanas anteriores", a semana, o dia |
| UX-14 | Com 28 dias parado, o aviso tem duas ações, e as duas chegam a um plano novo ou a treinos para marcar |
| UX-15 | Plano novo com a mesma data não mostra a linha "Semanas até o objetivo" |
| UX-16 | "Veio de" nunca vem seguido de "hoje", "ontem" ou "amanhã" |
| UX-17 | Nenhum aviso fala de treino forte em semana de corrida e caminhada |

- **Design (rodada 2):** o S1 tem uma ou duas linhas a mais de apoio; conferir em 375 × 667. O título de plano dentro de "Semanas anteriores" é novo e fica entre a linha que abre e as semanas. `prototipo.html` ainda traz as duas frases da P-90.
- **Desenvolvedor (rodada 2):** as frases da P-90 também estão em `galeria/pecas.tsx`, e um teste fixa a antiga (`replanejar.test.tsx`). `MotivoDoAjuste` precisa dizer se a volta é de corrida e caminhada, e o ajuste, trazer os dois longões.

VEREDITO: aprovado
