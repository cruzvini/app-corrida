# ADR 0262: Registro do treino numa folha só, que nunca abre sozinha

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Revisa:** [ADR 0240](0240-marcar-e-mudar-o-treino-onde-ele-aparece.md) (pendentes e outra atividade do dia)
- **Complementa:** [ADR 0256](0256-grupos-musculares-como-registro.md) e [ADR 0257](0257-comentario-livre-por-treino.md)

## Contexto

Quem toca em "Feito" acabou de treinar e quer guardar o celular. O usuário pediu para dizer o que treinou, comentar e desmarcar. Os três dependem de marcar, e marcar não pode ficar mais lento.

## Decisão

- **Marcar continua em um toque** e não abre nada. Ao lado de "Feito" aparece um botão, que pode ser ignorado: "Dizer o que treinei", na musculação, ou "Comentar".
- **Uma folha, "Como foi?"**, com os grupos (só em musculação feita) e o comentário.
- **"Desmarcar" fica onde estava "Marcar"**, com a mesma palavra no Hoje, nos pendentes e no detalhe. O "Trocar" dos pendentes sai.
- **Os pendentes não ganham o botão de registro:** ele empurraria a próxima linha enquanto a pessoa responde. O nome abre o detalhe, que tem o registro.
- Fechar com texto não salvo pergunta, e falha ao salvar não fecha a folha.

Descartado: abrir a folha ao marcar, que vira pedágio em todo treino; e os dez grupos direto no Hoje, que tirariam o resto da tela.

## Consequências

- Trocar "Fiz" por "Não fiz" passa de um para dois toques.
- O app ganha dois diálogos, para apagar o comentário e para descartar o texto.
- A folha passa a conviver com o teclado, o que hoje nenhuma faz.
