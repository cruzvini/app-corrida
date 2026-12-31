# Entrega 006: pendências do app

- **Data:** 2026-12-30
- **Card:** https://trello.com/c/voPGx1Zd
- **Origem:** pendências baixas registradas nas entregas 001 e 005
- **Branch:** `claude/006-pendencias-do-app`, a partir da `main`

## O que o usuário pediu

Resolver, pela esteira, as pendências abaixo. A descrição completa, com passos, está em [`001/pendencias.md`](../001-meu-plano-no-celular/pendencias.md) e [`005/pendencias.md`](../005-feito-no-alto/pendencias.md).

| Pendência | O que é |
|---|---|
| P-151 | Dividir `packages/rules-engine/src/replanejar.ts` (hoje com 1.047 linhas), sem mudar comportamento. **Antes de todas as outras**, em commit próprio |
| P-140 | Na semana em que os longões voltam depois da maratona, ou de objetivo acima de 10 km, o Avançado recebe dois treinos fortes e passa de 25 para 62 km (RN-25 e RN-41). Produto define a regra nova, registrada em ADR antes do código |
| P-141 | No Plano, "16 km, longão de 8 km" numa semana em que o longão baixou ou saiu |
| P-142 | Mudança desfeita aparece no fim do Plano como se valesse, sem "Desfeita" (RN-49) |
| P-150 | O antes e depois fala no passado antes de a pessoa confirmar (RN-42.2) |
| P-500 a P-503 | O "Feito" no alto do treino com letra grande, com nome comprido e fora da tela |

## O que já se sabe da P-140 (medido por quem conduz, no motor da `main`)

**Metade dela já foi resolvida na 002** e o registro da 001 não foi atualizado: pela RN-65 (ADR 0247), as 2 semanas sem treino forte contam de quando os longões voltam. Hoje a semana da volta não tem treino forte, e o teste é `treinoForte.test.ts`.

**O salto de volume continua.** Km de corrida por semana, plano novo de 42,2 km logo depois do objetivo, com o longão entre parênteses:

| Nível e corridas | Depois de 21,1 km | Depois de 42,2 km |
|---|---|---|
| Avançado, 6 | 30, 30, **73 (18)**, 73, 74,5 | 30, 30, 30, **73 (18)**, 73, 74,5 |
| Avançado, 5 | 25, 25, **62 (18)**, 62, 63,5 | 25, 25, 25, **62 (18)**, 62, 63,5 |
| Avançado, 4 | 20, 20, **51 (18)**, 51, 52,5 | 20, 20, 20, **51 (18)**, 51, 52,5 |
| Avançado, 3 | 15, 15, **40 (18)**, 40, 41,5 | 15, 15, 15, **40 (18)**, 40, 41,5 |
| Intermediário, 5 | 25, 25, **44 (12)**, 45, 45 | 25, 25, 25, **44 (12)**, 45, 45 |
| Intermediário, 3 | 15, 15, **28 (12)**, 29, 29 | 15, 15, 15, **28 (12)**, 29, 29 |
| Iniciante, 5 | 20, 20, **22 (6)**, 22,5, 25 | 20, 20, 20, **22 (6)**, 22,5, 25 |

O que falta decidir, então, é a volta do volume. O conteúdo das regras 0246 e 0247 continua valendo no que Produto não mudar.

## Limites

- **P-151 não muda comportamento.** Os testes que existem passam sem alteração, a não ser em importação.
- **Não mudar a posição do "Feito"** decidida pelo usuário na 005: no alto, à direita, sem barra embaixo da linha. Se algo pedir isso, a pergunta vai para ele.
- **Plano já gerado e salvo no aparelho** precisa continuar abrindo. Produto diz se a regra nova da P-140 vale para ele.

## Fora do pedido

- As demais pendências abertas e as que só se conferem no iPhone (P-211, P-222 e P-312).
- `identificar()`, `NOME_DO_PACOTE`, `VOCE_NAO_MUDOU_NADA` e atualização de dependência: são de outra sessão, em paralelo. **Não tocar.**
- Fechamento do épico #3 e backend (épico #4): também em paralelo.

## Ambiente

- Container Linux na nuvem, Node 24. **Sem emulador Android:** o E2E só roda na CI do PR. Não quebrar os `testID` usados em `tests/e2e/`.
- Chromium e Playwright já instalados: não instalar de novo. Para ver a tela, `npm run exportar:web -w @app-corrida/mobile`.
- O que só puder ser visto no iPhone vai listado para o usuário, em "Validar no iPhone" do parecer.
- **ADRs:** o último na `main` é o 0274. Esta entrega usa do **0275** em diante. O épico #4 também cria ADRs, então o número pode mudar antes do PR.
- **Pendências novas:** do **P-600** em diante. **RN, CA e UX:** continuar a numeração da última entrega.
- Uma só execução do Jest por vez. Durante o trabalho, só os arquivos de teste afetados.
- Repositório público: datas e treinos inventados, em 2027, nos docs, testes e imagens.
