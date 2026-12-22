# ADR 0231: Primeira entrega usável antes do backend, com os dados no aparelho

- **Status:** Aceita
- **Data:** 2026-12-22
- **Revisa:** [ADR 0118](0118-planejamento-de-testes-e-ci-antes-do-setup.md) e [ADR 0127](0127-app-mobile-em-fatias-verticais.md) (ordem das etapas)

## Contexto

Pela ordem atual, o setup do plano, o Hoje e o detalhe do treino só apareceriam depois do backend inteiro (login, banco e RLS). O usuário quer validar o núcleo do app o quanto antes: planejar, replanejar e acompanhar o plano no dia a dia.

## Decisão

Antecipar uma entrega, **Meu plano no celular**: setup do plano, plano gerado, Hoje, Plano e detalhe do treino, com marcação de feito à mão.

- Os dados ficam **só no aparelho**. Sem login, sem Strava e sem IA nesta entrega.
- O plano é proposto por um provedor local determinístico, atrás da interface do `ai-provider` (ADR 0005), e validado pelo motor de regras (ADR 0022). Quando a IA entrar, troca-se o provedor, e não o fluxo.
- Os dados passam por uma camada de repositório, para o Supabase substituir o armazenamento local sem mexer nas telas.
- Depois dela, a ordem do README continua: CI e E2E, backend, regras restantes, Strava e caixa de entrada.

## Consequências

- O usuário testa o app nos treinos reais antes de existir backend, e o que ele aprender muda o que vem depois.
- Desinstalar o app ou trocar de aparelho apaga o plano. É aceitável só enquanto o app for pessoal.
- Uma parte do motor de regras sai antes do épico dele.
