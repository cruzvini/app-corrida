# ADR 0243: Azul-pista como única cor e Barlow no lugar da DM Sans

- **Status:** Aceita (revisada pelo ADR 0251)
- **Data:** 2026-12-22
- **Revisa:** [ADR 0138](0138-identidade-visual.md) (cor, status e tipografia), [ADR 0140](0140-direcao-visual-esportiva.md) (base fechada, leitor de tela e letra do sistema), [ADR 0149](0149-chips-de-status-do-treino.md) e [ADR 0155](0155-chip-de-nao-feito.md)
- **Complementa:** [ADR 0242](0242-a-linha-do-treino.md)

## Contexto

O azul-ardósia `#3d5a80` é calmo e apagado. O usuário gosta de um tom só, achou poluída a cor de apoio em pêssego e associa cor forte a motivação. Mesmo assim, verde e amarelo de status faziam o app ter três cores na mesma tela.

A DM Sans é boa e está em toda parte. Com o maior número em 30 pt, a energia que o ADR 0140 pedia à tipografia não apareceu.

Foram renderizadas a mesma tela em azuis, verde e magenta, e 12 pares de letra com pace, distância e texto de verdade.

## Decisão

- **Cor única: azul-pista**, `#0047E1` no claro. No escuro são dois tons, porque um só não atende os dois usos: `#1A5CFF` para preencher e `#5B8DFF` para linha e texto.
- **Fundo branco e fundo preto**, com um cinza de superfície em cada tema.
- **Feito é azul, não feito é cinza.** Verde e amarelo saem. Situação é dita pela forma e pela palavra.
- **Vermelho** só em risco, erro de campo e "Apagar tudo".
- **Barlow Condensed** em números e títulos, **Barlow** no texto, pelos pacotes `@expo-google-fonts`, com algarismos tabulares. A DM Sans sai.
- **O ícone Ritmo mantém o desenho**, com fundo em `#0047E1`.
- **A letra do sistema é respeitada até 200%**, com limite só no que já é enorme. Leitor de tela entra nesta entrega, como o UX definiu, e deixa de ser dívida.
- Valores, contraste e escala em `docs/entregas/001-meu-plano-no-celular/3-design.md`.

**Descartadas:** laranja, sem renderizar, porque o botão do Strava já é laranja e os dois brigariam; verde, com menos energia na tela; magenta, bonito e distante do que o usuário escolheu até aqui; Sofia Sans, Archivo e Saira, de qualidade parecida, mas mais largas ou com menos cara de placa. São julgamentos visuais, não medidas.

## Consequências

- Todos os pares de texto passam de 4,5:1, e os gráficos, de 3:1, nos dois temas.
- Trocar a cor depois custa cinco valores por tema, se o usuário quiser outro tom.
- Azul é comum em app. Quem dá identidade é a linha do treino, não a cor sozinha.
- Feito e não feito não dependem de distinguir verde de amarelo, o que ajuda quem não distingue cores.
- `cor` e `traco` não podem ser trocados um pelo outro no escuro.
