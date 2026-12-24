# Entrega 004: faixa de dias mais limpa no Hoje

- **Data:** 2026-12-24
- **Card:** https://trello.com/c/AiZjJbLu
- **Origem:** o usuário viu a prévia da 003
- **Branch:** `feat/004-faixa-mais-limpa`, a partir da `main`

## O que o usuário pediu (literal)

> os dias que têm bastante coisa ficam muito poluídos de informação, precisa ser mais limpo

## Decisões já tomadas pelo usuário

Ele viu três opções lado a lado e escolheu a **opção B**: treino que passou ou já tem resposta mostra só o sinal; o que ainda vem mostra a distância. A decisão está no [ADR 0269](../../decisions/0269-o-que-passou-mostra-so-o-sinal.md).

- **UX e Design detalham e conferem a opção B, mas não reabrem a escolha.** Se algo nela for inviável, a pergunta vai para o usuário.
- **Ficam como estão:** o campo de comentário ("Como foi?") e a lógica de passar as semanas, com setas, gesto e paradas (ADRs 0258 e 0263).

### Como é a opção B

Medidas do protótipo, em 390 de largura. A faixa cai de 190 para **148** de altura: 44 de cabeçalho e 104 de coluna. Cada dia tem quatro linhas:

1. **Dia e número juntos** ("Seg 1"), em 13. Na coluna de hoje, só "Hoje".
2. **Linha principal**, com 30 de altura:
   - corrida que ainda vem: a distância em 28, sem "km" ("min" continua aparecendo);
   - treino respondido, ou dia que passou sem resposta: o sinal em 28 no lugar da distância (feito, não feito ou "?");
   - dia só com outra atividade, ainda por vir: o ícone da atividade em 30.
3. **Um nome curto só**, o do treino principal, em negrito se for puxado. Sem treino, "Descanso".
4. **Só em dia com corrida e outra atividade:** o ícone da segunda em 18, com o sinal dela em 16 ao lado, se houver.

- **Sai da faixa:** a distância do treino respondido ou que passou, o "km", o risco, o segundo nome e a fila de sinais do alto.
- O X do não feito usa **traço forte**, porque agora é o sinal principal ou aparece pequeno.
- **O leitor de tela continua dizendo tudo:** dia, treino, distância e situação dos dois treinos.
- A semana ainda sem os dias detalhados mantém o texto que já tem.
- **Preço aceito:** a faixa não mostra mais quantos km eram num dia que passou. Isso fica no detalhe, na folha do dia e no Plano.

### O que conferir

Claro e escuro, 375 × 667 e 390 × 844, letra grande, semana cheia ("32,5" com segunda atividade) e colunas alinhadas em toda semana.

## Medidas lidas no protótipo

Referência visual: canvas "Live Run — Faixa de dias mais limpa" (privado). Como os agentes não abrem o canvas, ficam aqui as medidas da opção B que não estão acima. São ponto de partida: Design confere no app.

| Peça | No protótipo |
|---|---|
| Coluna | 104 de altura, com 7 de respiro em cima e embaixo; largura = (tela − 2 × 12) ÷ 7; canto 12 |
| Linha 1 | 13/17. Dia em 500 e cor secundária; número em 600 e cor de texto. "Hoje" em 600, branco. Na semana sem os dias, o número também em cor secundária |
| Linha 2 | 30 de altura, 4 abaixo da primeira, tudo centrado. Distância em Barlow Condensed 700, 28/30. "min" em 12, cor secundária, a 2 do número |
| Linha 3 | 17 de altura, 1 abaixo da segunda. Corrida em 13; outra atividade e "Descanso" em 11 e cor secundária. Puxado em 600 |
| Linha 4 | 18 de altura, 3 abaixo da terceira, com 3 entre ícone e sinal. O lugar existe em todo dia |
| Sinal | Feito: disco `#0E9448` com o visto branco. Não feito: X em círculo vazado, traço forte, cor secundária. Sem resposta: "?" em disco cheio, cor de texto |
| Hoje | Fundo `topo`; no escuro, borda de 1,5 em `contorno`. Se o treino de hoje já tem resposta, também mostra o sinal |
| Semana sem os dias | Volume em 17/24, 600, e a nota em 15/21, centrados, no espaço das linhas 2 a 4 |

Semanas usadas no protótipo, com dados inventados (`x` não feito, `v` feito, `?` sem resposta; hoje é a quarta coluna):

- **Comum:** Leve 7 `x` + Superior `v` · Tiros 7 `v` · Leve 5,5 `?` + Natação `x` · **Limiar 7,5 + Superior `v`** · Inferior · Descanso · Longão 12,5.
- **Mais cheia:** Longão 12,5 `x` · Leve 10,5 `?` + Inferior `v` · Acelera 10,5 `v` + Superior `x` · **Longão 32,5 + Superior `x`** · Superior `x` · Objetivo 42,2 · Corrida 34 min + Inferior.

## Onde está no código

`apps/mobile/src/componentes/faixa/`, `apps/mobile/src/estado/telas/faixa.ts`, `apps/mobile/src/textos/nomesCurtos.ts`, `apps/mobile/src/tema/medidas.ts`, a galeria e os testes da faixa e do Hoje.

## Fora do pedido

- E2E (#20), backend (#4) e as pendências baixas P-361, P-362 e P-370 da 003.
- P-211 e P-222 (002) e P-311 e P-312 (003) continuam abertas até o usuário testar no iPhone.

## Ambiente

- **Windows com 8 GB de memória:** rodar o Jest com `--maxWorkers=3` (`npm run test:unit -- --maxWorkers=3`, cerca de 5 minutos) e nunca duas execuções ao mesmo tempo. Durante o trabalho, rodar só os arquivos de teste afetados.
- O primeiro commit da branch renomeia `comoFoi/registro.ts` para `funcoesDoRegistro.ts`: no Windows, ele se confundia com `Registro.tsx` e quebrava lint, typecheck e 37 testes. O comportamento não muda.
