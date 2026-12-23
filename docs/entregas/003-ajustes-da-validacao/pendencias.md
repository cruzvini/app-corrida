# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-300 | 1 | produto | ux | média | "Mudar o plano" tem entrada dupla, telas soltas e "Salvar" que não salva (RN-78 a 81) | aberta |
| P-301 | 1 | produto | ux e design | média | Forma das marcas com dois treinos no dia, marca atrás da barra de abas e dia sem medida (RN-87 e 88) | aberta |
| P-302 | 1 | produto | desenvolvedor | média | Comentário e grupos no estado salvo: caminhos em que se perderiam, se repetiriam ou voltariam depois de apagados (RN-85 e 93) | aberta |
| P-303 | 1 | produto | desenvolvedor | média | O motor descarta a data sugerida ao mudar uma resposta com o plano em andamento, e a tela mostra uma meta que não será gravada (RN-78 e 81; traz a P-270 da 002) | aberta |
| P-304 | 1 | produto | seguranca | média | Primeiro texto livre do app, que pode ter dado de saúde (RN-84 e 86) | aberta |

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

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
