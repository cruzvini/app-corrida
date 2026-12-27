# Pendências

Aberta por qualquer agente. Só fecha depois de passar por todas as etapas na rodada seguinte.

| ID | Rodada | Aberta por | Responsável | Severidade | O que é | Estado |
|----|--------|------------|-------------|------------|---------|--------|
| P-500 | 1 | UX | Produto | Baixa | Outra atividade de nome largo não cumpre à risca a RN-107 (letra grande) nem a CA-140 ("Não feito") | Aberta |

## Detalhes

### P-500: outra atividade de nome largo, no Hoje

- **Caminho:** dia só com "Superiores", em 375. O nome ocupa quase a linha toda, e sobram cerca de 68 pt (estimativa pelo código, a confirmar por Design).
- **Dois efeitos:**
  1. Com letra padrão, "Feito" cabe ao lado do nome, mas "Não feito" não: ele desce para a linha de "Hoje não tem corrida." A CA-140 pede o mesmo lugar para os dois.
  2. Com letra grande, pode não haver espaço livre em nenhuma linha. "Feito" ganha uma linha própria, e o desenho desce ao marcar. A RN-107 pede que nada se mova.
- **Por que não dá para cumprir tudo:** reservar o espaço no previsto quebraria a CA-144, e reduzir o nome também.
- **O que vale nesta entrega (`2-ux.md`, seção 1):** a lista de lugares. No efeito 2, a linha abre no toque, antes de a linha encher, para o desenho não pular depois.
- **Sugestão para Produto:** aceitar os dois como exceção da RN-107 e da CA-140.

<!--
### P-01: título
- Passos ou caminho no código:
- Obtido:
- Esperado (RN, CA ou especificação):
- Evidência:
- Correção (rodada N):
-->
