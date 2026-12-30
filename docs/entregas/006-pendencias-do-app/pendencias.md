# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-600 | 1 | UX | Desenvolvedor | Baixa | Rolagens automáticas que já existiam não consultam "Reduzir Movimento" | Aberta, para depois da entrega. O Hoje já consulta; faltam detalhe, folhas e setup |
| P-601 | 1 | Design | UX | Baixa | "Não vou fazer", no Hoje, sempre passa por uma folha e deixa uma confirmação no alto; a seção 4 da UX descreve um toque direto | Aberta, com a solução do Design no código. Falta ajustar as tabelas da `2-ux.md` |
| P-602 | 1 | Desenvolvedor | Produto | Baixa | Plano novo que começa entre o fim do prazo da recuperação e a segunda-feira da volta tem leves de 11 km antes das de 5, e treino forte já na 2ª semana | Aberta, com a regra literal nesta entrega |
| P-603 | 1 | Desenvolvedor | Produto | Baixa | Mover uma leve à mão para uma semana da volta leva a distância dela, acima do teto | Aberta, com a regra literal nesta entrega |
| P-604 | 1 | Desenvolvedor | Produto | Baixa | Os números da CA-145 e da tabela por nível valem para um prazo folgado; com a data sugerida, a 2ª e a 3ª semanas têm mais longão | Aberta. A regra está certa; falta dizer a condição |
| P-605 | 1 | Desenvolvedor | Desenvolvedor | Baixa | Três sequências sorteadas, em 1.500, quebram a prévia ou a coerência do motor. Já acontecia na `main` | Aberta, para depois da entrega |
| P-606 | 1 | Desenvolvedor | Design | Baixa | Em 390, "Corrida e caminhada" de 34 min não feita abre linha própria com letra de 127 a 129%; o `3-design.md` e o ADR 0278 dizem que não abre | Aberta. Falta corrigir a medida nos dois; nada a mudar no app |

## Detalhes

### P-600: rolagem automática com movimento reduzido

- Caminho no código: `scrollTo` com `animated: true` fixo em `TelaHoje.tsx`, `TelaDetalhe.tsx`, `FolhaDeMudanca.tsx`, `Folha.tsx` e `setup/campos.tsx`.
- Obtido, pela leitura do código: a tela desliza até o destino mesmo com "Reduzir Movimento" ligado. Falta confirmar no iPhone.
- Esperado: mudar de posição sem percurso, como a faixa do Hoje e a RN-120.
- Por que é baixa: são percursos curtos, e o conteúdo chega ao mesmo lugar.
- Fora desta entrega: só a rolagem nova, da RN-120, já nasce certa. Se a função do Hoje for a mesma, a correção dela entra junto.

### P-601: "Não vou fazer" no treino do topo

- Caminho: Hoje, "Mudar treino", "Não vou fazer", "Tirar este treino" ou "Seguir sem esse treino".
- Obtido, no app: nos dois botões, a folha fecha, a tela vai ao alto, e aparece "Pronto. {Treino} de hoje saiu do plano.", com "Desfazer". O leitor de tela diz essa frase. Não existe toque direto de "Não feito" no treino do topo.
- Descrito na `2-ux.md`, seção 4: vibra, diz "Não feito", e a tela rola só o necessário até o nome. Isso esconderia a confirmação e o "Desfazer".
- Falha real, em 375 × 667 com letra a 200% (a 135% cabe): no alto, "Não feito" fica cortado ou abaixo da parte visível (CA-160).
- O que vale nesta entrega (`3-design.md`, seção 1): continua indo ao alto e, se "Não feito" não couber, desce só o que falta, com a confirmação inteira à vista. Ir ao alto mesmo com "Não feito" já à vista é a exceção da CA-160 que a UX já previa para "Dá para encaixar…"; aqui ela vale também para "Tirar…?".
- Para UX: ajustar as duas tabelas da seção 4 na próxima rodada que abrir por outro motivo.

### P-602: os dias entre a recuperação e a volta

- Só acontece com objetivo que não caiu no domingo. Exemplo: 42,2 km na quarta 31/03/2027. O prazo da RN-41 acaba na quarta 21/04, e a RN-114 põe a 1ª semana da volta na segunda 26/04.
- Avançado, 5 corridas, plano novo na quinta 22/04. Obtido: quinta a domingo com três leves de **11 km**; depois, semanas de 38 km (leves de 5), 50 km (leves de 8) e 63,5 km. A semana de 50 km já tem progressivo e limiar, porque a RN-65 conta as duas semanas desde o começo do plano.
- Antes da regra, a semana de entrada já era assim, e a de forte também.
- Sugestão: nesses dias, a leve ficar em 5 km, e o treino forte esperar a 3ª semana da volta também em plano que começa depois da recuperação.
- Não implementei porque a RN-112 fala em duas semanas, a RN-114 diz quando a primeira começa, e a RN-112 diz que a RN-65 não muda.

### P-603: leve movida à mão

- Caminho: na sexta 07/05/2027, 2ª semana da volta, a leve de 11 km da segunda 10/05 pode ir para hoje, no lugar da leve de 8. Na 1ª semana, a de 8 pode entrar no lugar de uma de 5.
- É escolha da pessoa, com a distância à vista, e a RN-114 só cita data, tempo e plano inteiro. Na semana de volta de uma pausa (RN-40), o motor recusa o equivalente.
- Falta Produto dizer se a volta das leves deve recusar também.

### P-604: a condição dos números da CA-145

- Com o objetivo novo em cerca de 27 semanas (a medição do `pedido.md`), o motor dá exatamente 38, 50 e 63,5 km, com longões de 18, 18 e 19,5.
- Com a data sugerida, de 16 semanas, o longão sobe toda semana: 38, **51,5** e **65** km, com longões de 18, 19,5 e 21. As leves são as mesmas: 5, 8 e 11.
- A diferença vem da RN-19, que estica a progressão, e não da RN-112.

### P-605: falhas raras que já existiam

- Achadas ao comparar o motor antes e depois da divisão, com 1.500 pessoas sorteadas e 80 ações cada. As três aparecem iguais no motor da `main`.
- `viverAoAcaso` com 80 passos, `sorteio(9_000_000 + i)` e começo em 04/01/2027:
  - `i = 220`: a prévia de tempo recente mostra um dia que não muda;
  - `i = 227`: mudar o tempo recente é recusado como incoerente;
  - `i = 1222`: a prévia de data nova não mostra um dia que muda (RN-42.2).
- Todas vêm depois de mover ou tirar treinos na mesma semana. O teste do repositório usa outras sementes e passa.

### P-606: a linha própria em 390

- Medido na web, em 390, com 34 min e 3,3 km, que o Plano A gera. Espaço entre o número e o sinal: 7,9 a 126%, 6,8 a 127% e 4,6 a 129%. A 130%, "Não feito" vai para o espaço da duração.
- Esperado, pela tabela da seção 2 do `3-design.md`: "nunca". Com 35 e 38 min, a tabela está certa.
- Por que é baixa: nada fica cortado, a RN-119 aceita a linha própria, e nenhum tamanho de letra do iPhone cai na faixa. A DS-72, a 123,5%, passa.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
