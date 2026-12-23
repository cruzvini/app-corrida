# 1. Produto: Ajustes da validação

- **Rodada:** 1
- **Data:** 2026-12-23
- **Base:** `1-produto.md` da [001](../001-meu-plano-no-celular/1-produto.md) e da [002](../002-blocos-workout-e-cores/1-produto.md). O que não aparece aqui continua valendo. **(e)** = número escolhido por mim.

## Escopo
Mudar o plano sem responder de novo o que o app já sabe; registrar o que foi feito (grupos na musculação, comentário em qualquer treino) e poder voltar atrás; ver a situação de cada dia e outras semanas sem sair do Hoje. Mais o botão do `.workout` na prévia web e as duas exceções de cor. Tudo continua no aparelho.

## Regras de negócio

### Mudar o plano
- **RN-78. O que o app já sabe fica.** Com o plano em andamento, trocar o objetivo, ou qualquer resposta, não apaga as outras. (pedido; muda a RN-12 dentro de "Mudar o plano"; ADR 0255)

  | Dado | O que acontece |
  |---|---|
  | Nível, idade, corridas por semana, outras atividades | ficam. Trocar de objetivo não passa por eles |
  | Corrida mais longa | vem das marcações, como na RN-46 |
  | Distância | fica entre "Completar" e "Melhorar o tempo". Vindo de "Sem objetivo", vem a do plano mais recente que teve uma |
  | Data do objetivo | **fica, tenha sido sugerida ou escolhida**, mesmo se distância, nível ou corridas mudarem. Se o prazo ficou curto, o RK-1 avisa e oferece a data sugerida. Só é trocada por uma sugestão nova se não couber mais na RN-08, e o app diz por quê |
  | Tempo recente | fica nos três objetivos |
  | Meta de tempo | fica enquanto a distância for a mesma, em "Melhorar o tempo". Com outra distância, vem a sugestão nova. Em "Completar" e "Sem objetivo", sai do plano |

  O que saiu por causa do objetivo volta como estava se a pessoa voltar atrás **antes de confirmar**.
- **RN-79. O que é obrigatório.** Só se pergunta o que falta. Se faltar algo, a pessoa sabe **antes** o que é, por que e quanto falta. (muda a RN-08 em "Mudar o plano"; o setup do primeiro plano não muda)

  | Objetivo | Obrigatório | Já vem preenchido, e dá para trocar | Opcional |
  |---|---|---|---|
  | Completar | distância | data: a do plano ou, sem ela, a sugerida (RN-09) | tempo recente |
  | Melhorar o tempo | distância | data: igual. Meta sugerida, se há tempo recente | tempo recente |
  | Sem objetivo | nada | – | tempo recente |

  O tempo recente que falta é oferecido **uma vez**, ao passar para "Melhorar o tempo", com o que se ganha (pace e meta) e a saída sem ele à vista. Nunca impede de seguir.
- **RN-80. Continua ou recomeça.** A pessoa sabe qual dos dois vai acontecer antes de confirmar. (RN-46 e 68, sem mudança na regra)

  | Mudou | O plano |
  |---|---|
  | Só data, tempo recente ou meta, em qualquer combinação | **continua** de onde está |
  | Objetivo, distância, nível, corrida mais longa, idade, corridas ou outras atividades | **recomeça** na semana 1, hoje ou amanhã (se hoje já tem marcação) |
  | Nada, ou mudou e voltou ao que era | não muda, e o app diz isso |

  Recomeçar é a contagem, não a pessoa: parte do que ela já corre (RN-15), mantém a data e deixa o passado e as marcações à vista. O app diz as três coisas.
- **RN-81. Um pedido, uma prévia, uma confirmação.** Trocar objetivo, data e tempo de uma vez é uma mudança só no registro e no desfazer. Até confirmar, nada muda no plano, e nenhum botão pode dar a entender que mudou. Sair no meio, com algo mudado, pede confirmação para descartar. O que aparece antes de confirmar é o que será gravado, inclusive a meta (P-270 da 002). (RN-42.2)

### Marcar e registrar
- **RN-82. Desmarcar onde se marca.** Todo lugar que deixa marcar como feito deixa desmarcar **ali mesmo**, no mesmo treino: corrida, musculação e outra atividade, sozinhas ou no mesmo dia, no Hoje, nos pendentes, no detalhe e nos planos anteriores. Volta a previsto (hoje) ou a sem resposta (dia passado). (RN-36; pedido)
  - "Não fiz" de um dia passado também volta a sem resposta, se ficou só na marcação. Se mudou outro treino ou passou para outro dia, vale o desfazer (RN-47). (**nova**: sem isso, um toque errado tira a chance de fazer em outro dia)
- **RN-83. O que foi feito na musculação.** Superiores ou inferiores **marcados como feitos** aceitam um ou mais grupos: **peito, costas, ombros, bíceps, tríceps, abdômen, quadríceps, posterior, glúteos e panturrilha**. (pedido; crit. 4.5; lista **nova**; ADR 0256)
  - Opcional, sem prazo, editável sempre, inclusive em planos anteriores. Nada vem marcado, e tirar todos é o mesmo que não ter registrado.
  - Os dez valem para os dois tipos: quem tinha superiores e fez posterior registra posterior. O nome previsto continua, e os grupos dizem o que aconteceu.
  - **Não muda o plano**, nem volume, risco ou próximos dias. O previsto já foi levado em conta na distribuição da semana (RN-24).
  - Sem séries, cargas nem exercícios (ADR 0014). Natação, ciclismo, funcional, esporte com bola e ioga ou pilates ganham só o comentário.
- **RN-84. Comentário.** Todo treino **feito ou não feito, de hoje ou passado**, aceita um comentário em texto livre: corrida, musculação ou outra atividade, também de plano anterior. (pedido; crit. 4.10 e 5.3; ADR 0257)
  - Um por treino, até **500 caracteres (e)**, com quebra de linha. Texto maior é avisado, nunca cortado em silêncio. Só espaços é vazio, e vazio não se salva.
  - Editar e apagar a qualquer momento, sem prazo. Apagar é definitivo.
  - Opcional: sem lembrete, sem pergunta repetida, e marcar nunca depende dele.
  - **O app não interpreta o texto:** nada muda no plano, e a tela não promete resposta nem ajuste.
  - Treino sem resposta: primeiro diz se fez. Futuro que a pessoa tirou: comenta quando o dia chegar.
- **RN-85. O que acontece com o registro.** (**nova**)

  | Quando | Comentário | Grupos |
  |---|---|---|
  | Desmarcar | fica à vista, e dá para editar e apagar | somem, e voltam se o treino for marcado de novo |
  | Trocar feito por não feito, ou o contrário | fica | só aparecem no feito |
  | Mover o próprio treino | vai junto | vão junto |
  | Pendente refeito em outro dia | fica no dia original; o novo começa sem | igual |
  | Tirar ("Não vou fazer") e voltar ao plano | fica | igual |
  | Mudar ou recomeçar o plano | fica, com o treino, no histórico | ficam |
  | Desfazer uma mudança | fica o de agora: o que foi editado ou apagado depois não volta | igual |
  | "Apagar tudo" | apagado | apagados |

  **Nenhuma mudança apaga um comentário em silêncio.** Treino desmarcado que tem comentário conta como marcado sempre que uma mudança, ou o desfazer, o faria sumir. Exemplo: desmarquei a corrida de hoje, que tem comentário, e mudei de objetivo: o plano novo começa amanhã.
- **RN-86. Só no aparelho.** Comentário e grupos seguem a RN-52, não vão a nenhum serviço, não entram no `.workout`, no registro de mudanças nem em mensagem de erro. (pedido)
  - **Convivência com o Piu:** o comentário **é** o "Como foi?" do ADR 0048, sem a parte da IA. Quando o Piu existir, continua um campo só. O ADR 0055 (salvar antes de analisar) não muda. O ADR 0056 proibia editar para não reprocessar a análise: sem análise, editar vale. O que fazer com um texto editado depois de lido fica para aquele épico, **assim como pedir a autorização da pessoa antes de enviar qualquer comentário, inclusive os já escritos**.

### Hoje
- **RN-87. Situação de cada treino do dia.** A faixa diz a situação de **cada** treino: feito, não feito, sem resposta ou previsto. **Não feito aparece sempre**, hoje, no passado ou no futuro, e outro treino do dia, previsto, feito ou sem resposta, não o esconde. (pedido; muda a RN-77 e a decisão da P-260 da 002; ADR 0260)
  - Forma diferente para cada uma, sem depender só da cor. Previsto continua sem marca.
  - Se o dia está à vista, a marca dele também está: nunca cortada nem atrás da barra de abas.
- **RN-88. Dia sem medida.** Dia só com musculação ou outra atividade não tem espaço vazio no lugar da distância: algo diz o que é, num relance, na faixa e no alto do Hoje. Nunca com número ou duração que o app não sabe. Em dia com corrida, a distância é a da corrida, e percebe-se que há outra atividade. A forma é de UX e Design; emoji foi sugestão do usuário. (pedido; muda a RN-77)
- **RN-89. Outras semanas.** O Hoje abre como hoje: o dia atual, 3 antes e 3 depois. Dali a pessoa anda para os lados. (pedido; ADR 0258)
  - **Para trás:** até o primeiro dia do primeiro plano guardado, com os planos anteriores. Período sem plano, ou semana que passou com o app fechado, diz isso, e não "descanso".
  - **Para a frente:** até a última semana do plano. Sem objetivo definido, as próximas 4 semanas (RN-29). Esta semana e a próxima têm dias. Nas outras, o app mostra o que já sabe **da semana** (período, volume e longão previstos ou, na corrida e caminhada, treinos e minutos, e o dia do objetivo) e diz que os treinos de cada dia aparecem uma semana antes. Dia sem detalhe nunca aparece como descanso.
  - **Só a faixa anda.** O treino de hoje, os pendentes e os avisos não mudam. Voltar a hoje é uma ação só; reabrir o app ou virar o dia também volta. Quem abre um treino e volta encontra a semana em que estava.
- **RN-90. Tocar num dia.** Com treino, abre o detalhe, com as ações que ele já tem naquela data (marcar, desmarcar, mudar, comentar). Com dois, a pessoa escolhe qual. Descanso, sem plano ou sem detalhe não abre nada. (ADR 0065)

### Web e cores
- **RN-91. `.workout` na web, como demonstração.** A ação aparece no mesmo lugar e nos mesmos treinos do iPhone (RN-70). O toque diz que ela funciona no app do iPhone e não cria arquivo. No Android, continua sem aparecer. No iPhone, nada muda. (pedido; muda a RN-75 e o CA-61; ADR 0259)
- **RN-92. Exceções de cor.** **Verde só no sinal de feito**, igual em todo lugar. **Amarelo só em alerta**: risco e erro. Não feito e sem resposta são neutros. O vermelho continua na ação e na linha do treino, e deixa de ser a cor do sinal de feito. Nenhuma informação depende só da cor. Tons e contraste são de Design. (pedido; ADR 0260)

### Dados
- **RN-93. Nada se perde.** Estado salvo pela 001 ou pela 002 abre com plano, marcações, planos anteriores, registro e desfazer iguais, e sem comentário nem grupo. A atualização não conta como mudança. Comentário ou grupo que não se consegue ler não impede o plano de abrir. (RN-69, ADR 0245)

## Critérios de aceitação

**Mudar o plano**
- **CA-76.** Dado "Completar 10 km" com data sugerida de 11/04/2027, quando troco para "Melhorar o tempo", então a data continua 11/04, a distância continua 10 km, e nada é obrigatório. O tempo recente é oferecido uma vez, e consigo confirmar sem ele.
- **CA-77.** Dado o mesmo plano com 5 km em 28:00 já informado, quando faço a mesma troca, então ninguém me pede o tempo, e a meta sugerida já vem pronta.
- **CA-78.** Dado "Melhorar o tempo" com meta de 55:00 posta à mão, quando passo para "Completar" e volto antes de confirmar, então a meta é 55:00, e o app diz que nada mudou.
- **CA-79.** Dado um plano com data sugerida, quando troco só a distância para uma que não cabe no prazo, então a data fica, vejo o aviso de prazo curto e posso aceitar a data sugerida.
- **CA-80.** Dado "Sem objetivo" desde o primeiro plano, quando troco para "Melhorar o tempo", então sei antes que falta só a distância, e a data vem sugerida.
- **CA-81.** Dada qualquer troca de objetivo, quando faço a mudança, então nível, idade, corridas e atividades não são perguntados e continuam iguais.
- **CA-82.** Dado que mudei objetivo e data juntos, quando vou confirmar, então sei se o plano continua ou recomeça, a partir de quando e de que corrida ele parte. Confirmar cria um registro só, e desfazer volta tudo.
- **CA-83.** Dado o Plano B com a meta de 56:50, quando mudo só a data para 11/04, então a meta mostrada antes de confirmar é 56:50.

**Marcar e registrar**
- **CA-84.** Dado um dia com corrida e superiores, quando marco superiores como feito no Hoje, então consigo desmarcar no mesmo lugar, e a situação da corrida não muda.
- **CA-85.** Dado um pendente que respondi com "Fiz" ou "Não fiz", quando desfaço a resposta, então ele volta a sem resposta, e ainda posso fazê-lo em outro dia, se o prazo permitir.
- **CA-86.** Dado superiores feito, quando registro costas e posterior, então vejo os dois ao reabrir o app, posso trocar ou tirar, e nenhum treino, volume ou risco mudou.
- **CA-87.** Dado superiores previsto, sem resposta ou não feito, ou natação feita, quando abro o treino, então não há grupos para registrar.
- **CA-88.** Dada uma corrida feita ou não feita, de hoje ou de um plano anterior, quando escrevo um comentário, então ele continua lá ao reabrir, posso editar e apagar, e o plano não muda.
- **CA-89.** Dado um texto com mais de 500 caracteres, quando tento salvar, então o app avisa e não corta nada. Com só espaços, não salva comentário.
- **CA-90.** Dado um treino feito com comentário e grupos, quando desmarco, então o comentário continua à vista e os grupos não. Quando marco de novo, os grupos voltam.
- **CA-91.** Dado um treino de hoje com comentário, feito ou desmarcado, quando recomeço o plano, então o plano novo começa amanhã, e encontro o comentário no treino de hoje.
- **CA-92.** Dado que apaguei um comentário depois de mudar o plano, quando desfaço a mudança, então ele não volta. Um comentário escrito depois da mudança continua.
- **CA-93.** Dado que apaguei tudo, quando reabro o app, então não há comentário nem grupo, e nenhum deles está no que o app guardou.

**Hoje**
- **CA-94.** Dado um dia com corrida não feita e superiores ainda previsto, quando vejo a faixa, então sei que há um não feito, sem abrir o dia e sem depender da cor. O mesmo vale com superiores feito ou sem resposta.
- **CA-95.** Dado um iPhone de 375 × 667 e o Hoje com pendentes e aviso, quando um dia da faixa está à vista, então a marca dele está inteira à vista.
- **CA-96.** Dado um dia só com musculação, quando o vejo na faixa e no alto do Hoje, então sei o que é, não há espaço vazio e não há distância nem duração.
- **CA-97.** Dado um plano de 12 semanas na semana 4, com um plano anterior, quando ando para trás, então chego ao primeiro dia do plano anterior, com as marcas; e, para a frente, à semana 12, com o dia do objetivo.
- **CA-98.** Dada uma semana sem dias detalhados, quando chego a ela, então vejo o volume e o longão previstos, nenhum dia aparece como descanso, e tocar num dia não abre nada.
- **CA-99.** Dado que estou em outra semana, quando olho o treino de hoje, então ele não mudou; volto a hoje com uma ação; e, se abro um treino e volto, estou na mesma semana.

**Web, cores e dados**
- **CA-100.** Dada a prévia web e uma corrida prevista de hoje, quando toco na ação do Apple Watch, então o app diz que ela funciona no iPhone, e nenhum arquivo é criado. Em treino feito, passado ou de musculação, e no Android, a ação não existe.
- **CA-101.** Dado o app inteiro, quando procuro verde, então só o sinal de feito é verde; amarelo só aparece em alerta; e, sem cores, ainda sei a situação e o alerta.
- **CA-102.** Dado um estado salvo pela 001 e outro pela 002, com marcações, plano anterior e mudança desfazível, quando abro a versão nova, então tudo está igual, e desfazer funciona.

## O que muda, e as contradições
| Onde | Conflito | O que vale e por quê |
|---|---|---|
| RN-12 × RN-68 | uma refaz a data sugerida quando uma resposta muda; a outra diz que a data não muda sozinha | **RN-68**, com o plano em andamento: foi a data sumida que deixou o fluxo estranho. No setup, vale a RN-12 |
| RN-08 | data obrigatória em "Melhorar o tempo" | obrigatória no plano, mas já vem preenchida (RN-79) |
| ADR 0056 | feedback não se edita, e um treino pode ter vários | **RN-84**: um comentário, editável. O motivo do ADR era a análise da IA |
| ADR 0048 | o campo some do Hoje no dia seguinte | sem conflito: o treino passado se comenta no detalhe, também alcançado pela faixa |
| ADR 0014 | "o grupo muscular importa para a corrida" | o **previsto** continua importando. Reagir ao realizado exigiria um ajuste que ninguém pediu |
| ADR 0252, RN-77 | faixa só com texto, e um sinal único por dia | valem as RN-87 e 88. O dia com corrida continua com distância e nome |
| ADR 0251 | feito em vermelho | verde, por pedido do usuário (RN-92) |
| RN-75, ADR 0249 | web sem a ação | RN-91, só como demonstração |

## Fora desta entrega
| Fica fora | O que a pessoa vê |
|---|---|
| Piu, análise do comentário e proposta de ajuste | o comentário dela, sem resposta |
| Distância e tempo realizados | a distância prevista, com o comentário livre |
| Séries, cargas, exercícios; grupos em outras atividades | os dez grupos; comentário nas outras |
| Detalhar mais de duas semanas | volume e longão da semana |
| Exportar pela web ou Android | demonstração na web; nada no Android |

## Depois desta entrega
Trocar entre "Completar" e "Melhorar o tempo", na mesma distância, sem recomeçar; não recomeçar quando a idade não muda de faixa; avisar que perna feita ontem pesa no treino forte de hoje; buscar nos comentários; ver com que frequência cada grupo foi treinado.

## Para as próximas etapas
- **UX:** o fluxo inteiro de "Mudar o plano" (P-300), com uma entrada em vez de duas listas; a forma das marcas e do dia sem medida (P-301); o gesto da faixa, com alternativa para quem usa leitor de tela.
- **Design:** ícone ou emoji do dia sem medida; tons de verde e amarelo nos dois temas.
- **Desenvolvedor:** P-302 e P-303. **Segurança:** P-304.

Sem decisão para o usuário: nenhum dado sai do aparelho e nada é gasto. Pendências em [`pendencias.md`](pendencias.md).

VEREDITO: aprovado
