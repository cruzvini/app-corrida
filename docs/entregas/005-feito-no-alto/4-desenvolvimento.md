# 4. Desenvolvimento: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Etapa do SDLC:** desenvolvimento
- **Dependência nova:** nenhuma

## O que mudou

Caminhos a partir de `apps/mobile/src`.

| Assunto | Como ficou | Onde |
|---|---|---|
| Fim do topo (RN-103) | `CampoDeFeito` saiu. `TreinoNoTopo` acaba na linha, e o desenho da outra atividade tem 86 | `componentes/TreinoNoTopo.tsx`, `linha/geometriaDaAtividade.ts` |
| A peça | Sinal e palavra, a mesma no Hoje e no detalhe, fora do leitor de tela | `componentes/situacao/SituacaoDoTreino.tsx` |
| O lugar no Hoje | Função pura que recebe as larguras. Cada linha do nome e da medida mede a si mesma | `situacao/vagas.ts`, `situacao/ComSituacao.tsx` |
| A sequência (RN-108) | Um hook diz o que a tela já mostra: o feito espera a linha encher, e o resto troca na hora. Serve às duas telas | `situacao/useSituacaoMostrada.ts` |
| Detalhe | Situação na barra que não rola. O título diz "Leve, feito" ao leitor de tela | `telas/detalhe/TelaDetalhe.tsx`, `estado/telas/detalhe.ts` |
| Duração estimada (RN-107) | Some, e o espaço dela fica, também ao abrir já feito | `componentes/Medida.tsx`, `estado/telas/hoje.ts` |
| Chão do Hoje | "Próximo treino" com a cor de "Na semana", a 8 dela. "Não feito" saiu dali | `telas/hoje/partes.tsx` |

Nada muda no que é salvo, no motor de regras nem nos anúncios.

## Leituras que adotei

| Ponto | Leitura |
|---|---|
| Quando a peça é medida | no toque, e não no previsto: ela já ocupa o lugar, invisível, enquanto a linha enche. O previsto fica sem nada a mais |
| Altura da barra no detalhe | a barra reserva sempre 153 de largura, a de "Sem resposta" (152) com 1 de sobra. Não precisa medir |
| Lugar 4 | é também o último recurso da corrida, para nunca sobrepor (P-502) |
| Apoio do objetivo feito, no detalhe | a 18 do topo, como no Hoje. Era 14 |

## Critérios

Testes em `tests/unit/mobile`. "Navegador" é o app exportado para a web.

| Critério | Onde se prova |
|---|---|
| CA-131, CA-134, CA-136, CA-140, UX-88, UX-90, UX-91 | `telas/hoje`, `componentes/situacao` e navegador |
| CA-132, CA-133, UX-87 | `componentes/linha/LinhaDoTreino`, `componentes/situacao` e navegador |
| CA-137, DS-61 a DS-64 | navegador; a escolha do lugar, em `componentes/situacao/vagas` |
| CA-135 | navegador, com "Semana 14 de 20, fase específica". **Não montei o rótulo mais longo**: o Design o conferiu no protótipo |
| CA-138 | navegador, com a confirmação de "semana mais leve" |
| CA-139, UX-86, UX-89, DS-65 | `telas/replanejar`, `estado/telas` e navegador |
| CA-141 | `telas/hoje` e `estado/telas`. Leitor de tela de verdade, não |
| CA-142 | navegador a 130 e 200%, e movimento reduzido |
| CA-143, DS-60, DS-66 | `componentes/situacao` e navegador, claro e escuro |
| CA-144 | navegador, comparação ponto a ponto |

Testes que mudaram por decisão: os que procuravam `campo-de-feito`, a situação embaixo da data e a duração nula no feito.

## Conferido no navegador

- **Previsto, descanso e objetivo:** 9 telas do Hoje, em 375 e 390, a 100, 130 e 200%. As 54 capturas são idênticas às da versão anterior.
- **Lugares:** 16 treinos em 375 e 390, de 100 a 200%. A tabela do Design se repete. A peça encosta na margem direita, na linha de base do vizinho, com 1 de tolerância.
- **Marcar:** a linha do treino só se move na outra atividade a 200% (49), como o Design mediu. Reabrir dá a mesma posição, também em "10,5 km" e "16,5 km".
- **Detalhe:** a altura da barra é a mesma nas quatro situações, de 48 a 93 conforme a letra, e o voltar não se move. Com a tela rolada, "Feito" aparece depois da linha.
- **Toque no "Feito":** no Hoje abre o detalhe; no detalhe, nada. Continua feito.
- Nenhum erro de página.

## Pendências

- **P-502 (nova, baixa, Design):** "Corrida e caminhada" com "Não feito" e letra perto de 124% abre linha própria.
- **P-500:** mais um dado. Na outra atividade, "Não feito" já abre a linha própria a 124% em 375 e a 130% em 390, antes de "Feito" (cerca de 140%).

## Para o QA

- Marcar com uma confirmação na tela encolhe o aviso em 34, porque "Desfazer" sai, e o topo sobe junto. É regra do aviso, e não desta entrega (exceção da RN-107).
- No Jest não há layout: a situação só fica visível depois que o teste informa as larguras (`vaga-nome` e `situacao-escondida`).

## Limites

- **Nada em aparelho.** Falta ver no iPhone a linha de base das fontes, a medição ao abrir a tela já feita e o leitor de tela.

## Comandos

`lint`, `format:check`, `typecheck` e `test:unit` verdes, com 1.737 testes. Depois da suíte só mudou um comentário em `tema/movimento.ts`, e rodei de novo os três primeiros.

VEREDITO: aprovado
