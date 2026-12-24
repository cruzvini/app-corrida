# ADR 0260: Situação de cada treino na faixa, com feito em verde e alerta em amarelo

- **Status:** Aceita (revisada pelo ADR 0269)
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos
- **Revisa:** [ADR 0251](0251-paleta-pista.md) (cor do feito e do alerta) e [ADR 0252](0252-faixa-e-listas-so-com-texto.md) (marca do dia com dois treinos)

## Contexto

O usuário não viu sinal no dia de um treino não feito: ele some quando o mesmo dia tem outro treino previsto. Ele também abriu duas exceções à regra 60-30-10: verde no feito e amarelo no alerta.

## Decisão

- A faixa diz a situação de **cada** treino do dia. **Não feito aparece sempre**, e a marca nunca fica coberta.
- **Verde só no sinal de feito. Amarelo só em alerta** (risco e erro). Não feito e sem resposta são neutros.
- O vermelho continua na ação e na linha do treino.
- Nenhuma informação depende só da cor.

Descartado: não feito em vermelho, que é a cor de ação e soaria como bronca (ADR 0033).

## Consequências

- UX e Design definem a forma das marcas, os tons e o contraste nos dois temas.
- Verde e amarelo não podem ser usados para mais nada.
