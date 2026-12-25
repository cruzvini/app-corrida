# ADR 0273: O primeiro E2E monta um plano e passa pelas três abas

- **Status:** Aceita
- **Data:** 2026-12-25
- **Etapa do SDLC:** testes e CI
- **Revisa:** [ADR 0136](0136-gates-ativos-desde-o-setup.md) (o fluxo de fumaça pelas cinco abas)
- **Complementa:** [ADR 0120](0120-e2e-com-maestro.md), [ADR 0123](0123-gates-obrigatorios-em-todo-pr.md), [ADR 0219](0219-e2e-cobre-o-modo-manual.md) e [ADR 0267](0267-ci-com-cinco-checks-e-e2e-depois.md)

## Contexto

O card #20 pedia um fluxo pelas cinco abas da casca. O app tem três (ADR 0238) e, sem plano, abre no setup: as abas nem existem antes dele. O ADR 0267 pediu para rever o escopo antes de começar. Faltava também decidir como o app chega ao emulador.

## Decisão

- **Um fluxo só**, em `tests/e2e/`: abre o app limpo, monta um plano pelo setup, confere que ele aparece no Hoje e passa por Plano, Hoje e Perfil, conferindo o conteúdo de cada aba. É o começo do fluxo 1 do ADR 0219, que ganha o login e o "Marcar como feito" nos épicos deles.
- **Os toques usam o `testID`**, e não texto nem posição. Texto só para conferir que a resposta dada no setup chegou à aba.
- **O app roda no Expo Go**, como no iPhone, na versão que a Expo publica para o SDK do projeto. O pacote é o de produção (`--no-dev --minify`).
- **`npm run test:e2e` faz o caminho todo**, no Windows e na CI: instala o Expo Go se faltar, sobe o Metro numa porta só dele, confere que o pacote compila e chama o Maestro, com uma nova tentativa se falhar (ADR 0123).
- **Só roda em emulador.** O fluxo apaga os dados do Expo Go, e num celular isso levaria o plano da pessoa.
- **Na CI, o emulador vem do SDK do Android que já está no runner**, por um script do repositório. O Maestro é baixado na versão fixada, com o SHA-256 conferido, como o Gitleaks (ADR 0267).
- O check se chama **E2E** e vira obrigatório no ruleset depois do merge.

Descartado: **gerar um APK do app**, que pede build nativo a cada PR e deixa de testar o que o iPhone roda; e **uma action de terceiros para o emulador**, que seria mais um código de fora na CI para fazer o que poucas linhas fazem.

## Consequências

- Um fluxo quebrado entre o setup e as abas passa a aparecer no PR.
- A CI depende dos servidores da Expo e do Google para baixar o Expo Go e o Android. Se um deles cair, o check falha sem culpa do PR.
- O emulador e o Expo Go fazem deste o check mais lento.
- O fluxo não confere o que muda com o dia, como o treino de hoje: isso fica nos testes de tela, que controlam o relógio.
- Atualizar o Maestro é uma mudança à mão, com SHA novo.
