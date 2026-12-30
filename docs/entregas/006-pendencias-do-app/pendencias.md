# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-600 | 1 | UX | Desenvolvedor | Baixa | Rolagens automáticas que já existiam não consultam "Reduzir Movimento" | Aberta, para depois da entrega |

## Detalhes

### P-600: rolagem automática com movimento reduzido

- Caminho no código: `scrollTo` com `animated: true` fixo em `TelaHoje.tsx`, `TelaDetalhe.tsx`, `FolhaDeMudanca.tsx`, `Folha.tsx` e `setup/campos.tsx`.
- Obtido, pela leitura do código: a tela desliza até o destino mesmo com "Reduzir Movimento" ligado. Falta confirmar no iPhone.
- Esperado: mudar de posição sem percurso, como a faixa do Hoje e a RN-120.
- Por que é baixa: são percursos curtos, e o conteúdo chega ao mesmo lugar.
- Fora desta entrega: só a rolagem nova, da RN-120, já nasce certa. Se a função do Hoje for a mesma, a correção dela entra junto.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
