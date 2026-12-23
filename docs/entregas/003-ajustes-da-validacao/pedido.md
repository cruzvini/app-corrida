# Entrega 003: ajustes da validação

- **Data:** 2026-12-23
- **Origem:** validação do usuário na prévia web da 002
- **Base:** `feat/002-blocos-workout-e-cores`

## O que o usuário pediu (literal)

> a mudança de plano em melhorar o tempo numa distancia ta esquisito, reforce as etapas de UX do fluxo de mudança de plano como um todo.
> Precisa melhorar na parte de treinos de musculação, onde aparece por dia na tela "Hoje", como não tem a distãncia, fica essa parte vazia, estude a melhor opção, talvez adicionando um emoji no lugar da quilometragem.
> Sobre musculação tbm, quando é marcado como feito, precisa habilitar a opção de desmarcar tbm e quando marcado o feito, habilitar a possibilidade de adicionar/alterar o que foi feito, se foi costas, peito, posteriuor...
> Acho que essa etapa ainda vai entrar com as implementações do Piu, mas nos treinos de corrida tbm quero ter a possibilidade de adicionar algum comentário
> Sobre as cores, pode haver as exceções quando for alertas em amarelo, treino marcado como feito com o sinalzinho em verde...
> Quando um treino é amrcado como não feito, não insere nenhum simbolo no dia para identificar isso sem precisar abrir o detalhe
> Sobre o botão de exportar o workout, não entendi pq não aparece no wireframe, veja se consegue adicionar mesmo que sem funcionar, para ter ideia de onde e como vai ser o botão
> Na tela Hoje, disponibilizar a opção de correr pro lado (passado ou futuro) pra ver outras semanas

## O que foi reproduzido na prévia, antes da esteira

| # | Pedido | O que acontece hoje |
|---|---|---|
| 1 | Mudar o plano | Plano "Completar 10 km" até 11 abr. "Mudar o plano", "Mudar outras respostas", "Editar" no objetivo, "Melhorar o tempo numa distância", "Salvar": o app **descarta a data que o plano já tinha**, abre uma tela solta "Data do objetivo", vazia, sem dizer por que ela apareceu nem quantas faltam, e depois ainda pede o tempo recente. Todos os botões dizem "Salvar", mas nada é salvo no plano até "Ver o que muda" e confirmar. A entrada também é dupla: uma folha com três opções e, na terceira, outra lista com cinco "Editar" |
| 2 | Musculação na faixa | O dia só de força tem o espaço da quilometragem vazio e "Força" solto embaixo. No topo do Hoje, só o nome, sem desenho |
| 3 | Desmarcar musculação | Dia só de força: há "Desmarcar". Dia com corrida e força: a linha "Superiores" vira "Feito", **sem como desmarcar** no Hoje |
| 4 | O que foi feito na musculação | Não existe |
| 5 | Comentário na corrida | Não existe. Os ADRs 0048, 0055 e 0056 tratam do feedback para o Piu, que é de outra etapa |
| 6 | Cores | O selo de feito é vermelho e o alerta é âmbar escuro |
| 7 | Não feito sem símbolo | O "x" existe, mas (a) **fica escondido atrás da barra de abas** quando o Hoje tem mais conteúdo, porque as marcas são a última linha da faixa, e (b) não aparece quando o dia tem um treino não feito e outro ainda previsto (P-260 da 002) |
| 8 | Botão do `.workout` | Só existe no iPhone (RN-75), e a prévia é web |
| 9 | Outras semanas no Hoje | A faixa mostra 7 dias fixos, de 3 antes a 3 depois |

## Leitura adotada

- **Comentário na corrida entra agora**, guardado só no aparelho. Quando o Piu existir, ele passa a ler. Nada vai para IA nesta entrega.
- **Cores:** verde para o sinal de feito e amarelo para alerta são exceções à regra 60-30-10, pedidas por ele. O vermelho continua na ação e na linha do treino.
- **Botão do `.workout` na prévia web:** aparece no lugar certo e, ao tocar, diz que funciona no iPhone. No Android continua sem aparecer.
- **Emoji** foi sugestão dele, com liberdade para uma opção melhor.
- Continua tudo no aparelho, sem login, Strava nem IA.
