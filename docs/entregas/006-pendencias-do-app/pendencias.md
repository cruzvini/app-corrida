# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-600 | 1 | UX | Desenvolvedor | Baixa | Rolagens automáticas que já existiam não consultam "Reduzir Movimento" | Aberta, para depois da entrega. O Hoje já consulta; faltam detalhe, folhas e setup |
| P-601 | 1 | Design | UX | Baixa | "Não vou fazer", no Hoje, sempre passa por uma folha e deixa uma confirmação no alto; a seção 4 da UX descreve um toque direto | Aberta, texto corrigido na rodada 2: seção 4 da `2-ux.md` e ADR 0277 descrevem o que o app faz. Fecha no fim da rodada |
| P-602 | 1 | Desenvolvedor | Produto | Baixa | Plano novo que começa entre o fim do prazo da recuperação e a segunda-feira da volta tem leves de 11 km antes das de 5, e treino forte já na 2ª semana | Aberta, decidida na rodada 2: leve de até 5 km nesses dias e treino forte só na 3ª semana da volta (RN-123). Código e testes prontos (CA-167 e CA-168). Conferida pelo QA. Fecha no fim da rodada |
| P-603 | 1 | Desenvolvedor | Produto | Baixa | Mover uma leve à mão para uma semana da volta leva a distância dela, acima do teto | Aberta, decidida na rodada 2: exceção aceita, sem código (RN-114, CA-169). Conferida pelo QA. Fecha no fim da rodada |
| P-604 | 1 | Desenvolvedor | Produto | Baixa | Os números da CA-145 e da tabela por nível valem para um prazo folgado; com a data sugerida, a 2ª e a 3ª semanas têm mais longão | Aberta, texto corrigido na rodada 2: a tabela e a CA-145 dizem o prazo. Conferida pelo QA. Fecha no fim da rodada |
| P-605 | 1 | Desenvolvedor | Desenvolvedor | Baixa | Três sequências sorteadas, em 1.500, quebram a prévia ou a coerência do motor. Já acontecia na `main` | Aberta, para depois da entrega. Baixa confirmada pelo QA: nenhum treino a fazer sai errado |
| P-606 | 1 | Desenvolvedor | Design | Baixa | Em 390, "Corrida e caminhada" não feita abre linha própria com letra de 127 a 129% (34 min) e de 125 a 129% (40 min); o `3-design.md` e o ADR 0278 dizem que não abre | Aberta, medida corrigida na rodada 2: seção 2 do `3-design.md` e ADR 0278. Nada muda no app. Fecha no fim da rodada |
| P-607 | 1 | QA | Produto, depois Desenvolvedor | **Média** | Depois de um objetivo acima de 30 km, quem perde ou adia o primeiro longão da volta fica com longões de 5,5 km, e o plano de 42,2 km não passa de 8,5. Na `main`, 12 e 19,5 (RN-112 e RN-113) | Aberta, decidida na rodada 2: no limite do longão, a leve conta sem o teto (RN-122, CA-162 a CA-166). Textos na `2-ux.md`, rodada 2 (UX-101 a UX-106, UX-108 e UX-109). Código e testes prontos, com os longões iguais aos da `main`. Conferida pelo QA. Fecha no fim da rodada |
| P-608 | 1 | QA | Design | Baixa | Com letra acima de 200%, "Não feito" pode ficar fora da vista depois de "Não vou fazer" (CA-160) | Aberta, decidida na rodada 2: limite aceito, sem código. "Não feito" garantido até 215%, e a confirmação até 300% (DS-70). Fecha no fim da rodada |
| P-609 | 1 | QA | Desenvolvedor | Baixa | No dia do objetivo, já feito, "Mudar o plano" diz que o plano continua, e a prévia recusa por plano concluído (RN-80). Igual na `main` | Aberta, para depois da entrega |
| P-610 | 1 | Segurança | Desenvolvedor | Baixa | A proposta de um provedor traz `leveSemTetoKm` sem conferência com a leve da semana. Hoje não é explorável: o único provedor é o local | Aberta, entra na rodada 2: a proposta é recusada fora dos limites (RN-124, CA-170). Código e testes prontos. Conferida pelo QA e por Segurança. Fecha no fim da rodada |
| P-611 | 2 | UX | UX | Baixa | O aviso de salto do longão (RK-7) diz "maior que qualquer corrida das 4 semanas antes dele", mas a conta deixa o objetivo de fora | Aberta, para depois da entrega. Já existia |
| P-612 | 2 | Design | UX | Baixa | Ao recomeçar o plano, a prévia dirá "o primeiro longão é de 11 km, a partir do que você já corre" a quem correu 5 (RN-122) | Aberta, texto decidido na rodada 2: `2-ux.md`, "Prévia de recomeçar o plano" (UX-108 e UX-109). Código e testes prontos. Conferida pelo QA. Fecha no fim da rodada |
| P-613 | 2 | Desenvolvedor | UX | Baixa | Depois de desfazer o ajuste, a diferença do salto do longão (RK-7) não aparece em nenhuma tela; e, com dois longões, a frase do segundo diz "qualquer corrida" sem contar o primeiro | Aberta, para depois da entrega. Já era assim antes da RN-122 |
| P-614 | 2 | QA | Desenvolvedor | Baixa | Avançado de 60 anos ou mais que perde os dois primeiros longões da volta de 21,1 km fica com leves até 2 km menores que as da `main` até o objetivo (RN-113). Os longões são iguais | Aberta, para depois da entrega. Errava mais na rodada 1 |
| P-615 | 2 | Segurança | Produto, depois Desenvolvedor | Baixa | A proposta de um provedor traz `leveKm` e `volumeKm` sem conferência nas semanas ainda sem treinos: com `leveKm: 1000`, o app monta leves de 1.000 km. Hoje não é explorável: o único provedor é o local | Aberta, para depois da entrega. Já existia. Resolver antes do primeiro provedor de IA ou de rede |

## Detalhes

### P-600: rolagem automática com movimento reduzido

- Caminho no código: `scrollTo` com `animated: true` fixo em `TelaHoje.tsx`, `TelaDetalhe.tsx`, `FolhaDeMudanca.tsx`, `Folha.tsx` e `setup/campos.tsx`.
- Obtido, pela leitura do código: a tela desliza até o destino mesmo com "Reduzir Movimento" ligado. Falta confirmar no iPhone.
- Esperado: mudar de posição sem percurso, como a faixa do Hoje e a RN-120.
- Por que é baixa: são percursos curtos, e o conteúdo chega ao mesmo lugar.
- Fora desta entrega: só a rolagem nova, da RN-120, já nasce certa. Se a função do Hoje for a mesma, a correção dela entra junto.

### P-601: "Não vou fazer" no treino do topo

- Caminho: Hoje, "Mudar treino", "Não vou fazer", "Tirar este treino" ou "Seguir sem esse treino".
- Obtido, no app: nos dois botões, a folha fecha, a tela vai ao alto, e aparece "Pronto. {Treino} de hoje saiu do plano.", com "Desfazer". O leitor de tela diz essa frase. Não existe toque direto de "Não feito" no treino do topo.
- Descrito na `2-ux.md`, seção 4: vibra, diz "Não feito", e a tela rola só o necessário até o nome. Isso esconderia a confirmação e o "Desfazer".
- Falha real, em 375 × 667 com letra a 200% (a 135% cabe): no alto, "Não feito" fica cortado ou abaixo da parte visível (CA-160).
- O que vale nesta entrega (`3-design.md`, seção 1): continua indo ao alto e, se "Não feito" não couber, desce só o que falta, com a confirmação inteira à vista. Ir ao alto mesmo com "Não feito" já à vista é a exceção da CA-160 que a UX já previa para "Dá para encaixar…"; aqui ela vale também para "Tirar…?".
- Para UX: ajustar as duas tabelas da seção 4 na próxima rodada que abrir por outro motivo.

### P-602: os dias entre a recuperação e a volta

- Só acontece com objetivo que não caiu no domingo. Exemplo: 42,2 km na quarta 31/03/2027. O prazo da RN-41 acaba na quarta 21/04, e a RN-114 põe a 1ª semana da volta na segunda 26/04.
- Avançado, 5 corridas, plano novo na quinta 22/04. Obtido: quinta a domingo com três leves de **11 km**; depois, semanas de 38 km (leves de 5), 50 km (leves de 8) e 63,5 km. A semana de 50 km já tem progressivo e limiar, porque a RN-65 conta as duas semanas desde o começo do plano.
- Antes da regra, a semana de entrada já era assim, e a de forte também.
- Sugestão: nesses dias, a leve ficar em 5 km, e o treino forte esperar a 3ª semana da volta também em plano que começa depois da recuperação.
- **Medido pelo QA**, com quem fez o plano no dia seguinte ao objetivo e depois mudou a idade em cada dia:

  | Objetivo em | Dias em que acontece | Leves acima de 5 km no vão (Avançado) |
  |---|---|---|
  | domingo | nenhum | 0 |
  | sábado | 1, o domingo antes da volta | 1 |
  | sexta, quinta, quarta, terça | 2, 3, 4 e 5 | até 1, 2, 3 e 4 |
  | segunda | 6 | até 4 |

- Exemplo de sábado: 42,2 km em 12/06/2027. No domingo 04/07, trocar a idade muda a leve do dia de 5 para 11 km, e a semana de 12/07 ganha progressivo e limiar. Quem não muda nada tem 5 km e nenhum treino forte. Conferido também no app: a prévia mostra "Leve 5 km" e "Leve 11 km".
- Criar o plano só no vão, sem outro no meio, pesa menos: a pausa de 14 dias já reduz as leves de 11 para 8 km ou menos, em geral 5,5. Os treinos fortes adiantados continuam.
- **Severidade: baixa.** É igual na `main`, dura de 1 a 6 dias por objetivo e aparece na prévia. Mas os treinos fortes não são leitura literal: a RN-65 manda contar de quando os longões voltam.
- Não implementei porque a RN-112 fala em duas semanas, a RN-114 diz quando a primeira começa, e a RN-112 diz que a RN-65 não muda.

### P-603: leve movida à mão

- Caminho: na sexta 07/05/2027, 2ª semana da volta, a leve de 11 km da segunda 10/05 pode ir para hoje, no lugar da leve de 8. Na 1ª semana, a de 8 pode entrar no lugar de uma de 5.
- É escolha da pessoa, com a distância à vista, e a RN-114 só cita data, tempo e plano inteiro. Na semana de volta de uma pausa (RN-40), o motor recusa o equivalente.
- Falta Produto dizer se a volta das leves deve recusar também.
- **Medido pelo QA**, em todas as mudanças de dia possíveis entre semanas, da 2ª de recuperação ao fim da volta: passa do teto em 18 de 148 (3 corridas), 66 de 393 (Avançado, 5) e 77 de 404 (Intermediário, 5). Só acontece ao pôr a leve no lugar de outra, e soma 1,5 km (Intermediário) ou 3 km (Avançado) por troca.
- **Severidade: baixa.** É escolha da pessoa, uma leve por vez, e o que entra numa semana sai da outra.

### P-604: a condição dos números da CA-145

- Com o objetivo novo em cerca de 27 semanas (a medição do `pedido.md`), o motor dá exatamente 38, 50 e 63,5 km, com longões de 18, 18 e 19,5.
- Com a data sugerida, de 16 semanas, o longão sobe toda semana: 38, **51,5** e **65** km, com longões de 18, 19,5 e 21. As leves são as mesmas: 5, 8 e 11.
- **Conferido pelo QA:** os mesmos números. No Intermediário com 5 corridas, só a 3ª semana difere: 46 km, no lugar de 45. **Severidade: baixa**, é só texto.
- A diferença vem da RN-19, que estica a progressão, e não da RN-112.

### P-605: falhas raras que já existiam

- Achadas ao comparar o motor antes e depois da divisão, com 1.500 pessoas sorteadas e 80 ações cada. As três aparecem iguais no motor da `main`.
- `viverAoAcaso` com 80 passos, `sorteio(9_000_000 + i)` e começo em 04/01/2027:
  - `i = 220`: a prévia de tempo recente mostra um dia que não muda;
  - `i = 227`: mudar o tempo recente é recusado como incoerente;
  - `i = 1222`: a prévia de data nova não mostra um dia que muda (RN-42.2).
- **Conferido pelo QA:** as mesmas três, em 1.500, nos dois motores. Nos casos 220 e 1222, o dia só difere num treino que a pessoa já tinha tirado: nada do que ela vai fazer muda sem aviso. No 227, o app diz "Não consegui fazer esta mudança. Tente outra.", e o plano fica como estava. **Severidade: baixa.**
- Todas vêm depois de mover ou tirar treinos na mesma semana. O teste do repositório usa outras sementes e passa.

### P-606: a linha própria em 390

- Medido na web, em 390, com 34 min e 3,3 km, que o Plano A gera. Espaço entre o número e o sinal: 7,9 a 126%, 6,8 a 127% e 4,6 a 129%. A 130%, "Não feito" vai para o espaço da duração.
- Esperado, pela tabela da seção 2 do `3-design.md`: "nunca". Com 35 e 38 min, a tabela está certa.
- **O QA achou outro caso:** 40 min e 4,3 km, de 125 a 129%. O Design o trata como combinação inventada, mas é a do Plano A em 09/02/2027.
- Por que é baixa: nada fica cortado, a RN-119 aceita a linha própria, e nenhum tamanho de letra do iPhone cai na faixa. A DS-72, a 123,5%, passa.
- **Rodada 2 (Design):** medi as nove combinações que o app gera. Em 390, 125 a 129% com 40 min e 127 a 129% com 34. Em 393, também aparece, a 128 e 129% com 40 min. Corrigido no `3-design.md` e no ADR 0278.

### P-607: um longão perdido na volta encolhe o plano inteiro

- Passos: Avançado, 5 corridas, 42,2 km no domingo 13/06/2027, tudo feito. Na segunda, plano novo de 42,2 km com a data sugerida, 03/10. No domingo 11/07, passar o longão de 18 km para segunda.
- Obtido, no app, na segunda 12/07: "Longão 5,5 km. Era longão 18 km." e "Os longões de hoje e domingo ficaram menores". Daí em diante: 5,5, 6, 4, 6,5, 7, 7,5, 5, 8 e 8,5 km.
- O mesmo acontece ao marcar o longão como "não feito" ou ao tirá-lo.

  | Depois de perder ou adiar o 1º longão | `main`: próximo longão e o maior até o objetivo | Agora |
  |---|---|---|
  | Avançado, 3 ou 5 corridas | 12 e 19,5 | **5,5 e 8,5** |
  | Intermediário, 3 ou 5 corridas | 8,5 e 18 | **5,5 e 11** |
  | Iniciante | 4,5 e 19,5 | igual |
  | Sem perder nada, Avançado | 19,5 e 32 | igual |

- Causa: a virada limita o longão pela maior corrida feita em 28 dias (RN-39). Antes, uma leve de 11 ou 8 km da 1ª semana segurava esse limite. Com o teto, todas têm 5.
- A mesma causa em "Mudar o plano": com 42,2 km fora do domingo, trocar a idade entre o 29º dia depois do objetivo e o domingo da 1ª semana faz o primeiro longão ser de 5 km. Na `main`, 11.
- Esperado: a RN-112 diz que longões não mudam, e a RN-113, que o teto não atrasa o resto. Mas a RN-113 também manda a virada partir do valor com teto. Produto precisa resolver o conflito.
- Sugestão: enquanto a 1ª semana da volta estiver nos 28 dias, contar a leve **sem** o teto nesse limite. Volta ao comportamento da `main`.
- Quem não cai nele: objetivo de até 30 km, Não praticante e Iniciante, longão feito ou sem resposta.
- **Por que é média:** perder ou adiar um longão é comum, e o plano deixa de preparar para a distância. Não é alta porque erra para o lado leve, avisa que o prazo ficou curto e dá para desfazer.
- O teste "RN-39: a virada só reduz a partir do valor com teto", em `voltaDasLeves.test.ts`, fixa o resultado de hoje e muda com a correção.
- **Rodada 2 (Produto):** vale a sugestão, também na pausa e em "Mudar o plano". Só ela deixaria textos falsos: o aviso do Hoje diria "A sua maior corrida das últimas 4 semanas foi de 11 km" a quem correu 5, e "Mudar o plano", que 11 é "a maior que você marcou". A RN-122 proíbe isso, e UX escreve os textos.

### P-608: "Não feito" com letra acima de 200%

- Passos: Hoje, "Mudar treino", "Não vou fazer" e confirmar, com letra a 235, 276 ou 300%.
- Obtido: em 375, a confirmação para a 8 do alto, e "Não feito" fica cortado ou abaixo da parte visível. A 235%, só na outra atividade; a 276%, também em corrida. Em 390, só a 300%, em "Corrida e caminhada" e "Ioga ou pilates".
- Esperado: a CA-160 pede a situação à vista, sem dizer o tamanho da letra. A DS-70 só promete até 200%, e ali passa.
- Por que é baixa: a confirmação, à vista, já diz que o treino saiu do plano.
- **Rodada 2 (Design):** aceito. A UX decidiu que, se os dois não cabem, fica a confirmação. Medido em 15 treinos: até 214,3%, um tamanho do iPhone, "Não feito" aparece sempre. A 264,3%, o seguinte, falta em 9 dos 15 em 375 e em nenhum em 390. A confirmação e o "Desfazer" aparecem inteiros até 300%.

### P-609: data nova no dia do objetivo já feito

- Passos: 10 km em 14/02/2027. No próprio dia, marcar o objetivo como feito e trocar a data em "Mudar o plano".
- Obtido: a edição diz que o plano continua, e a prévia recusa com `planoConcluido`. Nada muda no plano.
- Esperado (RN-80): a edição e a prévia dizem o mesmo.
- Achado no motor; não abri a tela. É igual na `main`.

### P-610: `leveSemTetoKm` da proposta não é conferida

- Caminho: `lerProposta` (`leitura.ts`) aceita de 0 a 1.000; `montarPlano` (`plano.ts`) e `incoerencias` (`coerencia.ts`) não olham o campo; `pontoDepoisDe` (`estrutura.ts`) e `pontoDeContinuar` (`mudarData.ts`) continuam a carga a partir dele.
- Passos: Avançado, 5 corridas, 42,2 km em 10/10/2027, proposta com `leveSemTetoKm: 0` em todas as semanas. Em 21/04, mudar a data para 17/10.
- Obtido: a proposta é aceita. Depois da mudança, as leves são de 0,5, 1 e 1,5 km, no lugar de 11.
- Esperado: requisito permanente 7, resposta de provedor validada antes do uso.
- Por que é baixa: não há provedor de fora, o erro é para o lado leve e aparece na prévia. Valor alto não passa da leve normal.
- Correção proposta: recusar como incoerente a semana com `leveSemTetoKm` menor que `leveKm`, com teste. Pode ir junto do que Produto já deixou para esse provedor: conferir a RN-112 na proposta.
- Deixa de ser aceitável no primeiro provedor de IA ou de rede.
- **Rodada 2 (Produto):** com a RN-122, a leve sem o teto passa a limitar o longão, e um valor alto demais o liberaria. Por isso a RN-124 confere os dois lados: nem menor que a leve da semana, nem maior que o máximo do nível.

### P-611: "qualquer corrida" no RK-7

- Caminho no código: `servePara` (`conflitos.ts`) ignora o treino do objetivo, como manda a RN-15, e `fraseDaSemanaPuxada` (`riscos.ts`) diz "qualquer corrida".
- Obtido, pela leitura do código: com um objetivo de 21,1 km feito nas 4 semanas antes do longão, a frase diz que um longão de 18 km é maior que qualquer corrida. Não reproduzi no app.
- Esperado: a frase dizer ", sem contar o objetivo" quando houver um nesse prazo, como a nota de "Mudar o plano" já faz.
- Por que é baixa: o aviso aparece quando deve, e só a frase fica imprecisa.

### P-612: "a partir do que você já corre"

- Caminho: "Mudar o plano", trocar a idade, "Ver o que muda", no cenário da CA-165. No código, `apoioDoRecomeco` (`textos/mudarPlano.ts`).
- Hoje, no app: "…mas você não volta do zero: o primeiro longão é de 5 km, a partir do que você já corre."
- Com a RN-122, o número passa a 11 km, e a pessoa correu 5 nas últimas 4 semanas. Na mesma tela, "Sua corrida hoje" dirá "plano a partir de 11 km".
- Esperado (RN-122): o app não diz que a pessoa correu o que não correu. Este lugar não está entre os três da regra nem na `2-ux.md`.
- Sugestão: quando o número vem da RN-122, a frase terminar em "o primeiro longão é de 11 km."
- Por que é baixa: a frase não cita a maior corrida, e a nota do campo já terá explicado o número.
- **Rodada 2 (UX):** vale a sugestão. A busca por outros textos achou mais um, na mesma prévia: o "Antes" de "Sua corrida hoje" diria "corrida mais longa de 11 km", porque `efeitoNoPlano` (`edicao.ts`) o monta sem a origem do número. Achado na leitura do código. Os outros textos continuam verdadeiros, e a lista está na `2-ux.md`.

### P-613: a frase do salto do longão depois de desfazer

- Passos: Avançado, no cenário da CA-162. Passar o longão de 11/07 para segunda, abrir o app na segunda e desfazer o ajuste.
- Obtido, no app: o Plano diz só "Você seguiu com: semana puxada." A frase com a diferença existe no motor (13 km na segunda e 11,5 no domingo), mas só aparece na prévia de uma mudança.
- O domingo, de 19,5 km, é comparado com as leves de 8 previstas antes dele. O longão de segunda, de 18, também passa do limite recusado e fica fora da conta. Sem ele, "maior que qualquer corrida" fica impreciso; com ele, a diferença seria de 1,5 km.
- Esperado: UX dizer se a diferença deve aparecer depois de desfazer, e o que a segunda frase conta.
- Por que é baixa: o risco aparece como "semana puxada", e a prévia de mudar o longão de dia já disse os 13 km.
- **Conferido pelo QA:** no app, os 13 km na prévia e só "semana puxada" depois de desfazer. **Severidade: baixa.** Um caso parecido, igual na `main`: depois de desfazer o ajuste de uma pausa, a diferença é sobre o limite, e não sobre uma corrida. Um longão de 12,5 km sai como "4 km maior" para quem correu 12,5 vinte dias antes. Vale resolver junto. Achado no motor; não vi a frase numa tela.

### P-614: as leves depois de perder dois longões, com 60 anos ou mais

- Passos: Avançado, 62 anos, 5 corridas, 21,1 km no domingo 13/06/2027, tudo feito. No dia seguinte, plano novo de 42,2 km com a data sugerida. Marcar como "não feito" os longões de 04/07 e 11/07 e fazer o resto.

  | A partir de 28/06 | Leves, por semana | Km das semanas de 12/07 a 09/08 |
  |---|---|---|
  | `main` | 11, 11, 8, **8,5, 9, 7, 9,5, 10** | 44, 47, 50, 37,5 e 53 |
  | rodada 1 | 5, 8, 5,5, 6, 6, 4,5, 6,5, 7 | 30,5, 33, 33,5, 24,5 e 36 |
  | agora | 5, 8, 6, **6,5, 7, 5,5, 7,5, 8** | 36, 39, 42, 31,5 e 45 |

- Os longões são os da `main`: 12, 13, 14, 9,5 e 15 km. A diferença nas leves vai até o objetivo.
- Esperado (RN-113): "O teto não atrasa o resto. O passo de 0,5 km por semana conta da leve sem o teto."
- Causa: a partir dos 60 anos, a 3ª semana da volta é de descarga. A leve dela sai da leve com teto (8 km), como a RN-113 manda, mas a semana não guarda a que teria sem ele. Se o longão da descarga também baixa, o plano continua dali: `ajustarLongao` (`virada.ts`) usa `semana.leveSemTetoKm ?? semana.leveKm`, que é 6, e não 8,5.
- Também acontece, com 21,1 ou 42,2 km, a quem não faz nada na 2ª e na 3ª semanas: até 1,5 km.
- Em casos raros, passa para os longões, porque a leve menor vira a maior corrida dos 28 dias. Aconteceu em 2 de 252 combinações de longões perdidos, ao perder os seis primeiros (9,5 km no lugar de 10 ou menos), e em 4 de 2.800 pessoas sorteadas. Nestas, 3 perderam 0,5 km, e uma ficou com até 9,5 km, no lugar de 18,5, depois de duas paradas e de mais um longão perdido. Em outra rodada, de 2.000, trocar o número de corridas fez o plano partir de 7,5 km, no lugar de 9.
- Por que é baixa: exige Avançado ou Intermediário de 60 anos ou mais e dois longões perdidos seguidos, ou uma parada na volta. Erra para o lado leve, e os longões quase sempre são os certos.
- Sugestão: a descarga e o polimento depois de uma semana com teto guardarem também a leve que teriam sem ele.

### P-615: `leveKm` e `volumeKm` da proposta não são conferidos

- Caminho: `lerProposta` (`leitura.ts`) aceita de 0 a 1.000; `incoerencias` (`coerencia.ts`) só olha os treinos já montados, e não os números da semana; `conteudoDaCorrida` (`semana.ts`) monta a leve com `leveKm` quando a semana chega.
- Passos: Iniciante, 21,1 km, 4 corridas, proposta com as duas primeiras semanas certas e `leveKm: 1000` nas outras. Abrir o app todos os dias.
- Obtido: a proposta é aceita, e da 3ª semana em diante há leves de 1.000 km, com longão de 3,5. O mesmo no Intermediário e no Avançado. No Não praticante, a etapa define o treino, e nada muda. Com `leveKm: 0`, os longões e as leves encolhem.
- `volumeKm: 1000` também é aceito, e não mudou a distância de nenhum treino no teste.
- Caso menor: `leveSemTetoKm` no máximo do nível é aceito também fora da volta. Quem perde os longões deixa de ter o limite da RN-39, até o que o plano já previa: 5 km no lugar de 3, no Iniciante.
- Esperado: requisito permanente 7, resposta de provedor validada antes do uso.
- Por que é baixa: não há provedor de fora, e o provedor local não gera esses números. Com um provedor de IA, a severidade sobe, porque a distância errada chega à pessoa como treino.
- Correção proposta: Produto estender a RN-124 a toda semana da proposta: leve maior que zero e até o máximo do nível, nunca acima do longão; volume compatível com as corridas; e leve sem o teto só nas semanas da volta. Desenvolvedor aplica em `montarPlano`, sem conferir plano salvo (RN-115), com teste.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
