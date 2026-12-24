# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-300 | 1 | produto | ux | média | "Mudar o plano" tem entrada dupla, telas soltas e "Salvar" que não salva (RN-78 a 81) | **fechada** no QA (rodada 2). Corrigida (rodada 1): tela única, objetivo com data e tempo, prévia. A P-340 e a P-342, que faltavam, passaram |
| P-301 | 1 | produto | ux e design | média | Forma das marcas com dois treinos no dia, marca atrás da barra de abas e dia sem medida (RN-87 e 88) | **fechada** no QA (rodada 2). Corrigida (rodada 1): uma marca por treino no alto da coluna e desenho da atividade. Conferida pelo QA |
| P-302 | 1 | produto | desenvolvedor | média | Comentário e grupos no estado salvo: caminhos em que se perderiam, se repetiriam ou voltariam depois de apagados (RN-85 e 93) | **fechada** no QA (rodada 2). Corrigida (rodada 1), em [`4a-motor.md`](4a-motor.md). Conferida pelo QA |
| P-303 | 1 | produto | desenvolvedor | média | O motor descarta a data sugerida ao mudar uma resposta com o plano em andamento, e a tela mostra uma meta que não será gravada (RN-78 e 81; traz a P-270 da 002) | **fechada** no QA (rodada 2). Corrigida (rodada 1), no motor e na tela. A meta que divergia passou com a P-340 |
| P-304 | 1 | produto | seguranca | média | Primeiro texto livre do app, que pode ter dado de saúde (RN-84 e 86) | conferida por Segurança (rodada 1): o texto só existe no registro do treino, no aparelho, e apagar apaga. **Fechada** na rodada 2, com a frase da P-350 |
| P-310 | 1 | ux | desenvolvedor | média | A prévia não mostra corridas por semana, atividades nem "Sua corrida hoje" quando mudam, e não diz o que ficou igual (UX-44) | **fechada** no QA (rodada 2). Corrigida (rodada 1): antes e depois de cada resposta, e "Não muda:". Conferida pelo QA |
| P-311 | 1 | ux | desenvolvedor | média | A folha não trata teclado, diálogo por cima nem perda de texto ao fechar (UX-52 e 53) | corrigida (rodada 1) e testada com falha ao gravar; teclado real, no aparelho com a P-312 |
| P-312 | 1 | ux | desenvolvedor e qa | média | O gesto da faixa só se confere em aparelho: borda do Android, rolagem vertical e impulso (UX-58 a 60) | aberta: setas e paradas conferidas; o gesto só no aparelho |
| P-313 | 1 | ux | design | média | Medir em 375 × 667: a tela "Mudar o plano", a do objetivo com o rodapé e a faixa com o cabeçalho novo (UX-20, 42 e 55) | respondida pelo Design e repetida no app (rodada 1): as mesmas medidas |
| P-320 | 1 | design | desenvolvedor | baixa | Superiores e inferiores são "Força" na faixa, com o mesmo ícone. UX decidiu: "Superior" e "Inferior" | **fechada** no QA (rodada 2). Corrigida (rodada 1): "Superior" e "Inferior", em letra estreita |
| P-330 | 1 | desenvolvedor | ux | baixa | Dois textos de recusa que o `2-ux.md` não previa: corrida com comentário que sairia do dia, e desfazer que apagaria um comentário (RN-85). Estão no [`4a-motor.md`](4a-motor.md) | **fechada** no QA (rodada 2). Respondida por UX (rodada 2): os dois valem como estão (UX-71). Nada a corrigir |
| P-331 | 1 | desenvolvedor | ux | baixa | Três textos que o `2-ux.md` não previa, já no app: "A contagem volta para a semana 1, com corrida e caminhada." (prévia de quem passa a essa etapa); "Ainda sem treinos" e "O app ficou fechado", só no leitor de tela, em dia da faixa sem detalhe | **fechada** no QA (rodada 2). Respondida por UX (rodada 2): os três valem como estão. O que muda na tela está na P-344 |
| P-340 | 1 | qa | desenvolvedor | média | Na tela do objetivo, a meta digitada continua no campo depois de trocar a distância: "Sua meta para 21,1 km", 55:00. A prévia e o plano ficam com 2:06:10 (RN-78, RN-81) | **fechada** no QA (rodada 2). Corrigida (rodada 2): outra distância válida troca a meta na hora, no campo, na prévia e no plano |
| P-341 | 1 | qa | desenvolvedor | média | "Mudar para {data}" ou a semana mais leve, em "Mudar o plano", que não consegue salvar: abre o Hoje sem dizer nada (`2-ux.md`, 1.7) | **fechada** no QA (rodada 2). Corrigida (rodada 2): a folha da data, a da semana mais leve e "Mudar treino" só fecham depois de gravar |
| P-342 | 1 | qa | desenvolvedor | média | Com o plano concluído, "Mudar o plano" do Perfil não leva a lugar nenhum: falta a data e não há como escolhê-la, ou "Ver o que muda" não responde (UX-46, RN-79) | **fechada** no QA (rodada 2). Corrigida (rodada 2): o Perfil diz "Montar um plano novo". Com o plano terminado, "Mudar o plano" fecha no Hoje, também pelo endereço |
| P-343 | 1 | qa | desenvolvedor | baixa | Data que deixou de caber muda sem dizer por quê, se a pessoa trocou outra resposta e não passou pela tela do objetivo (RN-78) | **fechada** no QA (rodada 2). Corrigida (rodada 2): a mesma frase na linha da data, em "Datas" e na prévia |
| P-344 | 1 | qa | desenvolvedor | baixa | Na semana de hoje, os dias em que o app ficou fechado aparecem como "Descanso" na faixa (RN-89). É o limite conhecido do `4a-motor.md` | **fechada** no QA (rodada 2). Corrigida (rodada 2): a semana guarda o dia em que ganhou treinos (ADR 0266). Estado salvo sem isso fica como está |
| P-345 | 1 | qa | desenvolvedor | baixa | Meta apagada e "voltar": a tela única mostra "Meta de 0:00" | **fechada** no QA (rodada 2). Corrigida (rodada 2): volta a última válida, na tela do objetivo e na do tempo recente. Sobrou um caminho, na P-370 |
| P-346 | 1 | qa | desenvolvedor | baixa | Na web, a seta no limite não se diz indisponível ao leitor de tela (`2-ux.md`, seção 4) | **fechada** no QA (rodada 2). Corrigida (rodada 2): `aria-disabled` direto no elemento, e o foco fica na seta. No iPhone e no Android, com a P-312 |
| P-350 | 1 | seguranca | ux e desenvolvedor | baixa | "Apagar tudo?" não diz que os comentários e os grupos também são apagados (RN-85) | **fechada** no QA (rodada 2). Corrigida (rodada 2), nos dois diálogos. Conferida por Segurança |
| P-351 | 1 | seguranca | desenvolvedor | baixa | O CLI do Supabase manda dados de uso para fora a cada comando. É ferramenta de desenvolvimento: nada do app nem de quem o usa | **fechada** no QA (rodada 2) a parte dos testes: a variável chega ao comando. CI resolvida depois, no ADR 0267. Continua aberta a linha no `CLAUDE.md`, que espera o ok do usuário. Conferida por Segurança |
| P-360 | 2 | design | desenvolvedor | média | Na tela do objetivo, o risco nasce atrás do rodapé, depois da meta: dá para recomeçar o plano sem ver "Prazo curto" (`3-design.md`, 4.3) | **fechada** no QA (rodada 2). Corrigida (rodada 2): o risco vem 8 abaixo da data. Em 375, o título termina em 533, e o rodapé começa em 559 |
| P-361 | 2 | desenvolvedor | desenvolvedor | baixa | A prévia de uma data nova deixa de mostrar um dia que muda, num caso raro do sorteio (RN-42.2). Já existia na rodada 1 | aberta: fora do pedido desta rodada |
| P-362 | 2 | desenvolvedor | ux | baixa | No primeiro passo do plano novo, o leitor de tela diz "Voltar para Fechar". Já existia na 001 | aberta |
| P-370 | 2 | qa | desenvolvedor | baixa | Meta incompleta, "Outra" e voltar: a última válida não volta, e a tela única mostra "Meta de 0:59", com o rodapé sem a frase (RN-78, UX-68) | aberta |

As P-200, P-211 e P-222 da [002](../002-blocos-workout-e-cores/pendencias.md) continuam lá, porque só fecham no aparelho.

## Detalhes

### P-300: o fluxo de mudar o plano

- Passos: item 1 da tabela do [`pedido.md`](pedido.md).
- Esperado: a pessoa sabe onde está, o que falta e por quê, e que nada mudou até confirmar. Uma entrada só. Só se pergunta o que falta, e o que já existe aparece preenchido.
- Os casos que o fluxo precisa cobrir são os dos CA-76 a CA-83, mais: antes do início do plano, data que não cabe mais, 28 dias sem correr e "Corri e não marquei" (RN-40).

### P-301: marcas e dia sem medida

- `marcaDoDia` (`apps/mobile/src/estado/telas/desenho.ts`) junta o dia numa marca só. Um não feito some com outro previsto, por regra, e também com outro sem resposta.
- As marcas são a última linha da faixa e ficam atrás da barra de abas quando o Hoje tem mais conteúdo.
- Esperado: o que cada dia precisa dizer está nas RN-87 e 88. O caminho mais simples é uma marca por treino. Forma nova que contrarie o ADR 0252 vira ADR de Design.

### P-302: comentário e grupos no estado

- O estado sobe de versão, com migração da 1 e da 2 (ADR 0245). `lerEstado` copia só campos conhecidos: campo novo fora da leitura some ao reabrir.
- `refazer` (`replanejar.ts`) copia o treino inteiro para o dia novo, e levaria comentário e grupos junto.
- `retorno` guarda uma cópia do plano: apagar ou editar um comentário precisa valer nela também, e desfazer precisa manter o que foi escrito depois.
- `inicioDoPlanoNovo` só olha a situação, e `arquivar` descarta os treinos do dia do corte: um treino de hoje desmarcado e com comentário sumiria (RN-85).
- `desmarcar` (`estado.ts`) recusa o "não feito" (RN-82).

### P-303: data e meta ao editar

- `mudarRespostas` (`setup.ts`): `dataCai` apaga a data sugerida quando objetivo, distância, nível, corrida mais longa, idade, corridas ou início mudam, mesmo com `emAndamento`. É a causa da "Data do objetivo" vazia.
- Em "Melhorar o tempo", sem data, `validarData` devolve erro. `sugerirPrazo` já calcula a data para esse objetivo.
- Testes que esperam data nova ao mudar de 4 para 3 corridas, por exemplo, mudam com a regra. Conferir cada um antes de trocar o valor.
- A parte da meta é a P-270 da 002: usar `metaQueFica` também em `montarRespostasDoPlano`.

### P-304: texto livre

- Conferir: o texto não aparece em log, em mensagem de erro, no registro de mudanças nem no `.workout`; apagar tira também a cópia de desfazer; "Apagar tudo" não deixa resto; e os textos da RN-52 continuam verdadeiros com esse dado.
- UX: o apoio do campo é "Fica neste celular e não muda o plano." Conferir se "fica neste celular" basta, já que a cópia de segurança do aparelho pode levar o texto.

### Resposta de UX à P-300 e à P-301

- P-300: seção 1 de [`2-ux.md`](2-ux.md) e ADR 0261.
- P-301: seção 3 e ADR 0263, já alinhados ao que o Design escolheu.

### P-310: o que a prévia mostra

- `linhasDoPlano` (`textos/mudancas.ts`) compara `MedidaDoPlano`, que não tem corridas por semana, atividades, nível, idade nem corrida mais longa. Trocar de 3 para 4 corridas abre uma prévia que não cita as corridas.
- Esperado: antes e depois de cada resposta trocada, e a linha "Não muda:" (seção 1.6). Dá para comparar as respostas em edição com as do plano, sem mudar o que o registro guarda.

### P-311: a folha com texto

- `Folha.tsx` fecha ao arrastar, tocar no véu ou usar o voltar do Android, sem perguntar, e não desvia do teclado. O iPhone de 375 × 667 é o pior caso.
- No iOS, o diálogo precisa ser filho da folha, como o próprio arquivo já diz.

### P-312: gesto da faixa

- Passos: deslizar a partir da borda, na diagonal e com impulso forte; tocar com a faixa andando; repetir com o leitor de tela.
- Esperado: seção 4 de `2-ux.md`. Na web, confere-se só o comportamento das setas e das paradas.

### P-313: medidas

- As alturas de `2-ux.md` são conta sobre as capturas. Se a tela "Mudar o plano" não couber em 375 × 667 sem mudança feita, a semana mais leve é a que pode rolar. "Marcar como feito" não pode sair da primeira tela.

### Resposta de Design à P-301 e à P-313

- P-301: seções 2 e 3 de [`3-design.md`](3-design.md) e ADR 0265.
- P-313: seções 3 e 4. Medido no protótipo: tudo cabe em 375 × 667. "Deixar a semana mais leve" termina em 658, e a tela do objetivo mostra a data e o título do tempo acima do rodapé. Falta repetir no app.

### P-320: superiores e inferiores na faixa

- Obtido: as duas aparecem como "Força", com o mesmo haltere. Foi a única vantagem do emoji na comparação.
- Medida: em `legenda` (13), "Superior" tem 49 e "Inferior", 42; a coluna em 375 tem 50.
- **Decisão de UX:** muda para "Superior" e "Inferior", inclusive como segundo nome em dia com corrida (seção 3 de [`2-ux.md`](2-ux.md) e UX-57). O nome completo continua no Hoje, no Plano, no detalhe e no leitor de tela.
- Falta: trocar os dois "Força" em `apps/mobile/src/textos/nomesCurtos.ts` e os testes que os esperam, e conferir em 375 que "Superior" não encosta no vizinho (DS-35). Se encostar, letra estreita, como em "Descanso".
- Com isso, cai a exceção do DS-08 da 002: a faixa distingue superiores de inferiores pelo nome.

### P-340: a meta de outra distância fica no campo

- Passos: plano "10 km em menos tempo", com 5 km em 28:00. Mudar o plano, Objetivo, digitar 55:00 na meta e tocar em "21,1 km".
- Obtido: o campo diz "Sua meta para 21,1 km" e mostra **55:00**, sem erro. "Ver o que muda" mostra, e grava, 2:06:10. Voltar da prévia já mostra 2:06:10.
- Esperado: "com outra distância, vem a sugestão nova" (RN-78), e o que aparece antes de confirmar é o que será gravado (RN-81). É a P-270 da 002 por outro caminho.
- Causa provável: `useMetaDigitada` só se limpa nas alternativas de risco. `TelaObjetivo` não limpa ao mudar a distância.
- Evidência: navegador, 375 × 667, em 20/01/2027. Acontece sempre.

### P-341: data que não salvou, e o Hoje não diz

- Passos: Mudar o plano, "Data do objetivo", outra data, com o armazenamento recusando a gravação, e "Mudar para {data}". O mesmo com "Deixar a semana mais leve".
- Obtido: o Hoje abre sem "Pronto." e **sem** "Não consegui salvar". A data continua a antiga. Só o leitor de tela ouve o aviso.
- Esperado: "Não consegui salvar. Tente de novo.", como em "Marcar como feito" e na prévia (`2-ux.md`, 1.7; e o limite que o `4-desenvolvimento.md` declara: "o Hoje diz").
- Causa provável: o `AvisoDeErro` da tela única apaga o erro ao perder o foco, no mesmo instante em que ele nasce.
- Evidência: navegador, com `setItem` lançando erro, e o mesmo no teste de tela do React Native. Durante 3 s depois do toque, `nao-salvou` nunca aparece.

### P-342: "Mudar o plano" com o plano concluído

- Passos: um dia depois do objetivo, Perfil, "Mudar o plano". A tela única não tem a linha da data. Depois:
  1. "Corridas e outras atividades", 3, "Ver o que muda".
  2. Ou "Objetivo", "Completar" ou "Sem objetivo definido", "Ver o que muda".
- Obtido: em 1, abre o objetivo com 10 km marcado, "A data sugerida aparece quando você escolher a distância." e "Escolha a data do objetivo.", sem "Trocar". Em 2, o botão não faz nada, sem erro nem aviso. Só resta voltar.
- Esperado: nenhum botão fica mudo (`2-ux.md`, pesquisa e 1.2) e o que falta é dito (RN-79). No mesmo dia, a aba Plano troca o botão por "Montar um plano novo", que funciona. O Perfil não troca.
- Causa provável: `respostasParaMudar` tira início e data do plano concluído, e a edição não tem onde pedi-los.
- Evidência: navegador, 375 × 667. Nada se perde, e o Hoje e o Plano têm a saída certa.

### P-343: data trocada sem o motivo

- Passos: no dia do objetivo, marcar a corrida como feita. Mudar o plano, Corridas, 3, "Ver o que muda".
- Obtido: tela única e prévia mostram "Domingo, 24 jan" riscado e "Domingo, 7 mar", sem dizer por quê. O motivo só está na tela do objetivo.
- Esperado: "só é trocada por uma sugestão nova se não couber mais, e o app diz por quê" (RN-78).

### P-344: app fechado na semana de hoje

- Passos: marcar até 12/01, fechar o app e abrir na sexta, 12/02.
- Obtido: segunda a quinta dizem "Descanso". As semanas inteiras de antes dizem, certo, "O app ficou fechado nesta semana".
- Esperado: dia sem detalhe nunca aparece como descanso (RN-89).

### P-345: "Meta de 0:00"

- Passos: na tela do objetivo, apagar a meta e tocar em voltar.
- Obtido: a linha diz "5 km em 28:00. Meta de 0:00", e o rodapé fica com o botão e sem a frase. "Ver o que muda" abre a meta com o erro, então nada errado se grava.
- Esperado: a meta sugerida, ou a linha sem meta.

### P-346: seta no limite, na web

- Obtido: o botão sai no HTML sem `aria-disabled`, com 35% de opacidade. O `Pressable` da web não repassa o atributo.
- Esperado: "indisponível". No iPhone e no Android, conferir com a P-312.

### P-350: "Apagar tudo?" e o que a pessoa escreveu

- Caminho: `textos/telas.ts`, `apagar` e `apagarNoIPhone`. O texto fala de "plano, as marcações e as suas respostas".
- Obtido: apaga tudo mesmo, comentário e grupos inclusive. Só a frase não diz.
- Esperado: citar o que ela escreveu, porque é o único dado que o app não sabe refazer e o mais pessoal.
- Correção proposta: "O plano, as marcações, os comentários e as suas respostas somem do app, e não dá para desfazer.", nos dois textos.

### P-351: dados de uso do CLI do Supabase

- Prova: apontei o envio para um endereço local e rodei `supabase status`. Vai um identificador aleatório da máquina, sistema, versão, comando e resultado, o agente de IA em uso e os **nomes** de algumas variáveis de ambiente presentes, como `GITHUB_TOKEN`. Não vão o valor delas, o nome do projeto, o caminho nem dado de treino.
- Com `SUPABASE_TELEMETRY_DISABLED=1`, ou com `DO_NOT_TRACK=1`, nada é enviado.
- Correção proposta: passar `SUPABASE_TELEMETRY_DISABLED` ao comando em `tests/integration/globalSetup.ts`, ligar a mesma variável no CI quando ele existir e pôr no `CLAUDE.md` o comando que desliga de vez em cada computador: `npx supabase telemetry disable`.
- Mesma ideia para o Expo: o código do CLI dele também tem envio de dados de uso, desligado com `EXPO_NO_TELEMETRY=1`. Li no código e não capturei o envio.

### P-360: o risco atrás do rodapé

- Passos: plano "10 km em menos tempo", com 5 km em 28:00, em 25/01/2027. Mudar o plano, Objetivo, "21,1 km".
- Obtido: "Prazo curto para 21,1 km" começa em 734, depois da meta. O rodapé começa em 559 em 375 × 667 e em 736 em 390 × 844. "Ver o que muda" abre a prévia, e em 375 o risco também nasce atrás do rodapé dela (547, com o rodapé em 530). São dois toques até "Recomeçar o plano", sem nada na tela que avise.
- Esperado: o risco entre a linha da data e o tempo recente, 8 abaixo da linha (`3-design.md`, 4.3; DS-47). Com isso, o título aparece nas duas telas sem rolar.
- Causa: em `TelaObjetivo.tsx`, `tela.riscos` vem depois da lista. O `2-ux.md` (1.2) lista os riscos por último, e o `3-design.md` já pedia embaixo da data: vale o do Design, que é quem decide o lugar.
- A prévia fica como está: quem vem do objetivo já terá visto o risco. Nos passos "Corridas" e "Sua corrida hoje", o risco aparece no próprio passo.

### P-361: um dia que muda e a prévia não mostra

- Passos: `VIDAS=112 SEMENTE=9 npx jest rules-engine/propriedades -t "RN-31.7"`. Com o código da rodada 1 (66d27b6), falha igual.
- Obtido: pessoa 111, em 12/02/2027, depois de mover um treino da mesma semana: "2027-02-17 muda e a prévia não mostra em mudarData".
- Esperado: a prévia mostra todo dia que muda (RN-42.2).
- Evidência: 1 caso em cerca de 3.200 vidas sorteadas, com sete sementes. Não investiguei a causa.

### P-362: "Voltar para Fechar"

- Passos: plano concluído, "Montar um plano novo", leitor de tela no botão do alto.
- Obtido: "Voltar para Fechar", porque o voltar sempre monta "Voltar para {nome}". Na tela está escrito "Fechar".
- Esperado: "Fechar".

### P-370: a meta incompleta que fica

- Passos: plano "10 km em menos tempo", com 5 km em 28:00. Mudar o plano, Objetivo, digitar 59 na meta, tocar em "Outra" e em voltar. Abrir "Objetivo" de novo e tocar em "10 km".
- Obtido: o campo mostra 0:59. A tela única diz "5 km em 28:00. Meta de 0:59", e o rodapé tem o botão sem a frase do efeito. "Ver o que muda" abre a meta com o erro, então nada errado se grava. Com o campo vazio, no lugar de 59, funciona.
- Esperado: volta a última válida, 56:50 (RN-78, UX-68).
- Causa provável: `metaAoSair` (`edicao.ts` do motor) usa `validarMeta`, que devolve nulo sem distância. A meta incompleta passa por inteira, e a loja esquece a de antes.
- Evidência: navegador, 375 × 667, em 20/01/2027, sempre. Está em `mudarPlanoAchados.test.tsx`, em `test.failing`: ao corrigir, trocar por `test`.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
