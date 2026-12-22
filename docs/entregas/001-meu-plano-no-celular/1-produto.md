# 1. Produto: Meu plano no celular

- **Rodada:** 1
- **Data:** 2026-12-22
- **Etapa do SDLC:** concepção e requisitos

## Escopo

A pessoa responde o setup, recebe um plano, vê o treino de hoje, o plano inteiro e o detalhe de cada treino, marca o que fez e **muda o plano quando a vida muda**. Tudo por regra determinística, com os dados só no aparelho.

**Origem das regras:** ADR ou critério (`crit.`), **prática** (treinamento de corrida, fontes no fim) ou **nova** (escolha desta etapa, com o motivo). Número marcado com **(e)** é escolha minha: vale como ponto de partida, pode mudar com o uso e deve ficar num só lugar do motor de regras.

**Vocabulário:** *puxado* = longão, treino de qualidade ou dia do objetivo. *Qualidade* = progressivo, limiar, intervalado ou ritmo do objetivo. *Perna* = atividade que pesa nas pernas (RN-06). *Semana de carga* = semana normal, que não é de entrada, descarga nem polimento.

## Dados do setup

Só entra o que uma regra usa agora.

| Dado | Regra que usa | Obrigatório |
|---|---|---|
| Nível | RN-03, 15, 18, 22, 25, 28, 32 | sim |
| Corrida mais longa sem parar das últimas 4 semanas (km) | RN-15, 22, 39 | sim, menos no Não praticante; aceita 0 |
| Idade | RN-17, 25 | sim |
| Corridas por semana | RN-15, 22, 23, 25, 32 | sim |
| Outras atividades: tipo e vezes por semana | RN-24, 32 | não |
| Objetivo; distância; data | RN-07 a 09, 18 a 21 | conforme o objetivo |
| Tempo recente (distância e tempo) e meta de tempo | RN-10, 27, 32 | não, só em "Melhorar o tempo" |
| Data de início | RN-11, 14 | sim |

**Não entram:** nome (só serviria ao Piu e ao cabeçalho do Perfil), **peso** (nenhuma regra usa) e **lesões ou limitações** (texto que as regras não interpretam, ADR 0039, e dado de saúde). Voltam com o Piu e o login. ADR 0234.

## Regras de negócio

### Setup

- **RN-01.** Sem plano ativo, o app abre no setup, sem login e sem tela do Strava. Fluxo linear, com voltar. Cada resposta fica salva: fechar e reabrir volta ao passo em que parou. (ADRs 0037, 0220, 0231)
- **RN-02.** Só são pedidos os dados da tabela acima. (**nova**, ADR 0234)
- **RN-03.** Quatro níveis, com duas referências cada. A pessoa escolhe; nada vem marcado. Quem fica entre dois escolhe o mais baixo. (`docs/concepcao.md` e ADR 0204, reconciliados no ADR 0233)

  | Nível | Hoje a pessoa | Já consegue |
  |---|---|---|
  | Não praticante | não corre | ainda não corre 5 min sem parar |
  | Iniciante | corre de vez em quando, até 2 vezes por semana | corre alguns minutos; 5 km sem parar ainda é difícil |
  | Intermediário | corre 2 ou 3 vezes por semana, com regularidade | corre 5 km sem parar |
  | Avançado | corre 3 ou mais vezes por semana há meses | corre 10 km com conforto e já fez treino de ritmo |

- **RN-04.** Iniciante, Intermediário e Avançado informam a corrida mais longa sem parar das últimas 4 semanas, de 0 a 100 km. (**nova**, ADR 0233: é o que o ADR 0104 tiraria do Strava e o dado que mais protege, porque o risco está no salto em relação à maior corrida recente)
- **RN-05.** Idade de 10 a 100 anos, com erro no campo fora disso. Menos de 18 ou 60 ou mais: **ciclo curto** (RN-17) e no máximo 1 qualidade por semana. (ADR 0042; efeito **(e)**)
- **RN-06.** Corridas por semana: 1 a 7. Outras atividades, de 0 a 7 cada, de uma lista fixa: musculação (dividida em superiores e inferiores, cuja soma é o total), natação, ciclismo, funcional, esporte com bola, ioga ou pilates. Contam como **perna**: inferiores, ciclismo, funcional e esporte com bola. Treino de força que inclui perna conta como inferiores. Soma máxima de 14 por semana. (ADRs 0097, 0137, 0198; lista, classe e teto são **novos**: sem o peso de cada tipo, o dado não teria uso)
- **RN-07.** Três objetivos: **completar uma distância**, **melhorar o tempo numa distância** e **sem objetivo definido**. "Outro" não aparece, porque depende da conversa com o Piu. (ADRs 0103 e 0214, ADR 0234)
- **RN-08.** Distância de 1 a 100 km, com uma casa decimal (vírgula ou ponto). Data do objetivo: do dia seguinte ao início até 52 semanas depois. Em "Melhorar o tempo", a data é obrigatória. (ADRs 0016, 0043; limites **(e)**)
- **RN-09.** Em "Completar", sem data, o app sugere o prazo e a pessoa aceita ou troca. Conta: semanas cheias até o longão de pico (RN-18) no passo máximo (RN-16), com descargas e polimento, **mínimo de 4**. A data é o **domingo** da última semana. O texto diz de onde saiu (nível, corrida mais longa e corridas por semana). (ADR 0104)
- **RN-10.** Em "Melhorar o tempo", a pessoa pode informar um **tempo recente** (últimos 3 meses): distância de 1,5 a 42,2 km e tempo, com pace entre 2:30 e 15:00/km. (**nova**, ADR 0234: sem Strava, é a única forma de o treino ter pace)
  - Com ele, o app calcula o tempo previsto na distância do objetivo, `T × (D / d)^1,06`, e sugere a **meta**: ganho de 0,4% (Não praticante e Iniciante), 0,3% (Intermediário) ou 0,2% (Avançado) por semana cheia, até 8%, 6% e 4% **(e)**, arredondada para 10 s. A pessoa aceita ou troca. Se o objetivo tem mais de 3 vezes a distância do tempo recente, o app diz que a previsão é menos precisa.
  - Sem ele, não há meta nem pace: o plano usa intensidade em palavras. (ADRs 0021, 0216)
- **RN-11.** Início: hoje, um dos próximos 5 dias ou outra data até 60 dias à frente **(e)**. Se a data já passou quando o plano é gerado, começa hoje. (ADRs 0043, 0102)
- **RN-12.** Antes de gerar, a pessoa vê o resumo e edita qualquer item. Editar um item refaz as sugestões não alteradas à mão e os riscos. O resumo diz, uma vez, que o plano **não substitui orientação médica ou profissional**. (crit. 2.9, ADRs 0013 e 0017)
- **RN-13.** Ao gerar, o plano fica ativo e o app abre o Hoje. Se falhar, as respostas continuam salvas e dá para tentar de novo ou voltar ao resumo. (ADR 0102, crit. 3.9)

### Geração do plano

As decisões estão no ADR 0235. Distâncias em passos de 0,5 km: o cálculo de `M` vai ao mais próximo (meio para cima), e toda redução e todo limite vão para baixo. Nas fórmulas, `arredonda` é ao inteiro mais próximo (meio para cima) e `i` conta de 0.

- **RN-14. Semana.** Segunda a domingo. A primeira pode ser parcial, a **semana de entrada**, e conta como semana 1. (ADR 0043; ver contradição C2)
  - O **dia de início sempre tem corrida**. (**nova**: quem escolhe "hoje" espera um treino hoje)
  - Entrada com `d` dias: `k = arredonda(corridas × d / 7)`, mínimo 1, nas posições `arredonda(i × (d − 1) / (k − 1))` a partir do início (com `k` = 1, só o dia de início). Só leves, na distância leve inicial. Outras atividades na mesma proporção.
  - Início na segunda: a semana 1 já é de carga, com os dias da mesma fórmula, e o domingo é o longão. Com 1 corrida, ela fica no dia de início.
- **RN-15. Ponto de partida.** Longão inicial `L0` = corrida mais longa recente, no mínimo 3 km e no máximo 6 (Iniciante), 12 (Intermediário) ou 18 km (Avançado). Corrida leve `M` = 65% do longão da semana, mínimo 2 km, máximo 5, 8 ou 11 km. Volume da semana = longão + (corridas − 1) × `M`. **(e)** Exemplos de primeira semana cheia: Iniciante com 4 km e 3 corridas, 9 km; Intermediário com 8 km e 4 corridas, 23 km; Avançado com 12 km e 5 corridas, 44 km.
- **RN-16. Progressão.** A cada semana de carga, o longão sobe no máximo **10%** sobre o maior até ali, arredondado para baixo, ou 0,5 km quando 10% for menos que isso. `M` acompanha e sobe no máximo 0,5 km por semana de carga. (prática: o risco sobe quando uma corrida passa em mais de 10% a maior dos últimos 30 dias)
- **RN-17. Descarga.** Toda 4ª semana (a 3ª no ciclo curto): longão a 70% e leves a 80% da semana anterior, sem qualidade. A semana seguinte retoma de onde a carga parou. Descarga que cairia logo antes do polimento vira semana de carga. A contagem começa na primeira semana cheia de corrida contínua. (prática; percentuais **(e)**)
- **RN-18. Longão de pico.** (prática; fórmulas **(e)**)
  - Completar: a própria distância até 8 km; acima, 8 km + 70% do que passar de 8.
  - Melhorar o tempo: distância + 5 km até 10 km; acima, 15 km + 50% do que passar de 10; nunca menos que o de completar.
  - Tetos: 32 km; 2h30 para objetivo até 30 km e 3h30 acima, pelo pace estimado (RN-28).
  - Se o longão inicial já é maior que o pico, ele se mantém. O plano nunca reduz o que a pessoa já corre.
- **RN-19. Prazo com folga.** Se há mais semanas de carga que passos, a sequência é esticada repetindo distâncias: na semana de carga `i` de `n`, usa-se o passo `arredonda(i × (passos − 1) / (n − 1))`. O pico cai sempre na última semana de carga. Se há menos semanas, a sequência para onde der (RK-1). (**nova**; também atende ao ADR 0060)
- **RN-20. Polimento.** Objetivo até 10 km: 1 semana; até 30 km: 2; acima: 3, contando a do objetivo. Se ele cai de segunda a quarta, soma mais uma. (prática: 2 semanas com corte de cerca de metade do volume, sem baixar intensidade nem frequência; adaptado à distância **(e)**)
  - Semanas antes da do objetivo, em % da última semana de carga (longão / leves): 1 semana, 70/80; 2 semanas, 70/80 e 55/70; 3 semanas, 75/85, 65/80 e 50/70.
  - Semana do objetivo: só leves a 70%, máximo 8 km, nos dias da RN-23 antes do objetivo. **Véspera sempre livre**: o que cairia nela não acontece. Sem perna nos 3 dias anteriores.
  - O dia do objetivo é um treino do tipo **Objetivo**, com a distância e a meta, se houver. O plano termina nele. (crit. 3.5)
- **RN-21. Fases.** Nas `r` semanas antes do polimento: específica = `arredonda(0,25 r)`, máximo 6; construção = `arredonda(0,35 r)`, máximo 8; base = o resto. Com `r` menor que 4, tudo é base. Com corrida e caminhada, essas semanas são a base e o resto é construção. Sem objetivo definido não há fases. (nomes: telas do Plano, ADR 0168; proporção **(e)**)
- **RN-22. Corrida e caminhada.** Não praticante começa na etapa 1. Iniciante com corrida mais longa abaixo de 3 km começa na 5. (ADRs 0103, 0216; prática: progressão no formato do Couch to 5K)

  | Etapa | Corrida × caminhada | Correndo | Total |
  |---|---|---|---|
  | 1 | 8 × (1 min + 2 min) | 8 min | 34 min |
  | 2 | 7 × (1 min 30 + 2 min) | 10,5 min | 34,5 min |
  | 3 | 6 × (2 min + 2 min) | 12 min | 34 min |
  | 4 | 5 × (3 min + 2 min) | 15 min | 35 min |
  | 5 | 4 × (5 min + 2 min) | 20 min | 38 min |
  | 6 | 3 × (8 min + 2 min) | 24 min | 40 min |
  | 7 | 2 × (12 min + 2 min) | 24 min | 38 min |
  | 8 | 25 min seguidos | 25 min | 35 min |
  | 9 | 30 min seguidos | 30 min | 40 min |

  - O total inclui 5 min de caminhada antes e 5 depois. Todas as corridas da semana são iguais, sem longão, sem qualidade e sem descarga.
  - Uma etapa por semana cheia; com 1 ou 2 corridas por semana, cada etapa dura 2 semanas. A semana de entrada usa a primeira etapa e não conta.
  - Depois da etapa 9, segue como Iniciante, com longão de 4 km.
  - Objetivo de até 4 km: o plano acaba na etapa 9, sem polimento, e a semana final segue a véspera livre da RN-20.
- **RN-23. Dias das corridas.** Fixos de semana para semana, a partir da segunda semana. (ADR 0097; distribuição **nova**: nunca dois puxados em dias seguidos e véspera do longão sem corrida, menos com 7)

  | Corridas | Seg | Ter | Qua | Qui | Sex | Sáb | Dom |
  |---|---|---|---|---|---|---|---|
  | 1 | | | | | | | leve |
  | 2 | | | leve | | | | longão |
  | 3 | | leve | | **Q** | | | longão |
  | 4 | leve | | **Q** | | leve | | longão |
  | 5, com 1 qualidade | leve | leve | **Q** | | leve | | longão |
  | 5, com 2 | leve | **Q** | leve | | **Q** | | longão |
  | 6, com 1 | leve | leve | **Q** | leve | leve | | longão |
  | 6, com 2 | leve | **Q** | leve | **Q** | leve | | longão |
  | 7 | como 6 | | | | | leve | longão |

  Quando a semana não tem qualidade, o dia **Q** vira leve e as posições não mudam. Com 1 corrida, ela tem a distância do longão.
- **RN-24. Dias das outras atividades.** (crit. 3.3 e 3.4, ADR 0137)
  1. No máximo 2 atividades por dia, contando a corrida; nunca o mesmo tipo duas vezes no dia.
  2. **Perna nunca na véspera de puxado.** Vai para o dia com mais dias até o próximo puxado, sem juntar duas de perna no mesmo dia se der; empate: dia sem corrida, depois o mais cedo na semana. No próprio dia do puxado só se não houver outro.
  3. As demais: primeiro dia sem corrida, depois dia de leve, por último dia de puxado.
  4. **Pelo menos 1 dia livre por semana** (sábado, se der), menos com 7 corridas, com uma atividade 7 vezes ou com mais de 12 no total. (**nova**: dia de recuperação completa)
  5. Os itens 1 e 4 sempre têm solução. Se nenhuma combinação cumprir também o 2, a qualidade vira leve, uma por vez, a primeira da semana antes. Se nem assim, vale o plano com aviso (RK-6).

  Exemplo: 4 corridas, 2 superiores e 1 inferiores: seg leve e superiores, ter superiores, qua Q, qui inferiores, sex leve, sáb livre, dom longão.
- **RN-25. Qualidade por nível.** Nunca nas 2 primeiras semanas do plano, em descarga, em corrida e caminhada nem com menos de 3 corridas. O resto é leve. (ADR 0024, prática; combinação **(e)**)

  | Nível | Por semana | Base | Construção | Específica |
  |---|---|---|---|---|
  | Não praticante, Iniciante | 1 | nenhuma | progressivo | progressivo |
  | Intermediário | 1 | progressivo | limiar | completar: limiar e progressivo, alternando; melhorar o tempo: intervalado e limiar, alternando |
  | Avançado | 1 (2 com 5 ou mais corridas) | progressivo (+ limiar) | limiar (+ progressivo em completar, + intervalado em melhorar o tempo) | igual à construção; com 1, alterna como o Intermediário |

  - Polimento, antes da semana do objetivo: Intermediário e Avançado com 1 limiar de 2 repetições. Semana do objetivo: em "Melhorar o tempo", 1 treino no **ritmo do objetivo**, a 4 dias ou mais dele.
  - "Completar" não tem intervalado: o foco é a distância (ADR 0103).
- **RN-26. Blocos.** Todo treino de corrida tem blocos, e a soma dos blocos é a distância do treino, `S`. `V` é o volume da semana. (ADR 0024; doses pela prática de até cerca de 10% do volume em limiar e 8% em intervalado)
  - **Leve:** bloco único. **Longão:** bloco único leve; em "Melhorar o tempo", Intermediário e Avançado, nas semanas ímpares da específica, os últimos 25% são moderados.
  - **Progressivo:** 50% leve, 30% moderado, 20% forte. Não praticante e Iniciante: 60% leve e 40% moderado. A sobra do arredondamento fica no leve.
  - **Limiar:** `n` × 1 km com 250 m de trote; `n` = o menor entre `(S − 2,25) / 1,25` e 10% de `V`, de 2 a 8. A partir de 4, vira `n/2` × 2 km com 500 m.
  - **Intervalado:** repetições de 400 m (`S` < 6,5), 800 m (`S` < 9,5) ou 1 km, com trote de metade da repetição; quantidade = 8% de `V` / repetição, mínimo de 4 (400 m) ou 3, máximo de 8, e só o que couber.
  - **Ritmo do objetivo:** 2 × 1 km com 500 m de trote (`S` ≥ 5) ou 1 × 1 km (`S` ≥ 3,5); menor que isso, leve.
  - Nos três últimos: desaquecimento de 1 km e aquecimento com o restante, nunca menos de 1,5 km. **Limiar ou intervalado com `S` menor que 5 km vira progressivo.**
- **RN-27. Pace ou intensidade.** Sem tempo recente, cada bloco tem a intensidade em palavras (ADR 0216). Com ele, tem uma faixa de pace, arredondada para 5 s. `P60` é o pace que a pessoa sustentaria por 60 min: distância `d × (60 / T)^(1/1,06)`. (Riegel e faixas usuais de treino; multiplicadores **(e)**)

  | Bloco | Sem pace | Faixa com pace |
  |---|---|---|
  | Leve, longão, trote, aquecimento, desaquecimento | Leve, dá para conversar | `P60` × 1,15 a 1,30 |
  | Moderado | Moderado, frases curtas | `P60` × 1,06 a 1,14 |
  | Limiar | Moderado, frases curtas | `P60` × 1,00 a 1,05 |
  | Intervalado | Forte, só palavras soltas | pace previsto de 5 km × 0,97 a 1,01 |
  | Forte do progressivo | Forte, só palavras soltas | faixa do limiar |
  | Ritmo do objetivo e Objetivo | Moderado, frases curtas | pace da meta |
  | Corrida e caminhada | Leve nos dois trechos | não tem |

  Os paces vêm do **tempo de hoje**, não da meta: treinar no ritmo desejado antes da hora é o erro comum. Pace só existe em "Melhorar o tempo" (ADR 0103). O trecho corrido de quem está começando é **leve**; o "moderado" da tela desenhada não vale.
- **RN-28. Estimativas.** Duração e distância estimadas aparecem como aproximadas. Pace leve estimado: 8:00 (Não praticante e Iniciante), 7:00, 6:15/km; moderado × 0,92; limiar × 0,87; forte × 0,82. Com tempo recente, o meio da faixa. Na corrida e caminhada: 8:30/km correndo e 11:00/km caminhando. **(e)**
- **RN-29. Sem objetivo definido.** Sem data final e sem polimento. O longão sobe um passo a cada 2 semanas de carga até 1,4 vez o inicial (teto de 8, 14 ou 18 km) e depois se mantém, com as descargas. A qualidade começa na 3ª semana: Não praticante e Iniciante, progressivo a cada 2 semanas de carga; os outros, progressivo, limiar e intervalado em rodízio. O app mostra as próximas 4 semanas. (ADRs 0023, 0103; números **(e)**)
- **RN-30. Detalhe progressivo.** A semana atual e a próxima têm treinos detalhados; as outras têm fase, volume e longão previstos. A próxima ganha detalhe quando a semana vira (RN-39). Nenhum texto promete detalhamento "às 22h". (ADRs 0023, 0044)

### Validação

- **RN-31. Erro de coerência.** Plano com qualquer item abaixo **nunca é salvo nem mostrado** e cai na falha da RN-13. Com o provedor local, isso é defeito. (ADR 0022)
  1. Número de corridas ou de outras atividades diferente do informado, fora das semanas de entrada, do objetivo e das que a pessoa replanejou.
  2. Semana sem corrida; treino antes do início ou depois do objetivo; plano com data sem o treino do objetivo nela.
  3. Duas corridas no dia, mais de 2 atividades no dia ou o mesmo tipo repetido no dia.
  4. Puxados em dias seguidos; perna na véspera de puxado sem o aviso RK-6.
  5. Longão acima do passo da RN-16; corrida mais longa que o longão da semana, sem contar o objetivo.
  6. Corrida sem bloco, bloco sem distância nem duração, ou sem pace nem intensidade; soma dos blocos diferente do total; pace fora de 2:30 a 15:00/km.
  7. Replanejamento que mexe em dia passado ou em treino já feito.
- **RN-32. Risco.** Avisa e **nunca bloqueia**. (ADRs 0017, 0104; limites **(e)**)

  | Risco | Quando | Alternativas |
  |---|---|---|
  | RK-1 Prazo curto | as semanas cheias até o objetivo não bastam para o longão chegar a 90% do pico de completar | mesma distância na data sugerida; maior distância inteira que cabe no prazo |
  | RK-2 Distância grande para o nível | Não praticante ou Iniciante acima de 25 km; qualquer nível acima de 42,2 km | 21,1 km, ou 42,2 km |
  | RK-3 Poucas corridas para a distância | até 2 por semana e mais de 10 km; até 3 e mais de 25 km | uma corrida a mais por semana |
  | RK-4 Pouca recuperação | 6 ou 7 corridas para Não praticante ou Iniciante; semana sem dia livre (RN-24) | uma atividade a menos |
  | RK-5 Meta de tempo agressiva | ganho acima do máximo da RN-10 | a meta sugerida |
  | RK-6 Perna na véspera do longão | não há dia que evite | uma atividade de perna a menos |
  | RK-7 Mudança que pesa | depois de replanejar ou desfazer, sobra puxado seguido, perna na véspera ou longão acima do passo | outro dia da mesma semana |

- **RN-33.** Cada aviso diz o que é, por que importa e traz as alternativas, aplicáveis direto. Dá para seguir; a escolha fica registrada e visível no Plano. O aviso some quando o risco deixa de existir. Mais de um risco: todos aparecem, na ordem da tabela. (ADRs 0017, 0210)

### Dia a dia

- **RN-34. Hoje.** Mostra o treino do dia com os blocos (corrida em primeiro, outra atividade resumida) e os 3 dias antes e depois. Dia livre: "Dia de descanso". Antes do início: quando começa e o primeiro treino. O dia vira à meia-noite do aparelho, inclusive com o app aberto. (ADRs 0043, 0065, 0067, 0068)
- **RN-35. Situações do treino.** Previsto (hoje e futuro), feito, não feito e **pendente** (o dia passou sem resposta). **Pendente nunca vira "não feito" sozinho.** (ADRs 0049, 0213, ADR 0237)
- **RN-36. Marcar.** Treino de hoje ou passado pode ser marcado como feito e desmarcado, sem limite de dias. Treino futuro não: para adiantar, traz-se para hoje (RN-44). "Feito" é só a situação, sem distância, tempo nem pace. (ADR 0025)
- **RN-37. Pendentes.** O Hoje oferece resolver os pendentes dos **últimos 7 dias** com "feito" ou "não feito", num lugar só, sem bloquear o treino de hoje e sem janela que interrompe. Mais antigos ficam no detalhe. Pendente com mais de 7 dias **conta como não feito nos cálculos**, sem mudar de situação. (ADRs 0049, 0111; ADR 0237)
- **RN-38. Volume feito.** Soma da distância **prevista** dos treinos marcados como feitos. O app não finge saber o que foi corrido. (**nova**; o ADR 0083 usaria o Strava)
- **RN-39. Virada da semana.** Na primeira abertura da semana nova, o app oferece os pendentes e detalha a próxima. Então vale **uma regra de proteção**: o longão da semana não passa em mais de 10% (ou 0,5 km) a maior corrida feita nos **últimos 28 dias**. (prática; ADR 0237)
  - Conta como feita a corrida marcada e a pendente de até 7 dias. Nos primeiros 28 dias do plano, conta também o longão inicial da RN-15.
  - Se o longão previsto passar, ele baixa ao limite, `M` acompanha, e o resto do plano é esticado de novo até a data (RN-19). Se surgir RK-1, avisa.
  - Corrida e caminhada: com menos da metade das corridas da semana feitas, a etapa se repete.
  - Tudo feito: nada muda e nada é avisado. Se mudou: o app mostra o antes, o depois e o motivo, registra (RN-49) e permite desfazer.
  - Mudar uma marcação da semana anterior refaz a conta, se o longão desta semana ainda não aconteceu.
  - Semanas que passaram inteiras com o app fechado, sem detalhe, não ganham treinos depois; aparecem com 0 feito.
- **RN-40. Volta depois de parar.** Pelos dias desde a última corrida feita: 7 a 13, a semana fica sem qualidade; 14 a 27, sem qualidade e longão a 70% da maior dos últimos 28 dias; 28 ou mais, o app propõe **Mudar o plano** com corrida mais longa igual a 0 e, até lá, só mostra leves de 3 km ou a etapa 5. (prática de retorno gradual; faixas **(e)**)
- **RN-41. Fim do plano.** No dia seguinte ao objetivo, o plano fica **concluído**: o app não prescreve mais nada, mantém o histórico e oferece um plano novo com as respostas preenchidas. (**nova**)

### Replanejar

Replanejar é o foco do app e não pode esperar a IA. Quatro mudanças, com a mesma regra por trás. (ADR 0236)

- **RN-42. Regras comuns.**
  1. Muda só de hoje em diante. Dia passado e treino feito não mudam. (crit. 6.6)
  2. **Nada muda antes de a pessoa ver o antes e o depois de todos os dias afetados e confirmar.** Se só o próprio treino muda, basta confirmar.
  3. O plano se reorganiza mexendo no menor número de treinos: valem as RN-23 e RN-24. Conflito resolve-se nesta ordem: muda a atividade de perna de dia; a qualidade vira leve com a mesma distância; o longão fica.
  4. **Treino perdido não é compensado.** Nenhuma corrida cresce para repor outra.
  5. As semanas seguintes só mudam pela RN-39.
- **RN-43. "Não vou fazer"** (hoje ou futuro) ou **"não fiz"** (pendente). O treino fica não feito.
  - Leve, corrida e caminhada ou outra atividade: nada mais muda.
  - Longão ou qualidade: se ainda houver uma leve na semana num dia que respeite as regras, o app oferece passar o treino para o primeiro desses dias, no lugar da leve. A pessoa escolhe entre passar e só tirar.
- **RN-44. "Fazer em outro dia".** De hoje até 7 dias depois da data original, dentro das semanas detalhadas. Dias que geram conflito aparecem como tais antes da escolha.
  - Dia sem corrida: o treino muda. Dia com corrida: os dois trocam de lugar; se o dia original já passou, a leve do destino sai, e puxado não pode ser destino.
  - Para outra semana: o treino entra no lugar de uma leve de lá, e o número de corridas daquela semana não aumenta.
  - Pendente pode ser refeito assim; o dia original fica não feito.
  - O treino do objetivo não muda por aqui, só pela RN-46.
- **RN-45. "Semana mais leve".** Corridas de hoje até domingo a 70% (mínimo 2 km); qualidade vira leve; na corrida e caminhada, usa a etapa anterior. Dias e outras atividades não mudam. Uma vez por semana. Indisponível se não resta corrida ou na semana do objetivo. (parte do ADR 0059; 70% **(e)**)
- **RN-46. "Mudar o plano".** Abre as respostas do setup preenchidas, e a pessoa muda o que quiser. Antes de confirmar, vê o que muda em data, semanas, pico e semana atual. Vale de hoje; se já há treino de hoje marcado, de amanhã. Passado e marcações ficam.
  - **Só a data do objetivo mudou:** o plano continua de onde está. A semana atual não muda, e o resto é esticado ou encurtado (RN-19), com RK-1 se for o caso. (ADR 0060)
  - **Mudou outra coisa:** plano novo, semana 1 a partir daí. A corrida mais longa vem preenchida com a maior marcada como feita nos últimos 28 dias, sem o teto da RN-15, e pode ser corrigida.
- **RN-47. Desfazer.** Só a mudança mais recente, inclusive a automática da RN-39, com confirmação e sem refazer. Deixa de valer quando um treino afetado é marcado ou um dia afetado passa. Marcar feito um treino cujo "não feito" gerou a mudança mais recente a desfaz junto. (ADRs 0026, 0047, 0182; limite **novo**)

### Abas e dados

- **RN-48. Piu.** Diz com clareza que a conversa ainda não existe e leva ao que já funciona: semana mais leve, mudar o plano e mudar um treino. **Sem campo de mensagem, sem resposta simulada e sem data prometida.** (ADR 0231)
- **RN-49. Notificações.** É o registro do que mudou no plano: o quê, quando, por quê, antes e depois, do mais novo ao mais antigo, e o desfazer da mais recente. Sem não lidas, porque a própria pessoa fez ou viu a mudança. Vazia, diz o que vai aparecer ali. Sem mensagem de semana nova, feedback ou proposta. (crit. 6.7, ADRs 0007, 0047)
- **RN-50. Perfil.** Mostra nível, idade, corridas e outras atividades por semana e tempo recente, com o caminho para "Mudar o plano"; o aviso de que não substitui orientação profissional; e a RN-51. Sem nome, e-mail, Strava nem "Sair". O objetivo fica no Plano. (ADRs 0094, 0098, 0220)
- **RN-51. Apagar.** A pessoa apaga tudo pelo Perfil, com confirmação que diz que não tem volta. O app volta ao setup vazio. (requisito 8 de Segurança; adianta parte do ADR 0030)
- **RN-52. Só no aparelho.** Nenhum dado sai do celular. O Perfil diz isso e que desinstalar ou trocar de aparelho apaga o plano. (ADR 0231)
- **RN-53. Plano.** Mostra o objetivo com data e meta, as fases, a semana atual por dia, as anteriores e as próximas, com volume previsto e feito, e dá acesso à semana mais leve e a mudar o plano. (ADRs 0081, 0083)

## Critérios de aceitação

**Setup e geração**

- **CA-01.** Dado um app sem plano, quando abro, então começo o setup sem login, e-mail ou Strava, e nenhum passo pede nome, peso ou lesão.
- **CA-02.** Dado um setup pela metade, quando fecho e reabro o app, então volto ao mesmo passo com as respostas salvas.
- **CA-03.** Dado Iniciante, 5 km de corrida mais longa e "Completar 10 km" sem data, quando vejo a sugestão, então ela é de 13 semanas cheias, terminando num domingo, com o motivo.
- **CA-04.** Dado Intermediário, 5 km de corrida mais longa e 21,1 km em 8 semanas, quando informo a data, então vejo o aviso de prazo curto com uma data e uma distância alternativas, e consigo seguir sem aceitar.
- **CA-05.** Dado que segui com um risco, quando abro o Plano, então o risco aceito está registrado.
- **CA-06.** Dado que informo 5 km em 28:00 em "Melhorar o tempo", quando o plano é gerado, então todo bloco de corrida tem faixa de pace, com o leve de 6:45 a 7:35/km e o limiar de 5:50 a 6:10/km.
- **CA-07.** Dado que não informo tempo recente, quando vejo qualquer treino, então os blocos têm intensidade em palavras e nenhum pace.
- **CA-08.** Dado qualquer combinação válida de nível, corridas, atividades, objetivo, prazo e início, quando o plano é gerado, então nenhum item da RN-31 acontece.
- **CA-09.** Dado que escolho começar hoje, em qualquer dia da semana, quando o plano é gerado, então o Hoje abre com uma corrida.
- **CA-10.** Dado um Não praticante com 3 corridas, quando vejo a primeira semana cheia, então as três são 8 × (1 min correndo + 2 min caminhando), com 5 min de caminhada antes e depois.
- **CA-11.** Dado 4 corridas e 1 treino de inferiores por semana, quando vejo uma semana de carga, então inferiores não caem na véspera da qualidade nem do longão, e há 1 dia livre.
- **CA-12.** Dado um plano de 10 km com objetivo no domingo, quando vejo a última semana, então ela só tem corridas curtas, o sábado é livre e o domingo é o objetivo.
- **CA-13.** Dado que a geração falha, quando vejo a mensagem, então minhas respostas continuam lá e posso tentar de novo ou voltar ao resumo.

**Dia a dia**

- **CA-14.** Dado o treino de hoje, quando marco como feito, então a situação e o volume feito da semana mudam na hora e continuam assim depois de fechar o app; ao desmarcar, tudo volta.
- **CA-15.** Dado um treino de amanhã, quando abro o detalhe, então não consigo marcá-lo como feito e consigo trazê-lo para hoje.
- **CA-16.** Dado que ontem passou sem marcação, quando abro o app, então o treino está pendente, o plano não mudou e respondo "feito" ou "não feito" sem sair do Hoje.
- **CA-17.** Dado que perdi dois longões seguidos e respondi "não fiz", quando a semana vira, então o próximo longão não passa em mais de 10% (ou 0,5 km) a maior corrida feita em 28 dias, e vejo o antes, o depois e o motivo.
- **CA-18.** Dado que fiz tudo, quando a semana vira, então a próxima ganha detalhe e nenhum aviso de mudança aparece.
- **CA-19.** Dado que fiquei 30 dias sem abrir o app, quando volto, então ele propõe recomeçar do meu ponto atual e não mostra o longão que estava previsto.
- **CA-20.** Dado o app aberto à meia-noite, quando o dia vira, então o Hoje mostra o dia novo.
- **CA-21.** Dado o dia seguinte ao objetivo, quando abro o app, então o plano está concluído e posso criar outro com as respostas preenchidas.

**Replanejar**

- **CA-22.** Dado um longão no domingo e o plano de 4 corridas, quando o passo para sexta, então vejo o que muda nos outros dias antes de confirmar, e não sobram puxados em dias seguidos.
- **CA-23.** Dado que digo "não vou fazer" numa leve, quando confirmo, então ela fica não feita e nenhum outro treino muda.
- **CA-24.** Dado que digo "não vou fazer" na qualidade de quarta com uma leve na sexta e o longão no domingo, quando vejo a proposta, então posso passar a qualidade para sexta ou só tirá-la.
- **CA-25.** Dado que peço semana mais leve na quarta, quando confirmo, então as corridas de quarta a domingo ficam a 70%, sem qualidade, segunda e terça não mudam e não consigo pedir de novo nesta semana.
- **CA-26.** Dado um plano com data, quando adio só o objetivo, então a semana atual não muda e o pico passa para perto da nova data.
- **CA-27.** Dado que mudo de 4 para 3 corridas, quando confirmo, então o plano novo começa hoje (ou amanhã, se hoje já tem marcação) e os dias passados continuam com as marcações.
- **CA-28.** Dada uma mudança confirmada, quando desfaço e confirmo, então o plano volta exatamente ao que era; se um treino afetado já foi marcado, desfazer não está disponível.
- **CA-29.** Dado que cancelo na tela do antes e depois, quando volto, então nada mudou e nada foi registrado.

**Abas e dados**

- **CA-30.** Dada a aba Piu, quando abro, então entendo que a conversa ainda não existe e chego a uma mudança de plano que funciona, sem campo de mensagem.
- **CA-31.** Dada a aba Notificações, quando mudei o plano, então vejo o registro com antes e depois; sem mudança, vejo o que vai aparecer ali.
- **CA-32.** Dado o Perfil, quando apago meus dados e confirmo, então o app volta ao setup sem nenhuma resposta, inclusive depois de fechar e reabrir.
- **CA-33.** Dado o celular em modo avião, quando uso qualquer fluxo desta entrega, então tudo funciona.

## Valores de referência para os testes

**Semanas cheias sugeridas / limite do aviso de prazo curto**, com 3 corridas e "Completar" (0 = não avisa):

| Nível, corrida mais longa | 3 km | 5 km | 10 km | 21,1 km | 42,2 km |
|---|---|---|---|---|---|
| Não praticante | 9 / 9 | 13 / 12 | 25 / 24 | 37 / 35 | 44 / 43, RK-2 |
| Iniciante, 0 | 5 / 5 | 9 / 8 | 21 / 20 | 33 / 31 | 40 / 39, RK-2 |
| Iniciante, 5 km | 4 / 0 | 4 / 0 | 13 / 12 | 25 / 24 | 33 / 31, RK-2 |
| Intermediário, 8 km | 4 / 0 | 4 / 0 | 5 / 4 | 17 / 16 | 26 / 25 |
| Avançado, 12 km | 4 / 0 | 4 / 0 | 4 / 0 | 9 / 8 | 19 / 18 |

**Plano A.** Não praticante, 3 corridas, completar 5 km sem data, início seg 04/01/2027: 13 semanas, até dom 04/04/2027. Etapas 1 a 9; depois longão/leves/volume 4/2,5/9; 4,5/3/10,5; 5/3,5/12; e a semana do objetivo com leves de 2 km.

**Plano B.** Intermediário, 8 km de corrida mais longa, 4 corridas, melhorar o tempo em 10 km até dom 14/03/2027, 5 km em 28:00, início qua 06/01/2027. Meta sugerida: 56:50 (previsto hoje: 58:23).

| Semana | De | Fase | Tipo | Longão | Leves | Volume | Qualidade |
|---|---|---|---|---|---|---|---|
| 1 | 06/01 | base | entrada | – | 5 | 15 | – (qua, sex e dom) |
| 2 | 11/01 | base | carga | 8 | 5 | 23 | – |
| 3 | 18/01 | base | carga | 8,5 | 5,5 | 25 | progressivo |
| 4 | 25/01 | base | carga | 9 | 6 | 27 | progressivo |
| 5 | 01/02 | construção | descarga | 6 | 4,5 | 19,5 | – |
| 6 | 08/02 | construção | carga | 9,5 | 6 | 27,5 | limiar, 3 × 1 km |
| 7 | 15/02 | construção | carga | 10 | 6,5 | 29,5 | limiar, 3 × 1 km |
| 8 | 22/02 | específica | carga | 11 | 7 | 32 | intervalado, 3 × 800 m |
| 9 | 01/03 | específica | carga | 12 | 7,5 | 34,5 | limiar, 3 × 1 km |
| 10 | 08/03 | polimento | objetivo | 10 km no domingo | 5 | 15 + 10 | ritmo do objetivo, 2 × 1 km |

As regras de progressão foram conferidas num protótipo descartável com cerca de 660 mil combinações de nível, corridas, corrida mais longa, objetivo e prazo: nenhuma passou do passo do longão nem ficou com corrida abaixo de 2 km. Isso prova que os números são coerentes entre si, não que são ideais para uma pessoa real.

## Contradições encontradas

| # | O que se contradiz | Vale |
|---|---|---|
| C1 | `concepcao.md` tem 4 níveis; o ADR 0204 tem 3, com limites diferentes e um vão entre 5 e 10 km | **4 níveis** (RN-03). O ADR 0204 diz que seus números são provisórios, e juntar quem nunca correu com quem já corre daria o plano errado a um dos dois. ADR 0233 |
| C2 | ADR 0043: a primeira semana pode ser parcial. ADR 0044: a semana começa no dia de início, então nunca seria | **ADR 0043**, de segunda a domingo. As telas já mostram assim, a maioria das provas é no domingo, e o volume fica comparável com o Strava depois. ADR 0235 |
| C3 | ADR 0213: sem Strava, o pace alvo usa nível e frequência. ADRs 0021 e 0215: sem histórico não há pace | **0021 e 0215**. Pace tirado só do nível seria chute. O tempo recente cobre a falta. ADR 0234 |
| C4 | ADRs 0078 e 0085: mudar treino e semana mais leve só com a IA. Pedido: replanejar sem IA é o núcleo | **Regra local até o Piu existir**, mantendo o que o 0078 protege: os próximos dias são reavaliados. ADR 0236 |
| C5 | ADR 0213: em modo manual o plano não se ajusta por treino perdido. ADR 0107: "não fiz" marcado à mão gera ajuste | **Os dois**: o silêncio não ajusta na hora; a resposta e a virada da semana, sim. ADR 0237 |
| C6 | ADR 0215: nome e peso obrigatórios. Segurança: campo sem uso não existe | **Não pedir.** ADR 0234 |
| C7 | ADR 0065 tirou o lembrete do treino anterior do Hoje; o ADR 0049 pede para resolver pendentes | **Pendente aparece, feito não.** Sem Strava, é o único jeito de o plano saber o que houve |
| C8 | ADR 0198 avisa "dias com duas" acima de 7 atividades | Com o dia livre da RN-24, o aviso vale **a partir de 7** |

## Fora desta entrega

| O que | O que a pessoa vê no lugar |
|---|---|
| Conversa com o Piu, texto livre, "Outro" objetivo | aba honesta com as mudanças que funcionam |
| Mudar distância ou tipo de um treino; pedido com motivo ("vou viajar quinta e sexta") | mover ou tirar um treino por vez; semana mais leve |
| Propostas, sugestões e feedback "Como foi?" (texto que nada usaria hoje) | nada; o campo não aparece |
| Strava, ajuste por carga extra, distância e tempo realizados | marcação à mão |
| Corrigir a divisão da musculação feita (não muda nenhuma regra agora) | mover a atividade de dia |
| Login, cópia de segurança, segundo aparelho | aviso no Perfil |

**Critérios da concepção:** cobertos 2.3, 2.5, 2.7 a 2.9, 3.1 a 3.5, 3.7, 3.9, 4.1, 4.4, 6.2, 6.4, 6.6 e 6.7; em parte 2.1, 2.2, 2.4, 2.6, 4.6, 6.1, 6.3 e 6.5. O risco (3.6) aparece no setup, e não em Notificações, porque o plano local não cria risco novo. O resto depende de login, Strava ou IA.

## Depois desta entrega

- **Preferência de dia do longão** e de dias sem treino. É a primeira que eu traria: quem prefere sábado vai mover o longão toda semana.
- Vários dias sem treinar de uma vez (viagem).
- Piu: motivo em texto livre, mudança de treino sob medida, objetivo "Outro", lesões e feedback como contexto.
- Recuperação guiada depois do objetivo.
- Pace também em "Completar" e "Sem objetivo", se o uso pedir.

## Para as próximas etapas

- **UX:** nível, corrida mais longa e idade são poucos campos; a divisão em passos do ADR 0215 pode mudar. Os textos "às 22h", "Piu" como autor de regra local e "Replanejar com o Piu" não valem agora.
- **Desenvolvedor:** números da geração num arquivo só de parâmetros. A RN-24 precisa procurar entre as combinações: escolher um dia por vez deixou casos sem saída no protótipo, com muitas atividades. A função que reorganiza a semana serve à geração e às RN-43 a 45; a que estica a sequência, às RN-19, 39 e 46.
- **QA:** as tabelas acima são o oráculo; a RN-31 é a lista de invariantes.

## Fontes

- [Schuster Brandt Frandsen et al., BJSM 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110), 5.200 corredores: mais lesão quando uma corrida passa em mais de 10% a maior dos últimos 30 dias, e sem relação com a variação do volume semanal. Por isso a RN-16 e a RN-39 limitam a corrida mais longa, e não o volume.
- [Bosquet et al., 2007](https://pubmed.ncbi.nlm.nih.gov/17762369/): polimento de 2 semanas com corte de 41 a 60% do volume, sem mexer em intensidade nem frequência (RN-20).
- [Couch to 5K, NHS](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan): 9 semanas, 3 corridas, dia de descanso entre elas (RN-22). As etapas são minhas, no mesmo formato.
- [Jack Daniels, citado na Canadian Running](https://runningmagazine.ca/?p=99607): longão de até 30% do volume e 150 min. Com 5 corridas ou mais, a RN-15 fica abaixo de 30%; com 4 ou menos, passa (34% com 4, 43% com 3), porque há poucas sessões para dividir. Quem protege nesse caso é o passo de 10%.
- Riegel (expoente 1,06), doses de limiar e intervalado e faixas de pace: conhecimento corrente de treinamento, sem conferência em fonte nesta etapa.

VEREDITO: aprovado
