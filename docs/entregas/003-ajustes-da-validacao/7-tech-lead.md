# 7. Tech Lead: Ajustes da validação

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** gestão da entrega

**Liberada para você validar. O merge espera o iPhone.** Duas pendências médias continuam abertas (P-311, teclado, e P-312, gesto da faixa), e a regra da esteira pede nenhuma. Liberei porque só um aparelho as fecha: outra rodada não traria resposta. Não há defeito médio ou maior conhecido.

## Os seus nove pontos

| # | Você pediu | Como ficou | Conferi no navegador |
|---|---|---|---|
| 1 | Mudar o plano sem estranheza | Uma tela só. A data que o plano já tem fica, e o app diz antes se o plano continua ou recomeça | sim, de 10 para 21,1 km até o fim. O plano só mudou ao confirmar |
| 2 | Musculação sem espaço vazio | Um haltere no lugar dos quilômetros, no alto do Hoje e na faixa | sim |
| 3 | Desmarcar musculação | "Desmarcar" no mesmo lugar, também em dia com corrida | sim, nos dois casos |
| 4 | Dizer o que treinou | "Dizer o que treinei": dez grupos, para marcar quantos quiser e editar depois | sim |
| 5 | Comentar a corrida | "Comentar", até 500 letras. Fica no celular e não muda o plano | sim |
| 6 | Verde no feito, amarelo no alerta | Só nesses dois lugares | sim |
| 7 | Símbolo no não feito | Um "x" acima do número. Com dois treinos no dia, uma marca para cada | sim, com um não feito e outro sem resposta |
| 8 | Ver o botão do Apple Watch | Na prévia ele aparece no detalhe da corrida e só explica o que faz no iPhone | sim |
| 9 | Ver outras semanas | Setas ou arrastar, do primeiro plano até o objetivo, com "Voltar a hoje" | sim, pelas setas |

**Vale saber:** em tela pequena (375 × 667), com treinos esperando resposta, é preciso rolar o Hoje para ver a faixa e o "x".

## O que você precisa testar

**Na prévia web:** refaça o caminho que ficou esquisito. Plano, "Mudar o plano", "Objetivo", "Melhorar o tempo numa distância". Dá para entender o que vai mudar antes de confirmar? Não escreva nada pessoal nos comentários da prévia.

**No iPhone**, depois do push: `git fetch`, `git switch feat/003-ajustes-da-validacao`, `fnm use`, `npm install` e `npm run start -w @app-corrida/mobile`.

1. Escreva um comentário longo. **O teclado cobre o campo ou o "Salvar"?** Feche no meio: o app deve perguntar antes de descartar.
2. Arraste a faixa para os lados, devagar e com força, e role a tela com o dedo em cima dela. **Ela para onde você espera?**
3. Se tiver um Android, arraste a partir da borda da tela.
4. O teste do Apple Watch da 002 continua faltando e pode ser feito nesta mesma versão.

## O que você decide

1. **Trocar a distância ou o objetivo recomeça a contagem na semana 1**, sem apagar o que você fez e a partir do que já corre. Trocar só data, tempo ou meta continua de onde está. Recomendo manter.
2. **Haltere no lugar do emoji.** Recomendo manter: segue o desenho do app e aceita as cores dele.
3. **Uma linha no `CLAUDE.md`** com o comando que desliga o envio de dados de uso do Supabase no seu computador. É da ferramenta, não do app. Recomendo aceitar.

## O que foi conferido

| Item | Resultado |
|---|---|
| Ordem e vereditos | as seis etapas rodaram em ordem na rodada 2, e as seis aprovaram. A rodada 1 foi devolvida pelo QA (P-340 a P-342) |
| `lint`, `format:check`, `typecheck`, `npm ci --dry-run` | sem erro |
| `test:unit` | 1.675 testes passam, 97,9% das linhas. Um deles registra a P-370 como falha esperada |
| Testes de integração | não rodei: pedem Docker |
| Navegador, 375 × 667, tema claro | sem erro no console e sem pedido para fora |
| Rastreio por amostra (CA-85, CA-89, CA-97) | regra, código e teste batem |
| ADRs 0255 a 0266 | no índice, e os 12 revisados estão marcados no arquivo e no índice |
| Dado pessoal ou segredo no diff | nenhum |

**Código:** o motor continua sem depender do app, e não há dependência nova. A mudança de respostas foi para `edicao.ts`, e `replanejar.ts` caiu de 1.150 para 1.047 linhas. Ainda é grande: a P-151 da 001 continua.

## O que ficou para depois

- **P-370** (baixa): meta pela metade, "Outra" e voltar mostram "Meta de 0:59". Nada errado se grava.
- **P-361** (baixa): num caso raro, a prévia de uma data nova não mostra um dia que muda. **É a primeira a corrigir**, porque a prévia promete mostrar tudo.
- **P-362** (baixa): o leitor de tela diz "Voltar para Fechar".
- **P-351:** desligar o mesmo envio no CI, quando ele existir.

## PR sugerido

Base: `feat/002-blocos-workout-e-cores`, para mostrar só a 003. Abrir como rascunho até o teste no iPhone. A ordem de merge é 001, 002 e 003. Depois que a 002 entrar, trocar a base para `main`: o `Closes` só fecha a issue num merge na `main`.

**Título:** `feat: mudar o plano numa tela só, registro do treino e outras semanas no Hoje`

**Corpo:**

```markdown
Closes #<issue da 003>

## O que muda
- "Mudar o plano" numa tela só. O que o app já sabe fica, e a prévia diz se o plano continua ou recomeça.
- "Desmarcar" em todo lugar que marca, inclusive musculação em dia com corrida.
- Grupos musculares na musculação feita e um comentário por treino, só no aparelho.
- Hoje com uma marca por treino, desenho no dia sem corrida e as outras semanas.
- Verde no sinal de feito e amarelo no alerta.
- Na web, o botão do Apple Watch aparece como demonstração.
- O plano salvo pela 001 e pela 002 é atualizado ao abrir.

## Por quê
Pedidos do usuário depois da prévia da 002. Decisões nos ADRs 0255 a 0266, e pareceres em `docs/entregas/003-ajustes-da-validacao/`.

## Dependências
Nenhuma nova.

## Testes
- `lint`, `format:check`, `typecheck` e `test:unit` (1.675 testes, 97,9% das linhas) sem erro.
- Navegador, em 375 × 667 e 390 × 844, claro e escuro. A integração não rodou: pede Docker.

## Falta antes do merge
- [ ] Teclado na folha "Como foi?", no iPhone (P-311)
- [ ] Gesto da faixa e leitor de tela, no aparelho (P-312)
- [ ] Testes no aparelho que vêm da 002 (P-200, P-211 e P-222)

## Conhecido
P-361, P-362 e P-370, baixas. Nenhuma perde dado.
```

VEREDITO: liberada
