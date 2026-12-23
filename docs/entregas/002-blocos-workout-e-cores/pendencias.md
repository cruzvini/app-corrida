# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-200 | 1 | produto | desenvolvedor e usuário | média | O `.workout` nunca foi aberto num Apple Watch de verdade (RN-71 a 74) | aberta: arquivo de teste antes das telas |
| P-201 | 1 | produto | desenvolvedor | média | O código supõe que longão com mais de um bloco tem final moderado, e que objetivo com pace tem meta (RN-60 e RN-66) | aberta |
| P-202 | 1 | produto | desenvolvedor | média | O plano salvo precisa ganhar os blocos sem virar mudança (RN-69) | aberta |
| P-203 | 1 | produto | seguranca | média | Primeiro dado que sai do app: conteúdo do arquivo, resto no aparelho e textos da RN-52 (RN-76) | aberta |
| P-204 | 1 | produto | ux | baixa | Onde oferecer o tempo recente a quem já tem plano, e como explicar zona sem alongar o treino (RN-64, 67 e 68) | aberta |

## Detalhes

### P-200: o formato nunca foi provado no aparelho

- Só um iPhone com Apple Watch prova: se o app Exercício aceita o arquivo e com qual nome; se os passos, as medidas e os alertas são os da tabela de exemplos; se o alerta de pace pode usar o pace atual; e o que acontece ao importar o mesmo treino duas vezes.
- Arquivos para testar: limiar de 7,5 km (repetições, zona e pace) e corrida e caminhada, etapa 1 (tempo e 18 passos).
- Se o relógio recusar, a exportação sai da entrega. Os blocos não dependem dela.
- Conferir também a versão mínima do iOS e do watchOS.

### P-201: mais de um bloco não quer dizer final moderado

- `packages/rules-engine/src/virada.ts:208` (`acabaForte`): com a RN-60, todo longão tem mais de um bloco, e o reduzido na virada ganharia um final moderado que não tinha.
- `apps/mobile/src/textos/treinos.ts:189` (`comoFazer`): todo longão diria "aperte um pouco" no fim.
- `apps/mobile/src/textos/treinos.ts:246` (`blocoUnico`): em "Completar" com tempo recente, o objetivo apareceria como "Ritmo da meta", e não há meta.
- Esperado: olhar o esforço dos blocos e a existência da meta, e não a quantidade de blocos nem a de pace.

### P-202: plano salvo com blocos novos

- `leitura.ts` só aceita três intensidades e recusa o resto. Se o formato mudar, o ADR 0245 pede versão nova e migração.
- `mudarTreino` compara `antes.duracaoMin`: a duração estimada muda de 1 a 2 min com o aquecimento, e a nota "Era" ficaria presa num treino que voltou ao dia original.
- `retorno` guarda uma cópia do plano com os blocos antigos, e `refazer` copia os do pendente.
- Refazer a dose de limiar e intervalado pelo volume da semana mudaria as repetições de um treino movido: manter as que estão salvas.

### P-203: o arquivo sai do app

- Conferir se "o app não envia os dados" continua verdadeiro com o compartilhamento, se o arquivo temporário some depois de compartilhar, cancelar, falhar e "Apagar tudo", e se o arquivo não leva nada além do que a RN-76 lista.

### P-204: tempo recente e zona

- Quem já tem plano em "Completar" ou "Sem objetivo" precisa achar a oferta sem refazer o setup.
- A explicação da zona e o "a palavra manda" valem uma vez, e não em cada bloco.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
