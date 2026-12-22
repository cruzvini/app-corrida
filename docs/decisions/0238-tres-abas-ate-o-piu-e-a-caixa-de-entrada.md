# ADR 0238: Três abas até o Piu e a caixa de entrada existirem

- **Status:** Aceita
- **Data:** 2026-12-22
- **Revisa:** [ADR 0034](0034-navegacao-por-abas-com-hoje-no-centro.md), [ADR 0086](0086-mensagem-abre-em-tela-propria.md), [ADR 0147](0147-icone-do-hoje-elevado.md) (número de abas), [ADR 0158](0158-rodape-fixo-do-detalhe.md) (barra de abas no detalhe) e [ADR 0193](0193-cabecalho-do-perfil.md)
- **Complementa:** [ADR 0231](0231-primeira-entrega-no-aparelho.md) e [ADR 0236](0236-replanejar-por-regras-sem-ia.md)

## Contexto

A barra tem cinco abas. Nesta entrega, a conversa com o Piu não existe, e Notificações não recebe mensagem de ninguém: só registraria o que a própria pessoa mudou. Duas das cinco abas seriam telas de explicação, tocadas uma vez e abandonadas, e a do Piu repetiria atalhos que já estão no Plano e no treino.

A HIG da Apple diz que menos abas facilitam a navegação e que aba não deve sumir nem ser desativada conforme o conteúdo. As duas orientações cabem juntas: a aba entra na versão que traz a função e fica.

## Decisão

- A barra tem **três abas: `Plano · Hoje · Perfil`**, com o Hoje no centro.
- O registro do que mudou vira a tela **"Mudanças no plano"**, aberta pela aba Plano. Cada mudança abre no lugar, sem tela própria.
- As mudanças de plano ficam onde a pessoa está quando precisa delas: no Hoje, no detalhe do treino e no Plano (ADR 0240).
- **A volta das abas:** o Piu entra entre Plano e Hoje, e Notificações, entre Hoje e Perfil, cada uma na versão em que a função funcionar. A ordem do ADR 0034 fica completa, e nenhuma aba que já existia muda de lado. Com Notificações, o registro continua no Plano, e a caixa de entrada fica com o que chega sem a pessoa pedir.
- Telas abertas por cima (detalhe do treino, Mudanças no plano, Mudar o plano) **cobrem a barra de abas**. O rodapé delas é das ações.
- O Perfil começa pelos dados. Sem nome e e-mail (ADR 0234), não há avatar nem cabeçalho de pessoa.

## Consequências

- Nenhuma aba parece defeito, e tudo o que aparece funciona.
- A RN-48 e a RN-49 de Produto precisam ser reescritas (P-01 da entrega 001).
- A casca do app perde duas rotas, e o componente da barra passa a aceitar três ou cinco abas.
- Quem viu as telas desenhadas vai notar a falta do Piu. É temporário, e o app não promete data.
