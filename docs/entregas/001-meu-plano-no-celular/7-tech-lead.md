# 7. Tech Lead: Meu plano no celular

- **Rodada:** 3
- **Data:** 2026-12-23
- **Etapa do SDLC:** gestão da entrega

**Liberada para você validar no iPhone.** Nada de severidade média ou maior está aberto. Nenhum agente viu o app num iPhone de verdade: tudo foi conferido na web e nos testes.

## O que foi entregue

- **Setup em até cinco passos**, com data sugerida e avisos de risco que não bloqueiam.
- **Hoje:** o treino do dia, os blocos, "Marcar como feito" e os treinos sem resposta.
- **Plano:** a semana, o plano inteiro, as fases e o que já passou.
- **Mudar:** outro dia, não fazer, semana mais leve, data nova ou plano novo, sempre com o antes e o depois, e com "Desfazer" na última mudança.
- **O plano se protege:** longão perdido, dias parado e volta de uma prova diminuem o que vem, e o app diz por quê.
- Tudo sem login e sem rede, guardado no celular.

## Como validar no iPhone

1. Autorize o push. No seu computador: `git fetch`, `git switch feat/001-meu-plano-no-celular`, `fnm use`, `npm install` e `npm run start -w @app-corrida/mobile`.
2. No iPhone, no mesmo Wi-Fi, leia o QR code com a câmera e abra no Expo Go do SDK 58. Só em rede de confiança, nunca com `--tunnel`, e sempre no mesmo computador.
3. Responda o setup com os seus dados. O plano parece o que um treinador lhe daria?
4. Marque um treino, feche o app de verdade e reabra.
5. Passe um treino para outro dia, veja o que muda, confirme e desfaça.
6. Confira o que só o iPhone mostra: calendário, teclado, letra no máximo e modo avião com o app já aberto. A lista completa está em [`5-qa.md`](5-qa.md).
7. Use por duas semanas, com pelo menos uma virada de semana. É o teste que importa.

**O computador precisa estar ligado, com o servidor no ar, sempre que o app abrir do zero.** Na rua, ele só responde se já estiver aberto. É como o Expo Go funciona, e nenhum parecer dizia.

## Decisões para o usuário

1. **Push e PR.** Falta também a issue no board, para o `Closes #n`.
2. **Usar longe do computador.** Pede o app instalado: conta Apple Developer paga, resolver a P-97 e montar o plano de novo. Recomendo validar duas semanas no Expo Go e decidir depois.
3. **Plano no iCloud.** Com o Expo Go, a cópia provavelmente já vai. Recomendo deixar: pode ser a única. Para impedir, desligue o Expo Go no Backup do iCloud, em Ajustes.
4. **Trava de push (P-98).** Recomendo `"permissions": { "ask": ["Bash(git push:*)"] }` em `.claude/settings.json` e a `main` protegida no GitHub, só com PR.
5. **`CLAUDE.md`.** O commit `b15c80e` pôs ali os cuidados do Expo Go e a exportação web. O Desenvolvedor parou para esperar o seu aval, e não achei registro dele. O texto está certo: confirme ou peça para reverter.
6. **As duas mudanças na esteira**, no fim deste parecer.

## O que conferi

| Item | Resultado |
|---|---|
| `lint`, `format:check`, `typecheck` | sem erro |
| `test:unit` | 1.050 testes em 46 arquivos, 97,7% das linhas e 93,7% dos branches |
| Exportação web com `--clear` e pacote de iOS | compilam. As versões batem com as do SDK 58 |
| Navegador, 390 × 844, claro e escuro | setup, marcar, reabrir, mover, desfazer (o plano volta idêntico) e uma semana depois. Console limpo |
| Testes de integração | não rodei: pedem Docker. Nada em `supabase/` mudou |

**Rastreio, por sorteio:** RN-29 (sem objetivo), CA-25 (semana mais leve) e CA-30 (nada fala do Piu). Os três estão no código como a regra diz e têm teste. O do CA-30 chama-se UX-05, sem citar o critério.

**Fluxo:** as três rodadas passaram pelas etapas na ordem. As exceções, nenhuma com efeito no resultado:

- O Desenvolvimento da rodada 1 foi dividido em partes, como a esteira permite.
- Na rodada 2, o motor mudou (`80188f9`) com o QA já testando. O QA repetiu 30 mil planos na versão nova.
- Segurança da rodada 2 rodou junto com Produto da 3. Não trouxe nada que mudasse a regra.
- O Tech Lead só entrou agora, porque as rodadas 1 e 2 foram devolvidas antes.

**ADRs:** 0230 a 0245 estão certos no arquivo e no índice, com as 61 decisões antigas marcadas. As rodadas 2 e 3 são precisão, com uma exceção: a recuperação depois do objetivo era regra nova sem ADR. Registrei no [0246](../../decisions/0246-recuperacao-e-volta-dos-longoes.md).

**Código:** a fronteira está limpa. O motor não conhece React nem relógio, e o app não tem conta de treino. Nenhum arquivo gerado, pesado ou com dado pessoal. Sobram uma constante sem uso (P-64) e `replanejar.ts`, grande demais (P-151). O estado continua na versão 1, com campos opcionais novos. A partir do seu primeiro plano, mudar o formato pede teste com um estado gravado antes.

## O que ficou para depois

- **Primeiro:** P-140. Quem é Avançado, corre 5 vezes ou mais por semana e termina uma prova acima de 10 km volta das semanas leves direto para 62 km, com dois treinos fortes. O QA viu depois da maratona; medi no motor, e vale também depois da meia. Mantive como baixa porque é um volume que a pessoa já fazia antes da prova. Com as datas sugeridas, o primeiro caso é em 8 de fevereiro de 2027. **Até corrigir, use "Deixar a semana mais leve" nessa semana.**
- **Regra e texto:** P-77, P-82, P-132, P-134, P-135, P-141, P-142 e P-150.
- **Manutenção:** P-06, P-64, P-96 e P-151.
- **Antes do primeiro app instalado:** P-97, e conferir de novo a P-42.

## O que a esteira aprendeu

**O que se repetiu:** as rodadas 2 e 3 nasceram do mesmo lugar, o encontro de duas regras (plano novo depois de prova, de pausa ou de outra mudança). Cerca de dez pendências vieram daí, e só apareceram com o motor pronto. **O que custou caro:** pareceres e pendências foram de 40 para 264 KB, relidos a cada etapa.

Não apliquei as mudanças: são instruções dos agentes, e quem as muda é você. Os textos prontos:

1. **`produto.md`, em "O que fazer":** "Cruzar as regras antes de entregar: uma tabela com números do que a pessoa recebe no primeiro plano, depois de um objetivo, depois de uma pausa, no meio do plano e com duas mudanças seguidas. Na rodada 1, o QA confere essa tabela antes de o Desenvolvimento começar."
2. **`SKILL.md`, em "Quando algo muda":** "Pendência fechada sai de `pendencias.md` para `pendencias-fechadas.md`, e a partir da rodada 2 cada agente lê só a seção da rodada e as abertas. QA e Segurança testam um commit fixo, escrito no parecer: ninguém muda código enquanto eles testam."

VEREDITO: liberada
