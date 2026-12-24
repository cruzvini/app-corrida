# 7. Tech Lead: Faixa de dias mais limpa no Hoje

- **Rodada:** 1
- **Data:** 2026-12-24
- **Etapa do SDLC:** gestão da entrega

**Liberada para você validar no iPhone.** As seis etapas aprovaram, e não há defeito médio ou maior conhecido. Ficam três pendências baixas. Uma delas, a P-441, piorou nesta entrega para quem usa a letra um pouco maior.

## O que foi entregue

- **O que passou ou já tem resposta** mostra só o sinal: feito, não feito ou "?".
- **O que ainda vem** mostra a distância ou, sem corrida, o ícone da atividade.
- **Um nome por dia.** O segundo treino vira um ícone pequeno, com o sinal dele ao lado.
- **A faixa caiu de 190 para 148 de altura**, igual em toda semana na letra padrão.
- **O leitor de tela continua dizendo tudo**, e nada do que é salvo mudou.

O preço que você aceitou: os km de um dia que passou ficam a um toque, e não mais na faixa.

## Como validar

Nesta máquina, com a branch `feat/004-faixa-mais-limpa` ativa: `fnm use`, `npm run start -w @app-corrida/mobile` e o QR code no iPhone.

1. **Olhe a semana com mais treinos.** Ficou limpa o bastante? Dá para saber o que passou e o que vem sem pensar?
2. **Marque e desmarque o treino de hoje.** O sinal troca de lugar com a distância, e nada mais se move.
3. **Num treino futuro, "Mudar treino" e "Não vou fazer".** O X aparece na faixa. "Voltar para o plano" devolve a distância.
4. **Toque num dia que passou** e num dia com dois treinos. Os km estão lá?
5. **Ande várias semanas pelas setas**, com toques seguidos. Algum toque se perde?
6. **Compare a altura dos sinais com a dos números ao lado.** Só foi medida na web.
7. **Se você usa letra maior no iPhone,** veja se algo encosta ou corta.

## O que foi conferido

| Item | Resultado |
|---|---|
| Ordem e vereditos | as seis etapas em ordem, cada uma com parecer, commit e "aprovado" |
| `test:unit`, a suíte inteira | **1.710 testes passam**, 97,9% das linhas. Inclui o teste novo do QA, que ainda não tinha rodado junto |
| `lint`, `format:check`, `typecheck` | sem erro |
| Testes de integração | não rodei: pedem Docker. Rodam na CI do PR |
| App no navegador, com pacote novo | marcar, desmarcar, tirar e devolver, detalhe, folha do dia, semanas até a 10, voltar a hoje e Plano. Sem erro no console |
| Fim da rolagem | a faixa acaba em 598 com a barra em 608 (375 claro), e em 775 com a barra em 785 (390 escuro) |
| ADR 0269 | antes do código e no índice. 0252, 0260, 0263 e 0265 marcados como revisados, no arquivo e no índice |
| Dependência nova | nenhuma: `package.json` e `package-lock.json` iguais aos da `main` |

### Rastreio por amostra

| Critério | No código | No teste | No app |
|---|---|---|---|
| CA-114, tirar e devolver | `destaqueDo`, em `estado/telas/faixa.ts` | `estado/telas.test.tsx` | longão de domingo: 11, X, 11 |
| CA-119, longão no dia do leve não feito | `emOrdemDaFaixa`, no motor, e o desenho `corrida` do segundo | motor e estado, com o plano mudado de verdade | não refiz: o QA fez pela tela |
| CA-123, semana sem os dias | `montarSemanaDaFaixa` e `alturaDoTexto` | `telas/registro.test.tsx` | semana 10 com 148 e o texto de antes |

Os pareceres batem com o código, com uma exceção: a P-441, abaixo.

### Código

- A ordem dos treinos mora no motor, e o app só escolhe palavras e desenhos. A fronteira está certa.
- `DestaqueDoDia` não deixa um dia ter distância e sinal ao mesmo tempo.
- O que saiu da faixa saiu do código: o risco, `unidadeDaFaixa`, `estreito` e as medidas antigas.
- `LetraFixa` é a única peça nova do tema. Só a coluna usa, e ela resolve uma sobreposição real.

## O que ficou para depois

- **P-441** (baixa), **a primeira a corrigir**. Com a letra a 112 ou 124%, o Hoje rolado até o fim e a última semana à vista, a seta da esquerda desce depois do toque. O QA escreveu que o segundo toque "quase erra" a seta. Medi, e ele erra: a 124%, abre o detalhe de um treino sem resposta. Antes da entrega, caía no vazio. Nada é marcado nem salvo, e por isso não devolvi. Na letra padrão não acontece.
- **P-471** (baixa, achei nesta etapa): às vezes, o segundo toque na seta se perde, se vier meio segundo depois do primeiro. Já acontecia na 003, e só vi na web.
- **P-431** (baixa): um exemplo do protótipo está trocado. O app está certo.
- **Num `chore`:** atualizar `cross-spawn`, `node-forge` e `terser` (P-96 da 001), como Segurança recomenda, e o status dos ADRs 0070, 0071 e 0073.
- **No épico do Strava:** rever o ADR 0217.
- **Aviso do Jest:** um processo de teste não termina sozinho e é encerrado à força. Já acontecia antes desta entrega.

## Para fechar

- Atualizar a linha da 004 em `docs/entregas/README.md`, que ainda diz "Em andamento".
- Com o seu ok: push, PR para a `main` e card em "Revisão".
- A branch leva dois commits de documentação que não são da faixa: a tabela "Onde cada coisa acontece", no `CLAUDE.md`, e o teste do `.workout` no Apple Watch, na P-200 da 002. Não atrapalham, mas o PR precisa citá-los.

## PR sugerido

**Título:** `feat: faixa de dias mais limpa no Hoje`

**Corpo:**

```markdown
Card: https://trello.com/c/AiZjJbLu

## O que muda
- Na faixa do Hoje, o treino que passou ou já tem resposta mostra só o sinal, e o que vem mostra a distância ou o ícone.
- Um nome por dia. O segundo treino vira um ícone pequeno, com o sinal dele.
- A faixa cai de 190 para 148 de altura.
- Entre 100 e 130% de letra, as colunas ficam no tamanho padrão, porque se sobrepunham.
- `comoFoi/registro.ts` vira `funcoesDoRegistro.ts`: no Windows, ele se confundia com `Registro.tsx`.
- Documentação fora da faixa: onde cada coisa acontece, no `CLAUDE.md`, e o `.workout` aberto no Apple Watch (P-200 da 002).

## Por quê
Os dias com dois treinos estavam poluídos. Decisão no ADR 0269, e pareceres em `docs/entregas/004-faixa-mais-limpa/`.

## Testes
- `lint`, `format:check`, `typecheck` e `test:unit` (1.710 testes) sem erro.
- Navegador, em 375 × 667 e 390 × 844, claro e escuro. A integração fica para a CI.

## Falta antes do merge
- [ ] Validação no iPhone: altura do sinal ao lado dos números, letra do sistema maior e VoiceOver

## Conhecido
P-431, P-441 e P-471, baixas. Nenhuma perde dado.
```

VEREDITO: liberada
