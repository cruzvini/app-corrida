# 4a. Desenvolvimento, parte A: motor

- **Rodada:** 1
- **Data:** 2026-12-23
- **Regras:** RN-78 a RN-87, RN-89 e RN-93. P-302, P-303 e a parte do motor da P-310.
- **Dependência nova:** nenhuma.

## O que mudou

| Assunto | Onde |
|---|---|
| Trocar resposta, continua ou recomeça, data que não cabe | `edicao.ts`, novo |
| Comentário e grupos | `registro.ts` e `comentarios.ts`, novos |
| Desmarcar "Não fiz", desfazer com comentário | `estado.ts` |
| Nenhuma mudança apaga comentário | `replanejar.ts` |
| Faixa do Hoje | `faixa.ts`, novo |
| Estado na versão 3 | `leitura.ts` |

**O registro não fica dentro do treino.** Está em `estado.registros`, ligado pelo id. Assim, a cópia de desfazer nunca tem o texto, apagar apaga de verdade, o pendente refeito começa sem nada e nenhuma conta do plano o enxerga.

## API para as telas

Tudo sai de `@app-corrida/rules-engine`.

### Mudar o plano

```ts
const inicio = respostasParaMudar(estado, hoje)!;
const respostas = editarRespostas(estado, inicio, { objetivo: 'melhorarTempo' }, hoje, { recomecar });
// recomecar: só em "Recomeçar do meu ponto de hoje". A loja já passa.

const efeito = efeitoDaEdicao(estado, respostas, hoje, { recomecar });
efeito.tipo;    // 'nada' | 'incompleta' | 'continua' | 'recomeca': a linha acima do botão
efeito.erros;   // em 'incompleta'. "Falta só a distância": há erro de 'distanciaKm' com 'obrigatorio'
efeito.desde;   // o dia em que recomeça; efeito.antesDoInicio troca o texto
efeito.mudou;   // ['objetivo', 'meta'], para o antes e depois
efeito.naoMuda; // ['data', 'corridasPorSemana', 'atividades'], para "Não muda:"
efeito.antes;   // e efeito.depois: respostas completas. A meta de `depois` é a que será gravada

dataNaEdicao(estado, respostas, hoje);
// { tipo: 'doPlano', data } | { tipo: 'trocada', data, antes } | { tipo: 'sugerida', data, prazo }
// { tipo: 'naoCabe', data, antes, motivo: 'antesDoInicio' | 'longeDemais', prazo }
// { tipo: 'faltaDistancia' } | { tipo: 'semData' }
limitesNaEdicao(estado, respostas, hoje, { recomecar }); // { min, max } do calendário
```

- **Prévia:** `previa.efeito` tem o mesmo formato, e é nulo em mudança de um treino só. `parteDe` é `{ longaoKm, etapa }`: na prévia, o longão é o do plano já montado. Use o dela no apoio.
- **"Voltar para {data}":** editar com `dataDoObjetivo: antes`. **"Voltar à sugestão":** `metaSegundos: undefined`.
- **Alternativa de risco:** `acoes.trocarEdicao(alternativa.respostas)`, como hoje.
- **Setup:** continua com `mudarRespostas`, que perdeu a opção `emAndamento`.

### Marcar e registrar

```ts
desmarcar(estado, id, contexto);         // agora também o "Não fiz" de um dia passado
registroDoTreino(estado, id);            // { comentario: 'Perna pesada', grupos: ['costas'] }
oQueRegistrar(estado, id, hoje);         // { comentario: true, grupos: false }: que botão mostrar
salvarRegistro(estado, id, { comentario, grupos }, contexto);
tamanhoDoComentario(texto);              // o contador. O limite é LIMITES.comentario
GRUPOS;                                  // os dez, na ordem
```

- `salvarRegistro` salva tudo ou nada. Mande só o que mudou: campo ausente fica, `comentario: null` apaga, `grupos: []` tira todos.
- Recusas: `treinoNaoExiste`, `semResposta`, `semGrupos`, `comentarioVazio` e `comentarioLongo`.
- **Quando mostrar "Desmarcar" num não feito:** `treino.data < hoje && treino.passouPara === null`.
- Leia sempre com `registroDoTreino`, e não em `estado.registros`: ele esconde os grupos de quem foi desmarcado.

### Faixa

```ts
const faixa = faixaDoHoje(estado, hoje); // guarde até o estado ou o dia mudar
faixa.aoAbrir;                           // 7 dias, hoje no meio
faixa.semanas[faixa.paraFrente!];        // para onde a seta leva a partir de aoAbrir. Nulo: apagada
semana.plano;   // 'atual' | 'anterior' | 'misto' | 'nenhum': o nome no cabeçalho
semana.semana;  // número, volume, longão e etapa, para o texto da semana sem dias
semana.semDias; // 'semDetalhe' | 'appFechado' | 'semPlano' | null
semana.objetivo;                         // { data, distanciaKm } | null
dia.tipo;       // 'treino' | 'descanso' | 'semDetalhe' | 'appFechado' | 'semPlano'
dia.treinos;    // [{ treino, situacao }], a corrida primeiro: uma marca para cada um
```

Depois da primeira parada, a seta anda de um em um em `semanas`, e nas pontas apaga.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| Treino comentado, desmarcado e levado para depois de hoje, e o plano muda | não dá para ficar no dia dele. Fica em **hoje, como não feito**, e o plano novo começa amanhã. Desfazer o devolve |
| Encaixar um treino no lugar de uma corrida desmarcada com comentário | recusa nova, `corridaComentada`: "Já tem corrida com comentário." |
| Desfazer uma mudança que criou um treino já comentado | recusa nova, `treinoAfetadoComentado`: "Não dá mais para desfazer: um treino afetado já tem comentário." |
| Objetivo de hoje desmarcado, com comentário e adiado | vira uma leve, como já acontecia, e mantém o comentário |
| Só grupos, sem comentário, num treino desmarcado | não seguram o treino: a RN-85 protege o comentário |
| 500 caracteres | um emoji simples vale um, e espaço nas pontas não conta nem fica |
| Comentário salvo maior que 500 | só com arquivo alterado: abre inteiro, sem corte |
| "Não fiz" que veio de "Tirar", com o dia já passado | volta a sem resposta, e a mudança fica como desfeita |
| Meta com outro nível, outras corridas ou outra data | continua a mesma, também a sugerida. A sugerida só se refaz com outra distância ou outro tempo |

Os dois textos novos são meus e precisam do aval de UX (P-330).

## Como foi conferido

- **Estados reais:** seis arquivos, três gravados pelo código da 001 e três pelo da 002, todos com respostas inventadas. Fora do repositório, mais 600 estados sorteados com o código da 002: todos abriram iguais, e os 372 que tinham o que desfazer desfizeram.
- **Propriedades** sobre vidas sorteadas: nenhum comentário some, nenhum registro muda o plano, trocar respostas e voltar é nada, a prévia faz o que a edição disse e todo treino aparece uma vez na faixa. Uma ação do sorteio é o pior caso: comentar, desmarcar, mover e mudar o plano.
- **A prova pega o erro:** tirei, uma por vez, as três proteções do comentário, e as propriedades falharam nas três. Com elas, 3.900 vidas passaram.
- **Defeitos que elas acharam, já corrigidos:** mudar a data era recusado com um treino de hoje comentado, em três situações; e uma data abandonada em "Sem objetivo" impedia de informar o tempo recente.
- `lint`, `format:check`, `typecheck` e `test:unit` verdes: 1.598 testes. No motor, 99,7% das linhas e 97,1% dos ramos.
- **Não abri o app no navegador:** nada disto aparece antes das telas.

## O que falta

- **Loja:** a ação de salvar o registro. Ela precisa **esperar a gravação**, porque a folha só fecha se salvou (`2-ux.md`, seção 2), e hoje a loja mostra antes e grava depois.
- **Telas:** tudo o que a seção da API oferece ainda não aparece. As de "Mudar o plano" são as antigas, já com a data e a meta certas.
- **Texto:** trocar "Você ainda não mudou nada." por "O plano já está assim. Nada muda."
- **Limite conhecido:** se o app abre no meio de uma semana que ainda não tinha treinos, os dias anteriores dela aparecem como descanso, como na 001. O estado não guarda quando o app foi aberto.
- **Limite conhecido:** se o dia vira com "Mudar o plano" aberto e a corrida mais longa conhecida muda com ele, a edição pode dizer que recomeça sem a pessoa ter trocado nada. Já era assim na 002.

VEREDITO: aprovado
