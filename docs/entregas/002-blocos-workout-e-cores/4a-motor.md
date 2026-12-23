# 4a. Desenvolvimento, parte A: motor

- **Rodada:** 1
- **Data:** 2026-12-23
- **Regras:** RN-60 a RN-73, RN-76 e o caso da P-140 (RN-65). ADRs 0245, 0247, 0248 e 0249.
- **Dependência nova:** nenhuma.

## O que mudou

| Assunto | Onde |
|---|---|
| Blocos, doses, cinco esforços, zona e pace | `blocos.ts`, `pace.ts`, números em `parametros.ts` |
| Treino forte só 2 semanas depois da volta dos longões (P-140) | `semana.ts`, `semanasSemForte` |
| Pace nos três objetivos e tempo recente no setup | `setup.ts` |
| Tempo recente, meta e data com o plano em andamento | `ritmo.ts` e `mudarRitmo`, em `replanejar.ts` |
| Plano da 001 com os blocos novos | `atualizacao.ts` e a migração em `leitura.ts` |
| Arquivo `.workout` | `workout.ts` e `protobuf.ts` |

**Estado, versão 2.** `lerEstado` só migra o formato, porque não sabe que dia é, e liga `blocosPorAtualizar`. A primeira `abrirODia` refaz os blocos de hoje em diante, no plano, nos trechos anteriores e na cópia de desfazer, e desliga a marca. Treino cuja conta não fecha fica como estava. O app não faz nada além de chamar as duas, como já fazia.

## API nova para as telas

Tudo sai de `@app-corrida/rules-engine`.

**Bloco.** `intensidade` é `bemLeve`, `leve`, `moderado`, `forte` ou `muitoForte`. `zona` é `{ de, ate }`: aquecimento e desaquecimento são 1 e 2; os outros têm os dois iguais; a caminhada é 1 e 1. **`zona` nula no bloco = treino de antes da 002:** não mostrar zona nem a explicação. `recuperacao` ganhou `intensidade` e `zona`, nula no trote.

```ts
const longaoComFinal = acabaModerado(treino); // e não blocos.length > 1 (P-201)
const temMeta = plano.respostas.metaSegundos !== null; // e não bloco.pace !== null
```

**Tempo recente com o plano em andamento** (detalhe e Perfil):

```ts
const pedido: Pedido = { tipo: 'mudarRitmo', tempoRecente: { distanciaKm: 5, segundos: 1620 } };
// tempoRecente: null tira o tempo. meta: 3300 é a escolhida à mão; 'sugerida' volta à sugestão;
// ausente, a escolhida à mão fica e a sugerida se refaz. data é opcional.
const previa = prever(estado, pedido, contexto);
previa.valor.plano; // antes e depois: tempoRecente, paceDoLeve, metaSegundos, maiorLongaoKm, data
previa.valor.dias;  // só dia que muda de tipo ou distância
aplicar(estado, previa.valor, contexto); // e desfazer, como nas outras mudanças
```

- `descricao` diz só o que a pessoa mudou: `tempo`, `meta` e `data`, cada um nulo se não mudou. A meta sugerida que mudou junto está só em `plano`.
- Recusas: `tempoInvalido`, `dataInvalida` e `nadaMudou`.
- **Mudar o plano:** `classificarMudanca` também responde `ritmo`, e `pedidoDeRitmo(respostas)` monta o pedido. A loja já usa os dois.
- **Editar com plano em andamento:** `mudarRespostas(respostas, mudanca, { emAndamento: true })`, para o tempo não refazer a data sugerida. A loja já passa.

**Setup:** `tempoRecente` vale nos três objetivos. Em "Começando do zero", o motor o ignora fora de "Melhorar o tempo", mas o rascunho o guarda.

**Apple Watch:**

```ts
const relogio = prepararParaORelogio(estado, treino.id, contexto); // não ok: a seção não existe
relogio.valor.alertas; // { zona: true, pace: false }: escolhe o texto acima do botão
const arquivo = exportarTreino(estado, treino.id, contexto, uuid); // no toque
arquivo.valor.nomeDoArquivo; // 'live-run-limiar-7-5-km-3x1-km.workout'
arquivo.valor.bytes;         // Uint8Array, para gravar e compartilhar
```

- O UUID vem do app, um novo por arquivo. Fora do formato, a resposta é `uuidInvalido`.
- O motor não sabe a plataforma: esconder no Android e na web é da tela (RN-75).

## Como foi conferido

- **Tabela de exemplos de Produto inteira**, com e sem tempo recente: blocos, minutos, passos, alertas e nomes. **Nenhuma conta divergiu.**
- **Bytes iguais, um a um,** aos dos dois arquivos que o usuário abriu no iPhone, com o mesmo UUID. O leitor dos testes é independente do codificador e recusa campo desconhecido.
- **Migração** com três estados gravados pelo código da 001 (treino feito, sem resposta, tirado e movido, e três mudanças por desfazer), com respostas inventadas. Fora do repositório, mais 1.500 estados sorteados com o código da 001: todos abriram com os mesmos dias, tipos, distâncias e repetições. Um não desfaz a última mudança, e o código da 001 também recusa.
- **No navegador**, com a exportação web: os três estados da 001 abriram, foram gravados na versão 2, com o mesmo registro, e sem erro no console. As telas novas ainda não existem.
- `lint`, `format:check`, `typecheck` e `test:unit` verdes: 1.235 testes; no motor, 99,6% das linhas e 97% dos ramos.
- **Propriedades** sobre planos e vidas sorteados: soma dos blocos e do arquivo, 2/3 no principal, um alerta por passo, tempo recente mudado no meio. O oráculo do QA foi reescrito para as regras novas, sem usar o motor.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| Objetivo sem meta e com tempo recente | dura o meio da faixa do esforço, como os outros blocos, e não mais a previsão de Riegel |
| Só a data muda | a meta sugerida continua a de antes, como na P-40. Ela é refeita quando muda o tempo (P-230) |
| Semanas que faltam para a meta | contam do dia em que um plano novo começaria: hoje, ou amanhã se hoje já tem marcação. É a conta que o setup mostra |
| RK-5 depois de um tempo novo | conta as semanas dali em diante. Para isso, as respostas guardam `tempoInformadoEm`, só uma data |
| Desfazer o tempo recente | vale até a primeira corrida que trocou de pace ser marcada ou passar (RN-47) |
| "Começando do zero" com plano | pode informar pelo Perfil (RN-68), e o tempo segue para os planos seguintes |
| Tempo muito lento | o aquecimento pode ficar sem pace e o leve não, porque o corte de 15:00/km é por bloco (P-08) |
| Nome da corrida e caminhada no relógio | sem os 34 min, para bater com o nome do arquivo |

## No app, só o necessário

`textos/treinos.ts` (nomes dos cinco esforços e "Como fazer" do `2-ux.md`), `textos/mudancas.ts` (frases, botão e linhas de `mudarRitmo`), `textos/recusas.ts`, `estado/loja.ts`, `estado/motor.ts` e `estado/telas/` (`desenho.ts` ainda junta os cinco esforços nas três alturas da 001).

## O que falta

- **Telas:** zona e esforço no Hoje e no detalhe, oferta de pace, S2, Perfil, prévia de `mudarRitmo` com o apoio e as notas do `2-ux.md`, seção Apple Watch, faixa e raias.
- **Compartilhar:** gerar o UUID, gravar o arquivo temporário, abrir a folha, apagar depois e no "Apagar tudo" (RN-76, P-203).
- **P-200 e P-211:** conferir no relógio um arquivo gerado pelo app. O limiar e a corrida e caminhada ainda não foram abertos em aparelho.
