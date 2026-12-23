# 7. Tech Lead: Blocos, .workout e cores

- **Rodada:** 2
- **Data:** 2026-12-23
- **Etapa do SDLC:** gestão da entrega

**Liberada para você validar no iPhone. O merge espera o teste no relógio.** Três pendências médias continuam abertas (P-200, P-211 e P-222), e a regra da esteira pede nenhuma. Liberei mesmo assim porque só o seu aparelho as fecha: outra rodada não traria resposta. Não há defeito médio ou maior conhecido.

## O que foi entregue

- **Blocos em toda corrida**, fora o dia do objetivo, com o esforço em palavras e a zona. No detalhe, a linha do treino corre nas cinco raias.
- **Pace em qualquer objetivo**, se você informar um tempo recente. Dá para informar depois, sem recomeçar o plano.
- **"Compartilhar com o Apple Watch"**, só no iPhone, com um `.workout` por corrida.
- **Cores da Pista** e **faixa de 7 dias só com texto.**
- Um plano feito na 001 abre na 002 com os mesmos dias, distâncias e marcações.

## O que você precisa testar

1. Depois do push, no computador: `git fetch`, `git switch feat/002-blocos-workout-e-cores`, `fnm use`, **`npm install`** (há duas bibliotecas novas) e `npm run start -w @app-corrida/mobile`. Abra no Expo Go do iPhone, no mesmo Wi-Fi e sem `--tunnel`.
2. Abra uma corrida prevista e toque em "Compartilhar com o Apple Watch". **O app Exercício aparece na lista?** Com que nome? Se não aparecer, me diga o que aparece.
3. Abra o treino no relógio. **Os trechos e as distâncias são os da tela? O alerta toca na zona certa?**
4. Se puder, repita com um treino forte, que tem repetições e, com tempo recente, alerta de pace. Num plano novo, ele só aparece da 3ª semana em diante. O arquivo que você já abriu era de teste, feito antes das telas.
5. Compartilhe, espere uns 2 minutos e só então toque em salvar no Exercício. Se falhar, o app apaga a cópia cedo demais.
6. Olhe as cores no sol e a faixa de 7 dias com a letra que você usa.

Anote aqui só o modelo do relógio e as versões do iOS e do watchOS. Captura de tela do relógio pode mostrar dado de saúde, e o repositório é público.

## Decisões para o usuário

1. **Os seus paces podem ir dentro do arquivo?** É o primeiro dado seu que pode sair do app, e ninguém lhe perguntou antes. Quem receber o arquivo vê o seu ritmo e, no dia do objetivo, a sua meta. Recomendo aceitar: só sai com o seu toque, e sem ele o relógio não avisa o ritmo do treino forte.
2. **No leve e no longão, o relógio avisa pela zona, e não pelo pace.** Também foi escolhido sem perguntar. Recomendo manter e rever depois de alguns treinos: se tocar demais, muda uma linha.
3. **Push e PR das duas entregas.** A 001 também não subiu, e a 002 foi feita em cima dela. Falta a issue de cada uma no board.

## O que conferi

| Item | Resultado |
|---|---|
| `lint`, `format:check`, `typecheck` | sem erro |
| `test:unit` | 1.324 testes em 58 arquivos, 97,9% das linhas e 94,3% dos branches |
| `npm ci --dry-run` | o lockfile bate com os `package.json` |
| `npm audit --omit=dev` | 39 avisos, 1 crítico. Eram 38 na 001, e continuam na P-96. Não investiguei o aviso a mais |
| Navegador, 390 × 844, claro e escuro | setup, plano novo, marcar, reabrir, longão com raias, plano da 001, data do objetivo. Console limpo |
| Dado pessoal | nenhum nome, contato, caminho de máquina ou chave no diff. Os dois `.workout` dos testes só têm nome do treino, passos e um identificador aleatório |
| Testes de integração | não rodei: pedem Docker. Nada em `supabase/` mudou |

**Fluxo:** as seis etapas passaram na ordem nas duas rodadas. A rodada 1 foi devolvida pelo QA (P-240 e P-244), e Segurança rodou nela, como manda a esteira. Na rodada 2, as seis aprovaram. O desenvolvimento só começou depois das suas escolhas.

**Suas escolhas:** Pista (`#121011`, `#F7F5F3`, `#2A2729` e `#E8102A`), Só texto e Raias estão no app como você pediu.

**Rastreio, por sorteio:** RN-72 (um alerta por passo), RN-76 (cópia temporária) e CA-73 (ela some em cerca de 1 min). O código faz o que a regra diz, e os três têm teste.

**ADRs:** 0247 a 0254 estão no índice, e as 11 decisões revisadas estão marcadas no arquivo e no índice.

**Código:** a fronteira continua limpa. O motor escreve o arquivo sem dependência nova, e só o app fala com o iPhone. As duas bibliotecas novas são do Expo (ADR 0254), e uma já vinha com ele. `replanejar.ts` foi de 1.022 para 1.150 linhas: a P-151 pedia para dividir antes de crescer, e isso não aconteceu.

## P-270: fica para a próxima entrega

Em "Mudar o plano", trocar só a data mostra uma meta que o plano não adota. Reproduzi: a tela disse 57:00, e o plano gravou 56:50, que é o certo. A tela seguinte, "O que muda", não fala em meta. Erra só um texto antes de confirmar, e severidade baixa não abre rodada. Se você passar por ali, ignore o número.

## O que ficou para depois

- **Primeiro:** o que o teste no relógio mostrar. Se ele recusar o arquivo, o botão sai, e o resto da entrega não muda.
- **Junto na próxima:** P-270, e explicar na prévia por que um tempo um pouco melhor pode piorar a meta sugerida (sugestão do QA).
- **Manutenção:** P-64, P-96 e P-151, da 001. A P-151 vem antes de qualquer mudança nova no plano.

## PR sugerido

Base: `feat/001-meu-plano-no-celular`, para mostrar só a 002. Abrir como rascunho até o teste no relógio. Depois que a 001 entrar, trocar a base para `main`: o `Closes` só fecha a issue num merge na `main`.

**Título:** `feat: blocos com zona e pace, treino no Apple Watch e cores da Pista`

**Corpo:**

```markdown
Closes #<issue da 002>

## O que muda
- Toda corrida tem blocos, com esforço em palavras e zona cardíaca. No detalhe, a linha corre em cinco raias.
- Pace nos três objetivos, com tempo recente opcional, no setup ou com o plano em andamento.
- "Compartilhar com o Apple Watch", só no iPhone: um `.workout` por corrida, com cópia temporária.
- Paleta Pista e faixa de 7 dias só com texto.
- O plano salvo pela 001 é atualizado ao abrir, sem perder dia, distância nem marcação.

## Por quê
Pedidos do usuário depois da prévia da 001. Decisões nos ADRs 0247 a 0254, e pareceres em `docs/entregas/002-blocos-workout-e-cores/`.

## Dependências
`expo-sharing` e `expo-file-system` (ADR 0254). Rodar `npm install`.

## Testes
- `lint`, `format:check`, `typecheck` e `test:unit` (1.324 testes, 97,9% das linhas) sem erro.
- Navegador, nos dois temas. A integração não rodou, e nada em `supabase/` mudou.

## Falta antes do merge
- [ ] Abrir o treino no Apple Watch e conferir passos, distâncias e alertas (P-200 e P-211)
- [ ] Conferir as medidas das telas no iPhone (P-222)
- [ ] Usuário decidir se os paces vão no arquivo

## Conhecido
P-270 (baixa): em "Mudar o plano", trocar só a data mostra uma meta que o plano não adota. O plano fica certo.
```

VEREDITO: liberada
