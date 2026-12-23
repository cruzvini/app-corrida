# ADR 0259: Ação do `.workout` na web só como demonstração

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos
- **Revisa:** [ADR 0249](0249-exportar-corrida-em-workout.md) (onde a ação aparece)
- **Complementa:** [ADR 0232](0232-versao-web-para-validacao.md)

## Contexto

O usuário valida pela prévia web e não encontrou o botão do Apple Watch, que só existia no iPhone. Ele pediu para ver onde e como fica, mesmo sem funcionar.

## Decisão

- Na web, a ação aparece no mesmo lugar e nos mesmos treinos do iPhone. O toque diz que ela funciona no app do iPhone e **não cria arquivo**.
- No Android, continua sem aparecer: lá o app é de uso, e um botão que não funciona só atrapalha.

## Consequências

- A prévia fica mais fiel ao iPhone, que é a referência.
- A demonstração não prova o compartilhamento: isso continua dependendo do aparelho (P-200 e P-211 da entrega 002).
