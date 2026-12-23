# 1. Produto: Meu plano no celular

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos

## Rodada 3

Última rodada. Entra a P-130 e o que é barato e sem risco. As regras mudaram no próprio texto: RN-09, 15, 32, 39, 40, 41 e 44; CA-34 (precisado) e CA-42 (novo). Nenhum ADR: é precisão dos ADRs 0235 e 0237.

**P-130, a regra nova.** Corrida marcada só levanta o teto do longão inicial se **ainda estiver nos 28 dias quando os longões voltarem**, e não quando o plano é montado. É a janela da RN-39, contada do dia certo.

- **Efeito:** depois da maratona, o longão volta em 6, 12 ou 18 km, no lugar de 26, 30 ou 32. Os números exatos para os testes estão no **Plano C**.
- **Prazo (RN-09):** sai do longão menor e cresce. Maratona depois de maratona vai de 7 para 33, 21 ou 16 semanas cheias.
- **Avisos (RK-1):** a regra não muda, mas quem escolher uma data curta passa a ser avisado. Antes não era, porque o plano já partia do pico.
- **Mudar a idade:** na segunda em que os longões voltam, quem muda e quem não muda recebem o mesmo longão. Era a contradição que o QA achou.
- **Recuperação:** o número de semanas não muda. As leves acompanham o longão inicial, e só as do Iniciante depois da maratona caem, de 5 para 4 km.
- **Não mexe em:** primeiro plano (não há corrida marcada) e plano depois de objetivo até 10 km, em que o pico foi uma semana antes e continua na janela.
- **Fica como está:** o Avançado que faz 17 km na meia volta em 17. Está abaixo do teto do nível, e é o que o app aceita dele no primeiro plano.
- **Descartei** usar só a maior corrida da recuperação (5 a 7,5 km): o Intermediário levaria uns 8 meses até a próxima maratona. E descartei os 70% da RN-40: o Iniciante ainda voltaria com 18 km depois de três semanas de leves de 5.

| Pendência | Decisão | Onde |
|---|---|---|
| P-121 | confirmada: com 70% abaixo de 3 km, o Iniciante parte da etapa 5. É a mais leve das duas, e dá para corrigir o número | RN-40 |
| P-122 | confirmada: a semana de volta ou de recuperação não recebe o treino puxado, e o dia aparece com o motivo | RN-44 |
| P-131 | **entra**: é só layout, e esconde a ação principal de quem usa letra grande | UX-08 |
| P-133 | **entra**: o aviso já tem a data, falta dizê-la no texto | RK-7 |
| P-132 | depois: o resumo guardado do treino não tem os minutos correndo, e incluir mexe nos dados salvos. A frase acima da lista está certa | – |
| P-134 | depois: a mesma medida serve a toda mudança de data e ao registro. Os dias que mudam aparecem certos | – |

**O QA prova:** o Plano C inteiro; e, para todo nível e par de objetivos, o primeiro longão depois da recuperação não passa do maior entre o teto do nível e a maior corrida marcada nos 28 dias antes daquela segunda.

**Para o Desenvolvedor:** muda só a corrida que entra no teto. A corrida informada, que vem preenchida e de onde parte o Não praticante, continua sendo a maior dos 28 dias até hoje: trocar as duas mandaria um Não praticante de volta às etapas depois da maratona.

## Rodada 2

Rodada de correção. As regras mudaram no próprio texto; aqui ficam o que mudou, o que entra e o que o QA prova.

- **RN alteradas:** 05, 09, 10, 14, 15, 17, 18, 20, 21, 25, 27, 31, 32, 33, 36, 39 a 43, 45, 46, 48, 49 e 51 a 53.
- **CA alterados:** 17, 26, 30 e 31. **CA novos:** 34 a 41.
- **Não mudam:** a tabela de prazos e os planos A e B, que são primeiros planos. Nenhum ADR: são precisões do que os ADRs 0235 a 0238 já decidem.

**As que abriram a rodada**

| Pendência | Decisão | Onde | O QA prova |
|---|---|---|---|
| P-70 | O treino do objetivo não conta como corrida mais longa. O longão inicial tem teto: o do nível ou, com corrida marcada no app, o pico do objetivo novo. Depois do objetivo feito, 1 a 3 semanas só de leves curtas | RN-15, 18, 41, 46; CA-34 | o exemplo da RN-41; e, para todo nível, objetivo concluído e objetivo novo, nenhum longão inicial acima do teto da RN-15 e nenhum longão ou qualidade na recuperação |
| P-71 | A proteção vale para todos os longões previstos da semana. Não feito não serve de referência no RK-7 | RN-39, RK-7; CA-17, CA-35 | 8 km na segunda e 13 no domingo, com 8 de maior feita: domingo em 8,5, leves e qualidade em 5,5, com aviso |
| P-72 | A prévia mostra todo dia detalhado que muda, nesta semana e na próxima | RN-42.2, RN-46; CA-36 | se a prévia tem um dia até domingo, nenhum texto diz que a semana não muda, e o dia aparece |
| P-73 | As semanas anteriores incluem as de planos trocados e concluídos | RN-46, RN-53; CA-37 | depois do plano novo, todo treino marcado é alcançável pelo Plano e pode ser desmarcado |
| P-74 | O aviso vale enquanto o plano está como ele diz, e some inteiro | RN-39; CA-38 | todo dia e distância que o aviso cita estão no plano; mover, tirar, data nova e plano novo o tiram |
| P-75 | Nenhuma mudança devolve o que a pausa tirou | RN-40; CA-39 | com 7 dias ou mais sem correr, data nova não traz qualidade; com 28, só leves de 3 km; plano novo com 15 dias parado parte de 70% |
| P-90 | O app diz que não envia os dados e que a cópia de segurança do aparelho pode incluí-los. Não diz "só" nem "nada sai" | RN-51, RN-52; CA-40 | nenhuma tela traz as duas frases antigas nem outra promessa absoluta |

Ao precisar as regras, achei no código duas brechas da mesma família. Li, não executei:

- **P-70:** em "Mudar o plano" nos primeiros 28 dias, o número informado no setup levanta o teto do nível. Um Avançado que informou 30 km parte de 18 no primeiro plano e de 30 ao mudar só a idade (`respostasParaMudar`).
- **P-75:** um plano novo zera a pausa, porque os dias sem correr contam do início dele. Com 20 dias parado, o longão volta inteiro.

**Baixas de Produto**

| Pendência | Decisão | Onde | O QA prova |
|---|---|---|---|
| P-01 | confirmada | RN-48, 49; CA-30, 31 | três abas, nada sobre o Piu, registro aberto pelo Plano |
| P-02 | confirmada | RN-46 | mudar a idade antes do início não antecipa o plano |
| P-03 | confirmada | RN-40 | sem nada marcado, a pausa conta do início do plano |
| P-04 | confirmada | RN-43 | leve tirada na segunda volta na terça, mesmo depois de outra mudança |
| P-05 | confirmada | RN-33 | o botão tira 1 da mais frequente; no empate, a última da lista |
| P-07 | confirmada | RN-46 | na etapa 6, de 3 para 4 corridas, o plano novo começa na 6 |
| P-08 | confirmada | RN-10, 27 | 5 km em 70 min gera plano, com o leve em palavras |
| P-09 | confirmada | RN-14, 20 | início no sábado e objetivo no domingo: 2 km leves e nada mais |
| P-10 | confirmada | RN-20, 31 | objetivo em 15/03/2027: domingo, 14/03, livre |
| P-11 | confirmada | RN-20, 40 | parou na etapa 2 por 28 dias: volta na 2, não na 5 |
| P-12 | confirmada | RN-09 | Não praticante, 2 corridas, 42,2 km: último domingo dentro de 52 semanas, com RK-1 |
| P-13 | confirmada | RK-5 | Intermediário, 3 semanas, meta 5% melhor: avisa |
| P-14 | confirmada | RN-45 | etapa 1 mais leve: 5 repetições |
| P-15 | confirmada, com a P-72 | RN-46; CA-26, 36 | objetivo que entra, sai ou chega a 3 dias desta semana |
| P-16 | confirmada | RN-36 | marcar como feito um treino cujo dia já tem outra corrida é recusado |
| P-81 | **mudou:** a etapa mais leve tem menos minutos correndo e não dura mais | RN-45 | nas 9 etapas, nenhum treino aliviado corre mais nem dura mais que antes |
| P-83 | confirmada: vale o teto do nível, e a RN-18 deixa de prometer o contrário | RN-15, 18 | Avançado com 30 km informados parte de 18, no primeiro plano e ao mudar a idade |
| P-84 | **mudou:** sem o que marcar, "Corri e não marquei" leva a informar a corrida mais longa | RN-40; CA-41 | 30 dias com o app fechado, 10 km informados: o plano novo parte de 10, e o aviso sai |
| Idade (Segurança) | continua exata: o app não envia nada hoje, e trocar agora mexe no setup, no Perfil e nos dados guardados. Vira faixa antes do login | RN-05 | nada nesta rodada |

**Baixas do Desenvolvedor**

| Pendência | Quando | Por quê | O QA prova |
|---|---|---|---|
| P-76 | **entra** | dá dois longões em dias seguidos (RN-42.3) | longão no domingo do plano antigo, feito ou sem resposta: levar outro longão para a segunda do plano novo avisa (RK-7), e o encaixe automático não a oferece |
| P-79 | **entra** | é o gesto principal de replanejar | dois toques de 80 a 400 ms deixam a folha aberta |
| P-91 | **entra** | "Apagar tudo" tem de apagar | os dois casos da pendência: nada no disco, nada ao reabrir |
| P-92 | **entra** | derruba o app | `__proto__`, `constructor` e origem inexistente abrem a tela |
| P-93 | **entra** | uma linha e uma tela, na mesma área da P-92 | endereço errado volta ao Hoje, e `/_sitemap` não lista nada |
| P-94, P-95 | **entram**, só em "Como rodar no iPhone" | evitam expor o plano e achar que ele sumiu | o texto diz: rede de confiança, nunca `--tunnel`, sempre o mesmo computador |
| P-97, licença da Barlow | **entra** | a fonte já vai no repositório público | a licença está junto da fonte e do protótipo |
| P-77 | depois | só com o relógio 28 dias ou mais adiantado. **Quem for testar mudando o relógio do iPhone não deve usar o plano de verdade** | – |
| P-78 | depois | raro, e o aviso não bloqueia | – |
| P-82 | depois | há caminho: desmarcar no detalhe e responder "Não fiz" | – |
| P-64, P-96 | depois, num `chore` | não chegam a quem usa | – |
| P-97, o resto | antes do primeiro app instalado | hoje não há app instalado | – |

**Para UX:** o texto da RN-52; "A semana atual não muda", que só vale às vezes (P-72); como separar as semanas por plano (P-73); o caminho da P-84; "você volta uma etapa", que pode ser mais de uma (P-81, junto da P-80); e o nome da semana de recuperação depois do objetivo.

### Decisões para o usuário

- **O plano pode ir para o seu iCloud?** Com o Expo Go, provavelmente já vai (P-90). Recomendo deixar, como Segurança: enquanto o app for só seu, pode ser a única cópia. Para impedir, desligue o Expo Go em Ajustes, no Backup do iCloud. O texto novo vale nos dois casos.

## Escopo

A pessoa responde o setup, recebe um plano, vê o treino de hoje, o plano inteiro e o detalhe de cada treino, marca o que fez e **muda o plano quando a vida muda**. Tudo por regra determinística, com os dados guardados no aparelho.

**Origem das regras:** ADR ou critério (`crit.`), **prática** (treinamento de corrida, fontes no fim) ou **nova** (escolha desta etapa, com o motivo). Número marcado com **(e)** é escolha minha: vale como ponto de partida, pode mudar com o uso e deve ficar num só lugar do motor de regras.

**Vocabulário:** *puxado* = longão, treino de qualidade ou dia do objetivo. *Qualidade* = progressivo, limiar, intervalado ou ritmo do objetivo. *Perna* = atividade que pesa nas pernas (RN-06). *Semana de carga* = semana normal, que não é de entrada, recuperação (RN-41), descarga nem polimento.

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
- **RN-05.** Idade de 10 a 100 anos, com erro no campo fora disso. Menos de 18 ou 60 ou mais: **ciclo curto** (RN-17) e no máximo 1 qualidade por semana. A regra só usa a faixa; trocar a idade exata por ela fica para antes do login. (ADR 0042; efeito **(e)**)
- **RN-06.** Corridas por semana: 1 a 7. Outras atividades, de 0 a 7 cada, de uma lista fixa: musculação (dividida em superiores e inferiores, cuja soma é o total), natação, ciclismo, funcional, esporte com bola, ioga ou pilates. Contam como **perna**: inferiores, ciclismo, funcional e esporte com bola. Treino de força que inclui perna conta como inferiores. Soma máxima de 14 por semana. (ADRs 0097, 0137, 0198; lista, classe e teto são **novos**: sem o peso de cada tipo, o dado não teria uso)
- **RN-07.** Três objetivos: **completar uma distância**, **melhorar o tempo numa distância** e **sem objetivo definido**. "Outro" não aparece, porque depende da conversa com o Piu. (ADRs 0103 e 0214, ADR 0234)
- **RN-08.** Distância de 1 a 100 km, com uma casa decimal (vírgula ou ponto). Data do objetivo: do dia seguinte ao início até 52 semanas depois. Em "Melhorar o tempo", a data é obrigatória. (ADRs 0016, 0043; limites **(e)**)
- **RN-09.** Em "Completar", sem data, o app sugere o prazo e a pessoa aceita ou troca. Conta: semanas cheias até o longão de pico (RN-18) no passo máximo (RN-16), com descargas e polimento, **mínimo de 4**, mais as semanas cheias de recuperação, se houver (RN-41). A data é o **domingo** da última semana. Se passar do limite da RN-08, é o último domingo dentro dele, com o RK-1 e a distância que cabe. O texto diz de onde saiu (nível, longão inicial da RN-15 e corridas por semana). Depois de um objetivo longo, esse longão é menor que o de antes dele, e o prazo cresce (Plano C). (ADR 0104)
- **RN-10.** Em "Melhorar o tempo", a pessoa pode informar um **tempo recente** (últimos 3 meses): distância de 1,5 a 42,2 km e tempo, com pace entre 2:30 e 15:00/km. (**nova**, ADR 0234: sem Strava, é a única forma de o treino ter pace)
  - Com ele, o app calcula o tempo previsto na distância do objetivo, `T × (D / d)^1,06`, e sugere a **meta**: ganho de 0,4% (Não praticante e Iniciante), 0,3% (Intermediário) ou 0,2% (Avançado) por semana cheia, até 8%, 6% e 4% **(e)**, arredondada para 10 s. A pessoa aceita ou troca. Se o objetivo tem mais de 3 vezes a distância do tempo recente, o app diz que a previsão é menos precisa. Meta sugerida fora de 2:30 a 15:00/km não aparece.
  - Sem ele, não há meta nem pace: o plano usa intensidade em palavras. (ADRs 0021, 0216)
- **RN-11.** Início: hoje, um dos próximos 5 dias ou outra data até 60 dias à frente **(e)**. Se a data já passou quando o plano é gerado, começa hoje. (ADRs 0043, 0102)
- **RN-12.** Antes de gerar, a pessoa vê o resumo e edita qualquer item. Editar um item refaz as sugestões não alteradas à mão e os riscos. O resumo diz, uma vez, que o plano **não substitui orientação médica ou profissional**. (crit. 2.9, ADRs 0013 e 0017)
- **RN-13.** Ao gerar, o plano fica ativo e o app abre o Hoje. Se falhar, as respostas continuam salvas e dá para tentar de novo ou voltar ao resumo. (ADR 0102, crit. 3.9)

### Geração do plano

As decisões estão no ADR 0235. Distâncias em passos de 0,5 km: o cálculo de `M` vai ao mais próximo (meio para cima), e toda redução e todo limite vão para baixo. Nas fórmulas, `arredonda` é ao inteiro mais próximo (meio para cima) e `i` conta de 0.

- **RN-14. Semana.** Segunda a domingo. A primeira pode ser parcial, a **semana de entrada**, e conta como semana 1. (ADR 0043; ver contradição C2)
  - O **dia de início sempre tem corrida**. Se ele é a véspera do objetivo, são 2 km leves, e nada mais no dia. (**nova**: quem escolhe "hoje" espera um treino hoje)
  - Entrada com `d` dias: `k = arredonda(corridas × d / 7)`, mínimo 1, nas posições `arredonda(i × (d − 1) / (k − 1))` a partir do início (com `k` = 1, só o dia de início). Só leves, na distância leve inicial. Outras atividades na mesma proporção.
  - Início na segunda: a semana 1 já é de carga, com os dias da mesma fórmula, e o domingo é o longão. Com 1 corrida, ela fica no dia de início.
- **RN-15. Ponto de partida.** Longão inicial `L0` = corrida mais longa recente, no mínimo 3 km e no máximo o **teto do nível**: 6 (Não praticante e Iniciante), 12 (Intermediário) ou 18 km (Avançado). Corrida leve `M` = 65% do longão da semana, mínimo 2 km, máximo 5, 8 ou 11 km. Volume da semana = longão + (corridas − 1) × `M`. **(e)** Exemplos de primeira semana cheia: Iniciante com 4 km e 3 corridas, 9 km; Intermediário com 8 km e 4 corridas, 23 km; Avançado com 12 km e 5 corridas, 44 km.
  - **O número informado nunca passa do teto do nível**, no primeiro plano nem ao mudar o plano. Uma corrida de 30 km no mês não é base para 30 km toda semana. O Avançado que informa 30 km parte de 18.
  - **Corrida marcada no app levanta o teto, até o pico do objetivo novo** (RN-18) ou, sem objetivo definido, até o teto da RN-29. Vale no plano que vem depois de outro (RN-41 e RN-46): `L0 = min(informada, max(teto do nível, min(maior marcada, pico novo)))`. Intermediário com 30 km marcados e sem objetivo recente: completar 10 km, 12; completar 21,1 km, 17; sem objetivo, 14.
  - **Só levanta o teto a corrida que ainda estiver nos 28 dias quando os longões voltarem.** A `maior marcada` é a dos 28 dias até hoje ou, com um objetivo ainda no prazo de recuperação (RN-41), a dos 28 dias antes da primeira segunda-feira depois dele. (**nova**: é a janela da RN-39 contada do dia em que o longão volta; a corrida de sete semanas antes não o sustenta)
  - **O treino do objetivo não conta como corrida mais longa** em nenhuma regra (RN-39, 40 e 46). Conta no volume feito e nos dias sem correr. (**nova**: a prova é a exceção, não a base)
- **RN-16. Progressão.** A cada semana de carga, o longão sobe no máximo **10%** sobre o maior até ali, arredondado para baixo, ou 0,5 km quando 10% for menos que isso. `M` acompanha e sobe no máximo 0,5 km por semana de carga. (prática: o risco sobe quando uma corrida passa em mais de 10% a maior dos últimos 30 dias)
- **RN-17. Descarga.** Toda 4ª semana (a 3ª no ciclo curto): longão a 70% e leves a 80% da semana anterior, sem qualidade. A semana seguinte retoma de onde a carga parou. Descarga que cairia logo antes do polimento vira semana de carga. A contagem começa na primeira semana cheia de corrida contínua, depois das de recuperação (RN-41). (prática; percentuais **(e)**)
- **RN-18. Longão de pico.** (prática; fórmulas **(e)**)
  - Completar: a própria distância até 8 km; acima, 8 km + 70% do que passar de 8.
  - Melhorar o tempo: distância + 5 km até 10 km; acima, 15 km + 50% do que passar de 10; nunca menos que o de completar.
  - Tetos: 32 km; 2h30 para objetivo até 30 km e 3h30 acima, pelo pace estimado (RN-28).
  - Se o longão inicial da RN-15 já é maior que o pico, ele se mantém. O plano não baixa do ponto de partida, que pode ser menor que a maior corrida da pessoa.
- **RN-19. Prazo com folga.** Se há mais semanas de carga que passos, a sequência é esticada repetindo distâncias: na semana de carga `i` de `n`, usa-se o passo `arredonda(i × (passos − 1) / (n − 1))`. O pico cai sempre na última semana de carga. Se há menos semanas, a sequência para onde der (RK-1). (**nova**; também atende ao ADR 0060)
- **RN-20. Polimento.** Objetivo até 10 km: 1 semana; até 30 km: 2; acima: 3, contando a do objetivo. Se ele cai de segunda a quarta, soma mais uma. (prática: 2 semanas com corte de cerca de metade do volume, sem baixar intensidade nem frequência; adaptado à distância **(e)**)
  - Semanas antes da do objetivo, em % da última semana de carga (longão / leves): 1 semana, 70/80; 2 semanas, 70/80 e 55/70; 3 semanas, 75/85, 65/80 e 50/70.
  - Semana do objetivo: só leves a 70%, máximo 8 km, nos dias da RN-23 antes do objetivo. **Véspera sempre livre**: o que cairia nela não acontece, fora a corrida do dia de início (RN-14). Sem perna nos 3 dias anteriores.
  - Objetivo na segunda: o longão do domingo antes não acontece; com 1 corrida por semana, ela passa para o sábado. De segunda a quarta, a semana anterior também perde perna nos 3 dias antes.
  - Quem ainda está na corrida e caminhada volta uma etapa no polimento, no lugar das porcentagens.
  - O dia do objetivo é um treino do tipo **Objetivo**, com a distância e a meta, se houver. O plano termina nele. (crit. 3.5)
- **RN-21. Fases.** Nas `r` semanas antes do polimento: específica = `arredonda(0,25 r)`, máximo 6; construção = `arredonda(0,35 r)`, máximo 8; base = o resto. Com `r` menor que 4, tudo é base. Com corrida e caminhada, essas semanas são a base e o resto é construção. As de recuperação (RN-41) são base, e a conta vale para as que vêm depois. Sem objetivo definido não há fases. (nomes: telas do Plano, ADR 0168; proporção **(e)**)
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
- **RN-25. Qualidade por nível.** Nunca nas 2 primeiras semanas do plano, em descarga, em recuperação (RN-41), em corrida e caminhada nem com menos de 3 corridas. O resto é leve. (ADR 0024, prática; combinação **(e)**)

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

  A faixa é cortada em 2:30 e 15:00/km. Se passa inteira do limite, o bloco fica com a intensidade em palavras: limitar a 15:00 mandaria correr mais rápido que o leve da pessoa.
- **RN-28. Estimativas.** Duração e distância estimadas aparecem como aproximadas. Pace leve estimado: 8:00 (Não praticante e Iniciante), 7:00, 6:15/km; moderado × 0,92; limiar × 0,87; forte × 0,82. Com tempo recente, o meio da faixa. Na corrida e caminhada: 8:30/km correndo e 11:00/km caminhando. **(e)**
- **RN-29. Sem objetivo definido.** Sem data final e sem polimento. O longão sobe um passo a cada 2 semanas de carga até 1,4 vez o inicial (teto de 8, 14 ou 18 km) e depois se mantém, com as descargas. A qualidade começa na 3ª semana: Não praticante e Iniciante, progressivo a cada 2 semanas de carga; os outros, progressivo, limiar e intervalado em rodízio. O app mostra as próximas 4 semanas. (ADRs 0023, 0103; números **(e)**)
- **RN-30. Detalhe progressivo.** A semana atual e a próxima têm treinos detalhados; as outras têm fase, volume e longão previstos. A próxima ganha detalhe quando a semana vira (RN-39). Nenhum texto promete detalhamento "às 22h". (ADRs 0023, 0044)

### Validação

- **RN-31. Erro de coerência.** Plano com qualquer item abaixo **nunca é salvo nem mostrado** e cai na falha da RN-13. Com o provedor local, isso é defeito. (ADR 0022)
  1. Número de corridas ou de outras atividades diferente do informado, fora das semanas de entrada, do objetivo, da anterior a um objetivo de segunda a quarta (RN-20) e das que a pessoa replanejou.
  2. Semana sem corrida; treino antes do início ou depois do objetivo; plano com data sem o treino do objetivo nela.
  3. Duas corridas no dia, mais de 2 atividades no dia ou o mesmo tipo repetido no dia.
  4. Puxados em dias seguidos; perna na véspera de puxado sem o aviso RK-6.
  5. Longão acima do passo da RN-16; corrida mais longa que o longão da semana, sem contar o objetivo.
  6. Corrida sem bloco, bloco sem distância nem duração, ou sem pace nem intensidade; soma dos blocos diferente do total; pace fora de 2:30 a 15:00/km.
  7. Replanejamento que mexe em dia passado ou em treino já feito.
  8. Longão inicial acima do teto da RN-15; longão ou qualidade em semana de recuperação (RN-41).
- **RN-32. Risco.** Avisa e **nunca bloqueia**. (ADRs 0017, 0104; limites **(e)**)

  | Risco | Quando | Alternativas |
  |---|---|---|
  | RK-1 Prazo curto | as semanas cheias até o objetivo não bastam para o longão chegar a 90% do pico de completar | mesma distância na data sugerida; maior distância inteira que cabe no prazo |
  | RK-2 Distância grande para o nível | Não praticante ou Iniciante acima de 25 km; qualquer nível acima de 42,2 km | 21,1 km, ou 42,2 km |
  | RK-3 Poucas corridas para a distância | até 2 por semana e mais de 10 km; até 3 e mais de 25 km | uma corrida a mais por semana |
  | RK-4 Pouca recuperação | 6 ou 7 corridas para Não praticante ou Iniciante; semana sem dia livre (RN-24) | uma atividade a menos |
  | RK-5 Meta de tempo agressiva | meta mais rápida que a sugerida para o prazo (RN-10), e não só que o teto do nível | a meta sugerida |
  | RK-6 Perna na véspera do longão | não há dia que evite | uma atividade de perna a menos |
  | RK-7 Mudança que pesa | depois de replanejar ou desfazer, sobra puxado seguido, perna na véspera ou longão acima do passo | outro dia da mesma semana |

  No RK-7, o passo é medido pela maior corrida feita, sem resposta há até 7 dias ou ainda prevista nos 28 dias antes do longão. **Não feita não conta.** O aviso diz de que dia é o longão, porque a semana pode ter dois.

- **RN-33.** Cada aviso diz o que é, por que importa e traz as alternativas, aplicáveis direto. Dá para seguir; a escolha fica registrada e visível no Plano. O aviso some quando o risco deixa de existir. Mais de um risco: todos aparecem, na ordem da tabela. "Uma atividade a menos" tira 1 da mais frequente na semana (no RK-6, só entre as de perna); no empate, a última da lista da RN-06; só com corridas, 1 corrida. Com 6 ou 7 corridas em Não praticante ou Iniciante, vai direto a 5. (ADRs 0017, 0210)

### Dia a dia

- **RN-34. Hoje.** Mostra o treino do dia com os blocos (corrida em primeiro, outra atividade resumida) e os 3 dias antes e depois. Dia livre: "Dia de descanso". Antes do início: quando começa e o primeiro treino. O dia vira à meia-noite do aparelho, inclusive com o app aberto. (ADRs 0043, 0065, 0067, 0068)
- **RN-35. Situações do treino.** Previsto (hoje e futuro), feito, não feito e **pendente** (o dia passou sem resposta). **Pendente nunca vira "não feito" sozinho.** (ADRs 0049, 0213, ADR 0237)
- **RN-36. Marcar.** Treino de hoje ou passado pode ser marcado como feito e desmarcado, sem limite de dias. Treino futuro não: para adiantar, traz-se para hoje (RN-44). "Feito" é só a situação, sem distância, tempo nem pace. Treino de um plano anterior também se marca, mas não muda de dia. Se o dia de um treino tirado já tem outra corrida, feita ou prevista, marcar é recusado, com o motivo. (ADR 0025)
- **RN-37. Pendentes.** O Hoje oferece resolver os pendentes dos **últimos 7 dias** com "feito" ou "não feito", num lugar só, sem bloquear o treino de hoje e sem janela que interrompe. Mais antigos ficam no detalhe. Pendente com mais de 7 dias **conta como não feito nos cálculos**, sem mudar de situação. (ADRs 0049, 0111; ADR 0237)
- **RN-38. Volume feito.** Soma da distância **prevista** dos treinos marcados como feitos. O app não finge saber o que foi corrido. (**nova**; o ADR 0083 usaria o Strava)
- **RN-39. Virada da semana.** Na primeira abertura da semana nova, o app oferece os pendentes e detalha a próxima. Então vale **uma regra de proteção**: **nenhum longão previsto da semana** passa em mais de 10% (ou 0,5 km) a maior corrida feita nos **últimos 28 dias**, contados na virada. (prática; ADR 0237)
  - Vale para todos os que ainda não aconteceram, inclusive o que veio de outra semana. Um longão só previsto não aumenta o limite do seguinte. Exemplo: maior feita de 8 km, longão de 8 km passado para segunda e outro de 13 km no domingo. Segunda fica em 8, domingo baixa para 8,5, e leves e qualidade, para 5,5.
  - Conta como feita a corrida marcada e a pendente de até 7 dias. Nos primeiros 28 dias do plano, conta também o longão inicial da RN-15, que depois de um objetivo já não se apoia em corrida fora desta janela.
  - Se algum passar, ele baixa ao limite, `M` acompanha, e o resto do plano é esticado de novo até a data (RN-19). Se surgir RK-1, avisa.
  - Corrida e caminhada: com menos da metade das corridas da semana feitas, a etapa se repete.
  - Tudo feito: nada muda e nada é avisado. Se mudou: o app mostra o antes, o depois e o motivo, registra (RN-49) e permite desfazer.
  - **O aviso vale enquanto o plano está como ele diz.** Some inteiro, nunca pela metade: com "Entendi", ao desfazer, quando um treino que ele cita muda de dia, de distância ou sai, e com data nova ou plano novo. O registro fica. Exemplo: "de 13 para 12 km" some quando a pessoa passa de 4 para 3 corridas e o longão vira 11.
  - Mudar uma marcação da semana anterior refaz a conta para os longões desta semana que ainda não aconteceram.
  - Semanas que passaram inteiras com o app fechado, sem detalhe, não ganham treinos depois; aparecem com 0 feito.
- **RN-40. Volta depois de parar.** Pelos dias desde a última corrida feita (sem nenhuma, desde o início do plano; sem resposta não conta como feita): 7 a 13, a semana fica sem qualidade; 14 a 27, sem qualidade e longão a 70% da maior dos últimos 28 dias; 28 ou mais, o app propõe **Mudar o plano** com corrida mais longa igual a 0 e, até lá, só mostra leves de 3 km ou a etapa 5. (prática de retorno gradual; faixas **(e)**)
  - Corrida e caminhada: de 14 a 27 dias, volta uma etapa; com 28 ou mais, a menor entre a etapa 5 e a da pessoa.
  - **Nenhuma mudança devolve o que a pausa tirou.** Com data nova, cada treino da semana fica com o menor entre o plano refeito e o da pausa, sem qualidade, nem o ritmo do objetivo. Exemplo: 37 dias parado, terça 23/03/2027, objetivo de 21,1 km trocado para terça 30/03. Quarta, sexta e domingo são leves de 3 km, a segunda é livre, e o RK-1 avisa.
  - **Plano novo com 14 a 27 dias de pausa** parte de 70% da maior corrida marcada, antes dos tetos da RN-15; na corrida e caminhada, uma etapa antes. Exemplo: maior de 9 km, 15 dias parado, de 4 para 3 corridas: `L0` de 6 km. Valor corrigido à mão vale como informado. A pausa conta de novo do início dele. Se os 70% do Iniciante ficam abaixo de 3 km, ele parte da etapa 5, como na RN-22: maior de 4 km, 15 dias parado, 2,5 km, etapa 5.
  - **"Corri e não marquei"** leva às semanas anteriores, para marcar. Se alguma semana dos últimos 28 dias passou com o app fechado, sem treinos, leva a "Mudar o plano" para informar a corrida mais longa. Com o plano novo, o aviso sai. (**nova**: sem isso, a pessoa fica presa aos 3 km)
- **RN-41. Fim do plano.** No dia seguinte ao objetivo, o plano fica **concluído**: o app não prescreve mais nada, mantém o histórico e oferece um plano novo com as respostas preenchidas. Início, data e meta são escolhas novas. (**nova**)
  - **Recuperação.** Com o objetivo feito ou sem resposta, são de recuperação as semanas do plano novo que começam até **7 dias** depois dele (objetivo até 10 km), **14** (até 30 km) ou **21** (acima). Elas só têm leves, na distância leve inicial e no máximo 5 km, nos dias de sempre, sem longão nem qualidade. Quem ainda corre e caminha usa a etapa em que está. (**nova**: o mesmo número de semanas do polimento, RN-20; **(e)**)
  - **Volta dos longões.** Na primeira semana depois da recuperação, o longão segue o teto da RN-15, com os 28 dias contados dali. Depois da maratona, só restam leves nessa janela, e vale o teto do nível: 6, 12 ou 18 km. Depois da meia, resta o longão do polimento, de 11,5 km. Depois de um objetivo até 10 km, resta o próprio pico, e nada baixa. Daí sobe pela RN-16. Quem muda o plano nessa segunda-feira recebe o mesmo longão. (números no Plano C)
  - Como a de entrada, a semana de recuperação não conta como carga. Vale também se a pessoa mudar o plano de novo nesse prazo. Se for a do objetivo novo ou do polimento, a véspera livre e o objetivo continuam.
  - Exemplo: Intermediário, 42,2 km feitos no domingo 13/06/2027, com 30 km de maior corrida antes dele. Plano novo na segunda, 14/06, 4 corridas, completar 10 km, sugestões aceitas: 7 semanas cheias, até domingo 01/08. Semanas 1 a 3, quatro leves de 5 km. Semanas 4 a 6, longão de 12 e as outras de 8. Semana 7, leves de 5,5 e o objetivo.

### Replanejar

Replanejar é o foco do app e não pode esperar a IA. Quatro mudanças, com a mesma regra por trás. (ADR 0236)

- **RN-42. Regras comuns.**
  1. Muda só de hoje em diante. Dia passado e treino feito não mudam. (crit. 6.6)
  2. **Nada muda antes de a pessoa ver o antes e o depois de todos os dias afetados e confirmar.** Se só o próprio treino muda, basta confirmar. Aparecem todos os dias já detalhados que mudam, nesta semana e na próxima, e "sem mudança" só quando nenhum deles muda.
  3. O plano se reorganiza mexendo no menor número de treinos: valem as RN-23 e RN-24. Conflito resolve-se nesta ordem: muda a atividade de perna de dia; a qualidade vira leve com a mesma distância; o longão fica. Treino do plano anterior, feito ou sem resposta, também conta como vizinho.
  4. **Treino perdido não é compensado.** Nenhuma corrida cresce para repor outra.
  5. As semanas seguintes só mudam pela RN-39.
- **RN-43. "Não vou fazer"** (hoje ou futuro) ou **"não fiz"** (pendente). O treino fica não feito.
  - Leve, corrida e caminhada ou outra atividade: nada mais muda.
  - Longão ou qualidade: se ainda houver uma leve na semana num dia que respeite as regras, o app oferece passar o treino para o primeiro desses dias, no lugar da leve. A pessoa escolhe entre passar e só tirar.
  - Treino de hoje ou futuro que foi só tirado, sem mudar nenhum outro, **volta para o plano** a qualquer momento, mesmo depois de outra mudança, se o dia ainda tiver lugar. Se mudou outros, só pela RN-47.
- **RN-44. "Fazer em outro dia".** De hoje até 7 dias depois da data original, dentro das semanas detalhadas. Dias que geram conflito aparecem como tais antes da escolha.
  - Dia sem corrida: o treino muda. Dia com corrida: os dois trocam de lugar; se o dia original já passou, a leve do destino sai, e puxado não pode ser destino.
  - Para outra semana: o treino entra no lugar de uma leve de lá, e o número de corridas daquela semana não aumenta.
  - Pendente pode ser refeito assim; o dia original fica não feito.
  - Semana de volta (RN-40) ou de recuperação (RN-41) não recebe, de outra semana nem de um pendente, treino mais puxado do que ela permite: o dia aparece como indisponível, com o motivo. Mudar de dia o que já está previsto nela continua valendo.
  - O treino do objetivo não muda por aqui, só pela RN-46.
- **RN-45. "Semana mais leve".** Corridas de hoje até domingo a 70% (mínimo 2 km); qualidade vira leve. Na corrida e caminhada, usa a etapa mais alta que tem **menos minutos correndo e não dura mais** no total: da 9 para a 8; da 8 para a 4; da 7 e da 6 para a 5; da 5 para a 4; da 4 para a 3; da 3 e da 2 para a 1; na 1, 5 repetições no lugar de 8. Dias e outras atividades não mudam. Uma vez por semana. Indisponível se não resta corrida ou na semana do objetivo. (parte do ADR 0059; 70% **(e)**)
- **RN-46. "Mudar o plano".** Abre as respostas do setup preenchidas, e a pessoa muda o que quiser. Antes de confirmar, vê o que muda em data, semanas, pico e semana atual. Vale de hoje; se já há treino de hoje marcado, de amanhã. Antes do início do plano, mostra também a data de início, e o plano novo parte dela. Passado e marcações ficam, **e continuam à vista** (RN-53).
  - **Só a data do objetivo mudou:** o plano continua de onde está. A semana atual não muda, e o resto é esticado ou encurtado (RN-19), com RK-1 se for o caso. (ADR 0060) Duas exceções:
    - o objetivo passa a cair nesta semana ou até 3 dias depois dela: os dias que faltam viram polimento, com a véspera livre. Exemplo: na quarta 13/01/2027, data nova no domingo 17/01. A quarta passa de progressivo de 5,5 para leve de 3,5 km, a quinta perde inferiores, a sexta passa de 5,5 para 3,5, o sábado é livre, e o domingo é o objetivo. A prévia mostra cada um;
    - o objetivo sai desta semana: no dia dele fica uma corrida leve.
  - Com o objetivo já feito, a data não muda mais.
  - **Mudou outra coisa:** plano novo, semana 1 a partir daí. A corrida mais longa vem preenchida com a maior marcada como feita nos últimos 28 dias, sem contar o objetivo, ou, nos primeiros 28 dias do plano, com a informada no setup, se for maior. Pode ser corrigida. O longão inicial segue os tetos da RN-15. Na corrida e caminhada, parte da etapa em que a pessoa está; sem nenhuma corrida em 28 dias, da primeira do nível.
- **RN-47. Desfazer.** Só a mudança mais recente, inclusive a automática da RN-39, com confirmação e sem refazer. Deixa de valer quando um treino afetado é marcado ou um dia afetado passa. Marcar feito um treino cujo "não feito" gerou a mudança mais recente a desfaz junto. (ADRs 0026, 0047, 0182; limite **novo**)

### Abas e dados

- **RN-48. Piu.** Até a conversa existir, não há aba nem texto do Piu. **Sem campo de mensagem, sem resposta simulada e sem data prometida.** Semana mais leve, mudar o plano e mudar um treino ficam no Hoje, no detalhe e no Plano. (ADRs 0231 e 0238)
- **RN-49. Mudanças no plano.** Tela aberta pela aba Plano, no lugar da aba Notificações (ADR 0238). É o registro do que mudou no plano: o quê, quando, por quê, antes e depois, do mais novo ao mais antigo, e o desfazer da mais recente. Sem não lidas, porque a própria pessoa fez ou viu a mudança. Vazia, diz o que vai aparecer ali. Sem mensagem de semana nova, feedback ou proposta. (crit. 6.7, ADRs 0007, 0047)
- **RN-50. Perfil.** Mostra nível, idade, corridas e outras atividades por semana e tempo recente, com o caminho para "Mudar o plano"; o aviso de que não substitui orientação profissional; e a RN-51. Sem nome, e-mail, Strava nem "Sair". O objetivo fica no Plano. (ADRs 0094, 0098, 0220)
- **RN-51. Apagar.** A pessoa apaga tudo pelo Perfil, com confirmação que diz que não tem volta. O app volta ao setup vazio, e nada gravado antes volta, nem ao reabrir. Vale para o que está no app: cópia de segurança já feita pelo aparelho não é alcançada, e o texto não promete isso. (requisito 8 de Segurança; adianta parte do ADR 0030)
- **RN-52. Dados no aparelho, sem envio.** O app não tem conta nem servidor e não envia os dados para ninguém. (ADR 0231)
  - **Pode dizer**, no Expo Go e no app instalado: que não envia os dados; que eles ficam guardados neste celular; que a cópia de segurança do aparelho pode incluí-los; e que, ao desinstalar ou trocar de celular, não dá para contar com o plano de volta.
  - **Não pode dizer:** "só neste celular", "nada sai daqui" nem que ninguém mais alcança os dados.
  - **Por quê:** no iPhone com Expo Go, a cópia do iCloud provavelmente leva o plano. No app instalado, pelo código, a do iCloud e a da nuvem do Android não levam, mas a transferência direta entre aparelhos Android pode levar. Nada disso foi conferido em aparelho. Um texto só, verdadeiro no pior caso, serve aos dois usos.
- **RN-53. Plano.** Mostra o objetivo com data e meta, as fases, a semana atual por dia, as anteriores e as próximas, com volume previsto e feito, e dá acesso à semana mais leve e a mudar o plano. (ADRs 0081, 0083)
  - As anteriores incluem as de planos trocados ou concluídos, separadas por plano, com o volume feito. Todo treino que passou continua alcançável por ali, para marcar e desmarcar (RN-36). Exemplo: três semanas feitas a partir de 04/01/2027 e, na segunda 25/01, de 4 para 3 corridas. As semanas de 04, 11 e 18/01 continuam no Plano, com as 12 corridas; desmarcar uma delas deixa 11.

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
- **CA-17.** Dado que perdi dois longões seguidos e respondi "não fiz", quando a semana vira, então nenhum longão da semana passa em mais de 10% (ou 0,5 km) a maior corrida feita em 28 dias, e vejo o antes, o depois e o motivo.
- **CA-18.** Dado que fiz tudo, quando a semana vira, então a próxima ganha detalhe e nenhum aviso de mudança aparece.
- **CA-19.** Dado que fiquei 30 dias sem abrir o app, quando volto, então ele propõe recomeçar do meu ponto atual e não mostra o longão que estava previsto.
- **CA-20.** Dado o app aberto à meia-noite, quando o dia vira, então o Hoje mostra o dia novo.
- **CA-21.** Dado o dia seguinte ao objetivo, quando abro o app, então o plano está concluído e posso criar outro com as respostas preenchidas.

**Replanejar**

- **CA-22.** Dado um longão no domingo e o plano de 4 corridas, quando o passo para sexta, então vejo o que muda nos outros dias antes de confirmar, e não sobram puxados em dias seguidos.
- **CA-23.** Dado que digo "não vou fazer" numa leve, quando confirmo, então ela fica não feita e nenhum outro treino muda.
- **CA-24.** Dado que digo "não vou fazer" na qualidade de quarta com uma leve na sexta e o longão no domingo, quando vejo a proposta, então posso passar a qualidade para sexta ou só tirá-la.
- **CA-25.** Dado que peço semana mais leve na quarta, quando confirmo, então as corridas de quarta a domingo ficam a 70%, sem qualidade, segunda e terça não mudam e não consigo pedir de novo nesta semana.
- **CA-26.** Dado um plano com o objetivo fora desta semana, quando adio só o objetivo, então a semana atual não muda e o pico passa para perto da nova data.
- **CA-27.** Dado que mudo de 4 para 3 corridas, quando confirmo, então o plano novo começa hoje (ou amanhã, se hoje já tem marcação) e os dias passados continuam com as marcações.
- **CA-28.** Dada uma mudança confirmada, quando desfaço e confirmo, então o plano volta exatamente ao que era; se um treino afetado já foi marcado, desfazer não está disponível.
- **CA-29.** Dado que cancelo na tela do antes e depois, quando volto, então nada mudou e nada foi registrado.

**Abas e dados**

- **CA-30.** Dado o app inteiro, quando percorro as abas, então nada fala do Piu nem pede mensagem, e chego a uma mudança de plano pelo Hoje, pelo detalhe e pelo Plano.
- **CA-31.** Dada a tela "Mudanças no plano", quando mudei o plano, então vejo o registro com antes e depois; sem mudança, vejo o que vai aparecer ali.
- **CA-32.** Dado o Perfil, quando apago meus dados e confirmo, então o app volta ao setup sem nenhuma resposta, inclusive depois de fechar e reabrir.
- **CA-33.** Dado o celular em modo avião, quando uso qualquer fluxo desta entrega, então tudo funciona.

**Rodada 2**

- **CA-34.** Dado um Intermediário que fez 42,2 km no domingo e tinha 30 km de maior corrida antes, quando monta no dia seguinte um plano de 4 corridas para completar 10 km com as sugestões, então o plano tem 7 semanas cheias, as três primeiras só com leves de 5 km, o primeiro longão é na quarta, e nenhum passa de 12 km.
- **CA-35.** Dado que a maior corrida feita em 28 dias foi de 8 km e que passei um longão de 8 km para segunda, quando a semana vira com outro de 13 km no domingo, então o de domingo baixa para 8,5 km e vejo o aviso.
- **CA-36.** Dado que é quarta, quando mudo a data do objetivo para o domingo desta semana, então vejo o antes e o depois de cada dia que muda antes de confirmar, e nada diz que a semana não muda.
- **CA-37.** Dado que fiz três semanas e montei um plano novo, quando abro o Plano, então vejo as três semanas com as marcações e consigo mudar uma delas.
- **CA-38.** Dado um aviso de que o longão ficou menor, quando mudo o plano, a data ou esse treino, então o aviso some inteiro e o registro continua em "Mudanças no plano".
- **CA-39.** Dado que fiquei 37 dias sem correr, quando troco a data do objetivo para daqui a uma semana, então as corridas até lá são leves de 3 km, sem longão nem treino forte.
- **CA-40.** Dado o setup ou o Perfil, quando leio onde ficam os meus dados, então entendo que o app não os envia e que a cópia de segurança do celular pode incluí-los.
- **CA-41.** Dado que corri por 30 dias com o app fechado, quando digo que corri e não marquei, então consigo informar a corrida mais longa, e o plano novo parte dela, até o teto do nível.

**Rodada 3**

- **CA-42.** Dado que completei 42,2 km e, no dia seguinte, monto outro plano de 42,2 km com as sugestões, quando os longões voltam depois das três semanas de recuperação, então o primeiro é de 6 km (Iniciante), 12 (Intermediário) ou 18 (Avançado), igual ao de quem muda a idade naquele dia; e, se eu trocar a data sugerida por uma de 7 semanas, vejo o aviso de prazo curto.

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

**Plano C, depois de um objetivo.** Plano anterior de "Completar" feito inteiro, com a data sugerida e partindo de 5 km (Iniciante, 3 corridas), 8 (Intermediário, 4) ou 12 (Avançado, 5). Objetivo no domingo, plano novo na segunda, também de "Completar", mesmas corridas, idade de 18 a 59. Entre parênteses, o valor da rodada 2, quando muda. As semanas cheias seguem o formato da tabela de cima (sugeridas / limite do aviso) e incluem a recuperação.

| De → para | Nível | Recuperação | Primeiro longão / leves / volume | Semanas cheias |
|---|---|---|---|---|
| 42,2 → 42,2 | Iniciante | 3 semanas de 3 × 4 km (3 × 5) | 6 / 4 / 14 (26 / 5 / 36) | 33 / 32 (7 / 0), RK-2 e RK-3 |
| | Intermediário | 3 de 4 × 5 | 12 / 8 / 36 (30 / 8 / 54) | 21 / 20 (7 / 0) |
| | Avançado | 3 de 5 × 5 | 18 / 11 / 62 (32 / 11 / 76) | 16 / 14 (7 / 0) |
| 21,1 → 21,1 | Iniciante | 2 de 3 × 5 | 11,5 / 5 / 21,5 (17 / 5 / 27) | 11 / 10 (6 / 0) |
| | Intermediário | 2 de 4 × 5 | 12 / 8 / 36 (17 / 8 / 41) | 11 / 10 (6 / 0) |
| | Avançado | 2 de 5 × 5 | 17 / 11 / 61 | 6 / 0 |
| 21,1 → 10 | Iniciante | 2 de 3 × 5 | 9,5 / 5 / 19,5 | 6 / 0 |
| | Intermediário | 2 de 4 × 5 | 12 / 8 / 36 | 6 / 0 |
| | Avançado | 2 de 5 × 5 | 17 / 11 / 61 | 6 / 0 |
| 5 → 10 | Iniciante | 1 de 3 × 3,5 | 5 / 3,5 / 12 | 14 / 13 |
| | Intermediário | 1 de 4 × 5 | 8 / 5 / 23 | 6 / 5 |
| | Avançado | 1 de 5 × 5 | 12 / 8 / 44 | 5 / 0 |

- Com a maratona em 13/06/2027, a data sugerida para a seguinte é 30/01/2028, 07/11/2027 ou 03/10/2027. Sem objetivo definido, o primeiro longão é 6, 12 ou 18 (8, 14 ou 18).
- Mudar só a idade, ainda entre 18 e 59, na segunda 05/07/2027: 6, 12 ou 18, como quem não mudou. O mesmo na segunda em que os longões voltam depois da meia: 11,5, 12 ou 17.
- Intermediário que troca a data sugerida por 01/08/2027, a de antes: RK-1, com 07/11/2027 ou 16 km como alternativas.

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
| Conversa com o Piu, texto livre, "Outro" objetivo | nada: a aba entra junto com a função (ADR 0238), e as mudanças que funcionam ficam no Hoje, no detalhe e no Plano |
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
- Recuperação guiada depois do objetivo, com dias sem correr e volta por sensação. A RN-41 só garante semanas leves.
- Faixa de idade no lugar da idade exata, antes do login (RN-05).
- RK-1 que considere a corrida informada acima do teto do nível (P-83).
- Minutos correndo no antes e depois da semana mais leve (P-132), e "Maior longão" que conte só o que foi feito ou falta (P-134).
- Avançado: ritmo do objetivo antes da última semana e menos repetição dos mesmos treinos (observação do QA).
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
