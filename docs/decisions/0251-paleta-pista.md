# ADR 0251: Paleta Pista, com o vermelho só em ação, linha do treino e feito

- **Status:** Aceita (revisada pelos ADRs 0260 e 0264)
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0242](0242-a-linha-do-treino.md) (cor da linha e do feito), [ADR 0243](0243-azul-pista-e-barlow.md) (cor; a tipografia continua) e [ADR 0244](0244-telas-sem-card-e-componentes-novos.md) (cor de escolha, aba e progresso; campo de feito)

## Contexto

O usuário não gostou do azul-pista e pediu a regra 60-30-10, com a cor mais viva nos 10%. Entre sete paletas, escolheu a "Pista, refeita". Faltava decidir o que ela não mostrava: links, risco, escolhas, tema escuro, ícone e abertura.

## Decisão

- **60, o chão:** `#F7F5F3` no claro e `#121011` no escuro.
- **30, o topo:** `#2A2729` nos dois temas, em Hoje, detalhe, alto do Plano, plano concluído e primeiro passo do setup.
- **10, o destaque:** `#E8102A`, só em ação, linha do treino e feito.
- **Escolha marcada, aba atual e progresso são neutros.**
- **Link é vermelho em outro tom** (`#C40D23` e `#FF6B76`), porque o da marca não chega a 4,5 como texto em nenhum dos temas.
- **Risco, erro e "Apagar tudo" em âmbar** (`#8A4B00` e `#FFB74D`), sempre com palavra, e com ícone em risco e erro.
- **Hoje na faixa ganha borda no escuro**, onde o topo só tem 1,28 de contraste com o chão.
- **Ícone** com fundo vermelho e traço branco. **Abertura** em `#2A2729`.

Descartado: link na cor do texto, sublinhado, que não se distingue de longe; "Apagar tudo" em vermelho, igual a "Editar"; e abertura vermelha, que seria a tela inteira na cor dos 10%.

## Consequências

- Valores e contraste em `docs/entregas/002-blocos-workout-e-cores/3-design.md`.
- Entram sete tokens e saem quatro. `cor` não pode ser usada em texto, nem `traco` em fundo.
- A linha sobre o topo tem 3,1 de contraste, perto do mínimo de 3: qualquer ajuste de tom precisa refazer a conta.
- Vermelho deixa de significar erro no app, ao contrário do costume do iPhone.
