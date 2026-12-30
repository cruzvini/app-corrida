# ADR 0272: Painel do projeto lê o Trello direto

- **Status:** Aceita
- **Data:** 2026-12-24
- **Etapa do SDLC:** gestão do projeto
- **Revisa:** [ADR 0175](0175-acompanhamento-no-board-com-painel.md)
- **Resolve a pendência do:** [ADR 0268](0268-board-no-trello.md) (o painel lê o Trello ou sai)

## Contexto

O painel do ADR 0175 lia o GitHub Project por um script e era uma foto: só mudava quando alguém o gerava de novo. Com o board no Trello (ADR 0268), ele parou. O usuário pediu um painel no Claude com base no Trello, para acompanhar o andamento do projeto.

## Decisão

- O painel é um artifact novo, **"Painel do Live Run"**: https://claude.ai/artifact/QUuXtYCCmnMTFUxWPNUndG. Ele é privado, e o painel antigo sai de uso.
- **Os dados vêm do Trello na hora em que o painel abre**, pelo conector do Trello de quem abre. Não há arquivo gerado nem passo de atualização. O botão "Atualizar" lê de novo.
- **Só leitura.** O Trello continua sendo a fonte da verdade, e nenhuma mudança se faz pelo painel.
- O painel mostra as etapas do projeto, os pontos de atenção, o board com busca e filtro, os cards concluídos por semana e o que mudou.
- O visual usa as cores e as letras do app (ADRs 0243, 0251 e 0264), com os mesmos papéis: vermelho em ação e progresso, verde só no sinal de feito e amarelo só no alerta.
- O código fica em `scripts/painel/`. O `gerar-dados.mjs`, que lia o GitHub, sai do repositório.

O painel depende de três textos na descrição dos cards:

| Texto no card | Para que serve |
|---|---|
| `Etapa N da ordem do projeto`, no épico | põe o épico na etapa N |
| `Parte do épico #N`, no card | conta o card no progresso do épico |
| `aberta em` e `fechada em`, nos cards que vieram do GitHub | data de abertura e de conclusão |

Card novo não precisa de data: a de abertura vem do próprio Trello, e a de conclusão, da passagem para "Concluído".

Descartado: **continuar no painel antigo**, que precisaria trocar todas as fontes e a página inteira; e **gerar arquivos a partir do Trello**, que voltaria a ser uma foto desatualizada.

## Consequências

- O progresso de um épico é a parte dos cards dele que está em "Concluído". Épico sem card filho aparece como "sem cards ainda", e card filho sem `Parte do épico #N` não entra na conta.
- Na pista, cada etapa vale o mesmo tamanho. Isso mostra a ordem do projeto, e não o esforço de cada etapa.
- PRs, CI, ADRs e pendências ficam fora do painel, porque não estão no Trello.
- Quem abrir o painel sem acesso ao board não vê os dados.
