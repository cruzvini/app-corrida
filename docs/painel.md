# Painel do projeto

Painel com o andamento do Live Run (ADR [0272](decisions/0272-painel-le-o-trello.md)): https://claude.ai/artifact/QUuXtYCCmnMTFUxWPNUndG (privado).

Ele lê o [board do Trello](https://trello.com/b/CTSU0zLf) quando abre, pelo conector do Trello, e o botão "Atualizar" lê de novo. O board é a fonte da verdade: nada é decidido ou mudado pelo painel.

Ele mostra:

- as etapas do projeto, numa pista em que uma volta é o projeto inteiro;
- o que pede atenção, quando houver;
- o board, com busca e filtro por etiqueta;
- os cards concluídos por semana;
- o que mudou no board.

## O que os cards precisam ter

| Texto na descrição | Para que serve |
| --- | --- |
| `Etapa N da ordem do projeto`, no épico | põe o épico na etapa N |
| `Parte do épico #N`, no card | conta o card no progresso do épico |

## Quando aparece em "Pede atenção"

- Card em Revisão: espera o seu merge.
- Prazo vencido.
- Card em andamento sem atividade há 7 dias ou mais. Épico não conta.
- Épico com todos os cards prontos, que já pode ser fechado.
- Card em Concluído sem a marca de concluído no Trello.

## Como mudar o painel

O código fica em `scripts/painel/`:

| Arquivo | O que tem |
| --- | --- |
| `dados.json` | título e as três leituras do Trello |
| `dados.js` | como as respostas viram linhas, e as contas |
| `painel.js`, `painel.css`, `index.html` | o desenho |
| `montar.mjs` | gera os documentos do artifact, com as fontes do app embutidas |

1. Se alguém editou um texto direto no artifact, trazer a mudança para cá antes.
2. Gerar os documentos: `node scripts/painel/montar.mjs <pasta-de-saida>`.
3. Pedir ao Claude para gravar no artifact os que mudaram.
