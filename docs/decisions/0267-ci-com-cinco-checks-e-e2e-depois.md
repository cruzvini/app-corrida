# ADR 0267: CI com cinco checks agora, e o E2E com o card dele

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** testes e CI
- **Revisa:** [ADR 0123](0123-gates-obrigatorios-em-todo-pr.md) e [ADR 0136](0136-gates-ativos-desde-o-setup.md)
- **Complementa:** [ADR 0121](0121-ci-no-github-actions.md) e [ADR 0126](0126-scanner-de-segredos.md)

## Contexto

Os ADRs 0123 e 0136 pedem seis checks desde o setup. As entregas 001 a 003 entraram na `main` sem nenhum. O sexto, o E2E com o Maestro, depende do card #20, que não começou: o fluxo dele passa por cinco abas, e o app tem três (ADR 0238). Esperar por ele deixaria os outros cinco parados.

## Decisão

- A CI entra com **cinco checks** em todo PR para a `main`: Lint (com a formatação), Typecheck, Segredos, Testes unitários e Testes de integração. **O E2E entra com o card #20** e passa a ser obrigatório ali.
- O **ruleset da `main`** começa com esses cinco, depois do primeiro PR verde.
- **Actions fixadas pelo SHA do commit**, com a versão em comentário. Uma tag pode ser trocada por quem controla a action, e o SHA não.
- **Gitleaks pelo binário oficial**, com a versão e o SHA-256 no workflow. No PR, ele lê só os commits do PR. Na `main`, o histórico inteiro.
- **Cobertura no resumo da execução**, por pacote, com o mínimo ao lado. Comentar no PR pediria permissão de escrita num repositório público.
- O workflow só tem **permissão de leitura** e não usa segredo. Os dados de uso do Supabase e do Expo ficam desligados (P-351 da entrega 003).

Descartado: **esperar o E2E**, que mantém a `main` sem proteção; e **um check de E2E vazio**, que ficaria verde sem testar nada.

## Consequências

- Até o card #20, um fluxo quebrado entre telas só aparece nos testes de tela e na validação no aparelho.
- O nome do check no ruleset é o nome do job. Trocar um obriga a trocar o outro.
- Atualizar uma action ou o Gitleaks é uma mudança à mão, com SHA novo.
- O card #20 precisa rever o próprio escopo antes de começar, por causa das três abas.
