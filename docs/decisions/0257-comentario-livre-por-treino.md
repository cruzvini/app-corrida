# ADR 0257: Um comentário por treino, editável e só no aparelho

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** concepção e requisitos
- **Revisa:** [ADR 0048](0048-feedback-opcional-no-card-do-hoje.md) (vale em qualquer atividade e sem o Piu) e [ADR 0056](0056-feedback-pode-ser-apagado-nao-editado.md) (edição e quantidade)
- **Complementa:** [ADR 0028](0028-feedback-do-usuario-como-contexto.md), [ADR 0055](0055-feedback-salvo-antes-da-analise.md) e [ADR 0231](0231-primeira-entrega-no-aparelho.md)

## Contexto

O usuário quer comentar os treinos agora, sem esperar o Piu. Os ADRs de feedback foram escritos para um texto que a IA analisa: por isso não se editava, e cada texto era uma análise.

## Decisão

- **Um comentário por treino**, feito ou não feito, de hoje ou passado, em qualquer atividade. Até 500 caracteres, opcional, com editar e apagar a qualquer momento.
- **O app não interpreta o texto** e não promete resposta.
- **Fica no aparelho.** Não entra em arquivo exportado, registro de mudanças nem mensagem de erro.
- Desmarcar, mover ou recomeçar o plano não apaga o comentário. Apagar é definitivo e vale também para a cópia de desfazer.
- **É o mesmo campo que o Piu vai ler**, e não um segundo. Antes de enviar qualquer comentário, inclusive os antigos, o app pede a autorização da pessoa.

Descartado: vários comentários por treino, que só fariam sentido com uma análise para cada; e esperar o épico do Piu.

## Consequências

- O texto pode ter dado de saúde e fica com o plano, sem cifra própria, como o resto do estado.
- O épico do Piu decide o que fazer com um texto editado depois de analisado.
- O estado salvo ganha campos e sobe de versão (ADR 0245).
