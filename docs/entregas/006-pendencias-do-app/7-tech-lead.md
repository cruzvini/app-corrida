# 7. Tech Lead: pendências do app

- **Rodada:** 2
- **Data:** 2026-12-30
- **Etapa do SDLC:** gestão da entrega
- **Código conferido:** `3aa7857`

**Liberada para o PR e para você validar no iPhone, com uma condição: a CI do PR precisa ficar verde antes do merge.** Os testes de integração e o E2E só rodam lá, e ainda não rodaram. Não há defeito médio ou maior conhecido. Ficam sete pendências baixas abertas.

## O que foi entregue

As nove pendências do pedido estão fechadas.

| Pendência | O que muda para você |
|---|---|
| P-140 | Depois de um objetivo acima de 10 km, as corridas leves voltam em duas semanas. Com 5 corridas, o Avançado passa de 25 para 38 km, e não mais para 62 |
| P-141 | O Plano e a faixa dizem o longão que está na semana |
| P-142 | Mudança desfeita aparece como "Desfeita hoje às 9:10" |
| P-150 | Antes de confirmar, o app fala no presente: "Leve 5 km vai de sexta para sábado" |
| P-503 | Quem marca com a tela rolada vê o "Feito" ou o "Não feito" |
| P-500, P-501 e P-502 | O "Feito" continua no lugar que você escolheu. Com letra grande ou nome largo, ele ainda pode descer uma linha: é exceção aceita. Na P-502, isso ficou mais raro |
| P-151 | Nada: `replanejar.ts` foi dividido por assunto, de 1.047 para 174 linhas |

**Por que houve segunda rodada:** a primeira versão da P-140 encolhia o plano de quem perdia um longão (P-607, média). Corrigida.

## Validar no iPhone

Use o mesmo computador de sempre: em outro, o app abre vazio. Nesta branch: `fnm use`, `npm run start -w @app-corrida/mobile` e o QR code.

1. **Abra o app.** O seu plano está como antes, com os mesmos treinos e distâncias.
2. **Role o Hoje para baixo e toque em "Marcar como feito".** Com letra padrão, a tela pode nem rolar. Para ver o efeito, aumente a letra do iPhone. A linha enche, o "Feito" entra, e a tela sobe até o nome do treino. Parece um gesto só?
3. **Desmarque, marque de novo e role com o dedo enquanto a linha enche.** A tela fica onde você a deixou.
4. **Ligue "Reduzir Movimento" e marque de novo.** A tela muda de posição sem deslizar.
5. **"Mudar treino", "Não vou fazer" e confirme.** A confirmação com "Desfazer" e o "Não feito" aparecem juntos, também com letra grande.
6. **"Mudar treino", outro dia.** O título diz "vai" ou "passa", e não "foi". Confirme: a confirmação diz "foi" ou "passou".
7. **Desfaça e vá ao fim do Plano.** Embaixo da mudança, "Desfeita" e a hora.
8. **Deixe uma semana mais leve.** O longão escrito na lista das semanas é o que ficou nela. Depois, desfaça.
9. **Se usa VoiceOver:** ao marcar, "Feito" é dito uma vez, e o foco não pula.

**A volta das leves (P-140) você não vê agora:** ela só aparece depois de completar no app um objetivo acima de 10 km. Está provada pelos testes e no navegador.

## O que foi conferido

| Item | Resultado |
|---|---|
| Ordem e vereditos | seis etapas nas duas rodadas, em ordem, com parecer e commit. A rodada 1 foi devolvida pelo QA, e a 2, aprovada por todos |
| `lint`, `format:check`, `typecheck` | sem erro |
| `test:unit` | 1.858 testes passam, 98% das linhas |
| **Integração e E2E** | **não rodaram:** aqui não há Docker nem emulador. São a condição acima. O fluxo do E2E não mudou |
| P-140 e P-607 | rodei o motor da `main` e o desta branch lado a lado, com um objetivo em outra data: 48 casos de plano novo e de longão não feito, tirado ou adiado. **Longões iguais nos 48.** Avançado, 5 corridas: 38, 51,5 e 65 km, no lugar de 62, 63,5 e 65 |
| P-151 | comparei as linhas do motor antes e depois do commit: só mudam importações, tipos repetidos e quebras de linha. Nenhum teste mudou nele |
| App no navegador, exportado de novo | em 375 claro e 390 escuro: marcar, desmarcar, "Não vou fazer", mudar o longão de dia, desfazer, reabrir e recomeçar o plano. Nada passou da largura, e nenhum erro de página |
| Rolagem | com letra a 100, 135 e 200%: a situação terminou inteira à vista nos 12 casos |
| Voltar para a `main` depois de testar | o motor da `main` abre um plano salvo por esta branch |
| Segredo | Gitleaks nos 29 commits: nada. Segurança só tinha visto até `2b9a21d` |
| ADRs | 0275 a 0278 antes do código e no índice. 0246 e 0274 marcados como revisados, no arquivo e no índice |
| Dependência nova, CI e `app.json` | sem mudança |

### Rastreio por amostra

| Regra | No código | No teste | No app |
|---|---|---|---|
| RN-117, mudança desfeita | `montarTelaDoPlano`, em `estado/telas/plano.ts` | `oQueOPlanoDiz.test.tsx` | "Desfeita hoje às 9:00", também depois de reabrir |
| RN-120, quem responde vê a resposta | `ateAResposta.ts` e `useAteAResposta.ts` | `ateAResposta.test.tsx` | em 375 a 200%, o nome e "Feito" param a 8 do alto |
| RN-124, proposta conferida | `leveSemTetoErrada`, chamada só em `montarPlano` | CA-170, em `longaoDaVolta.test.ts` | não tem tela |

### Código

- **Fronteira mantida:** as contas da volta estão no motor, e o app só pergunta. A conta da rolagem é uma função pura.
- **O custo da P-607 é real:** cinco campos opcionais novos no que é salvo, porque a distância corrida e a que conta para o limite passaram a ser duas. A versão do estado continua 3. Sem isso, o app diria que a pessoa correu 11 km quando correu 5.
- `virada.ts` chegou a 847 linhas. Dividir antes da próxima regra que mexer nela, como foi feito com `replanejar.ts`.
- **P-612:** aberta por Design e resolvida por UX na mesma rodada, sem voltar a Produto. Aceito, porque só aplica a RN-122, que já proibia o texto.

## O que ficou para depois

Todas baixas, em [`pendencias.md`](pendencias.md).

| Pendência | O que é |
|---|---|
| **P-615** | A leve e o volume da proposta de um provedor não são conferidos. **Resolver antes do primeiro provedor de IA ou de rede** |
| P-614 | Aos 60 anos ou mais, perder dois longões seguidos na volta deixa as leves até 2 km menores |
| P-611 e P-613 | O aviso de salto do longão tem frases imprecisas |
| P-600 | "Reduzir Movimento" ainda não vale no detalhe, nas folhas e no setup |
| P-605 e P-609 | Falhas raras, iguais na `main` |

Produto sugere rever, em entrega própria, o **tamanho do primeiro longão depois de uma prova longa**: ele ainda vai de 5 para 12 ou 18 km.

**No PR:** conferir se o épico #4 não usou os números de ADR 0275 a 0278. Na `main` de hoje, não usou.

VEREDITO: liberada
