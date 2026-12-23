# ADR 0230: Esteira de sete agentes em toda entrega

- **Status:** Aceita
- **Data:** 2026-12-22
- **Revisa:** a regra "não criar papéis rotulados" do `CLAUDE.md`

## Contexto

O design está decidido em detalhe (229 ADRs), mas o app só tem as cinco abas vazias. Decidir um ponto por vez deu clareza e custou tempo: em dois meses não houve nada para o usuário abrir e validar. Ele pediu uma entrega palpável logo e que o trabalho passe sempre por agentes especializados, em sequência.

## Decisão

- Toda mudança no app passa por sete agentes, um de cada vez: **Produto, UX, Design, Desenvolvedor, QA, Segurança e Tech Lead**. As definições ficam em `.claude/agents/`, e a condução, na skill `.claude/skills/entrega/`.
- Se uma etapa encontra algo que exige alteração, a entrega **volta a Produto e passa pelos sete de novo**. A etapa termina a própria análise antes de devolver, e nas rodadas seguintes cada agente olha só o que mudou.
- Bug encontrado pelo QA é aberto para o Desenvolvedor, dentro da mesma regra.
- **UX e Design podem mudar decisões de design já aceitas.** A mudança vira ADR com o motivo.
- Dentro da entrega, os agentes decidem e registram. Vai para o usuário o que envolve dinheiro, dado pessoal saindo do aparelho, ação irreversível ou mudança no foco do app. A regra de uma pergunta por vez continua valendo para essas decisões e para a concepção.
- O usuário continua dono dos critérios de aceitação e da decisão final.
- O Tech Lead fecha a esteira, depois de Segurança, porque precisa conferir todas as etapas. Os requisitos permanentes de Segurança são lidos pelo Desenvolvedor antes de começar.

## Consequências

- Cada entrega deixa um rastro legível em `docs/entregas/`, com os pareceres e as pendências de cada rodada.
- Cada rodada custa sete execuções de agente. O limite de três rodadas e a pendência baixa que não abre rodada seguram esse custo.
- Os agentes pegam erros uns dos outros, mas usam o mesmo modelo e podem errar juntos. A validação do usuário no aparelho não é substituída.
