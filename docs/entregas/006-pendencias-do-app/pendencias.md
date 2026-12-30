# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-600 | 1 | UX | Desenvolvedor | Baixa | Rolagens automáticas que já existiam não consultam "Reduzir Movimento" | Aberta, para depois da entrega |
| P-601 | 1 | Design | UX | Baixa | "Não vou fazer", no Hoje, sempre passa por uma folha e deixa uma confirmação no alto; a seção 4 da UX descreve um toque direto | Aberta, com solução nesta entrega |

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

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
