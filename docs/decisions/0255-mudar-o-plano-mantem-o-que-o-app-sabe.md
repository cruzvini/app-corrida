# ADR 0255: Mudar o plano mantém o que o app já sabe

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos
- **Revisa:** [ADR 0236](0236-replanejar-por-regras-sem-ia.md) (mudança 4) e [ADR 0248](0248-pace-em-qualquer-objetivo.md) (data ao trocar outras respostas)

## Contexto

Na validação, trocar "Completar 10 km" por "Melhorar o tempo" descartou a data que o plano já tinha, porque ela era sugerida, e abriu um campo de data vazio, sem explicação. No setup, refazer a sugestão faz sentido: a pessoa ainda está respondendo. Com o plano em andamento, a data já é dela.

## Decisão

- Com o plano em andamento, **trocar uma resposta não apaga as outras**. A data fica, sugerida ou não. Se o prazo não basta, o risco avisa e oferece outra.
- **Só a distância pode faltar.** A data vem preenchida, também em "Melhorar o tempo"; o tempo recente é opcional e oferecido uma vez.
- A meta fica enquanto a distância for a mesma.
- **O que faz recomeçar não muda:** data, tempo recente e meta continuam o plano; o resto recomeça da semana 1, partindo do que a pessoa já corre. O app diz qual dos dois antes de confirmar.

O detalhe está nas RN-78 a RN-81 de [`1-produto.md`](../entregas/003-ajustes-da-validacao/1-produto.md).

Descartado: continuar o plano ao trocar entre "Completar" e "Melhorar o tempo". Os treinos fortes e o longão de pico são outros, e a emenda pede regra própria. Fica para depois.

## Consequências

- Mudar o objetivo pode levar só a escolha dele e a confirmação.
- Quem encurta a distância fica com um prazo folgado, que o plano já sabe esticar (RN-19).
- No setup do primeiro plano e no plano depois do concluído, as sugestões continuam sendo refeitas.
