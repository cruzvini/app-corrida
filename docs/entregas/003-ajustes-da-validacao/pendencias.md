# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-300 | 1 | produto | ux | média | "Mudar o plano" tem entrada dupla, telas soltas e "Salvar" que não salva (RN-78 a 81) | corrigida (rodada 1): tela única, objetivo com data e tempo, prévia. Falta o QA conferir |
| P-301 | 1 | produto | ux e design | média | Forma das marcas com dois treinos no dia, marca atrás da barra de abas e dia sem medida (RN-87 e 88) | corrigida (rodada 1): uma marca por treino no alto da coluna e desenho da atividade. Falta o QA conferir |
| P-302 | 1 | produto | desenvolvedor | média | Comentário e grupos no estado salvo: caminhos em que se perderiam, se repetiriam ou voltariam depois de apagados (RN-85 e 93) | corrigida (rodada 1), em [`4a-motor.md`](4a-motor.md). Falta o QA conferir |
| P-303 | 1 | produto | desenvolvedor | média | O motor descarta a data sugerida ao mudar uma resposta com o plano em andamento, e a tela mostra uma meta que não será gravada (RN-78 e 81; traz a P-270 da 002) | corrigida (rodada 1), no motor e na tela. Falta o QA conferir |
| P-304 | 1 | produto | seguranca | média | Primeiro texto livre do app, que pode ter dado de saúde (RN-84 e 86) | aberta |
| P-310 | 1 | ux | desenvolvedor | média | A prévia não mostra corridas por semana, atividades nem "Sua corrida hoje" quando mudam, e não diz o que ficou igual (UX-44) | corrigida (rodada 1): antes e depois de cada resposta, e "Não muda:". Falta o QA conferir |
| P-311 | 1 | ux | desenvolvedor | média | A folha não trata teclado, diálogo por cima nem perda de texto ao fechar (UX-52 e 53) | corrigida (rodada 1) e testada com falha ao gravar; teclado real, no aparelho com a P-312 |
| P-312 | 1 | ux | desenvolvedor e qa | média | O gesto da faixa só se confere em aparelho: borda do Android, rolagem vertical e impulso (UX-58 a 60) | aberta: setas e paradas conferidas; o gesto só no aparelho |
| P-313 | 1 | ux | design | média | Medir em 375 × 667: a tela "Mudar o plano", a do objetivo com o rodapé e a faixa com o cabeçalho novo (UX-20, 42 e 55) | respondida pelo Design e repetida no app (rodada 1): as mesmas medidas |
| P-320 | 1 | design | desenvolvedor | baixa | Superiores e inferiores são "Força" na faixa, com o mesmo ícone. UX decidiu: "Superior" e "Inferior" | corrigida (rodada 1): "Superior" e "Inferior", em letra estreita |
| P-330 | 1 | desenvolvedor | ux | baixa | Dois textos de recusa que o `2-ux.md` não previa: corrida com comentário que sairia do dia, e desfazer que apagaria um comentário (RN-85). Estão no [`4a-motor.md`](4a-motor.md) | aberta |
| P-331 | 1 | desenvolvedor | ux | baixa | Três textos que o `2-ux.md` não previa, já no app: "A contagem volta para a semana 1, com corrida e caminhada." (prévia de quem passa a essa etapa); "Ainda sem treinos" e "O app ficou fechado", só no leitor de tela, em dia da faixa sem detalhe | aberta |
| P-340 | 1 | qa | desenvolvedor | média | Na tela do objetivo, a meta digitada continua no campo depois de trocar a distância: "Sua meta para 21,1 km", 55:00. A prévia e o plano ficam com 2:06:10 (RN-78, RN-81) | aberta |
| P-341 | 1 | qa | desenvolvedor | média | "Mudar para {data}" ou a semana mais leve, em "Mudar o plano", que não consegue salvar: abre o Hoje sem dizer nada (`2-ux.md`, 1.7) | aberta |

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
- Evidência: navegador, com `setItem` lançando erro. Durante 3 s depois do toque, `nao-salvou` nunca aparece.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
