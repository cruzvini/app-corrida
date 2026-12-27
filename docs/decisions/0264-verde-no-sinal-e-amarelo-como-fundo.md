# ADR 0264: Verde só no sinal de feito, e amarelo sempre como fundo de alerta

- **Status:** Aceita (revisada pelo ADR 0274)
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0251](0251-paleta-pista.md) (cor de risco, erro e "Apagar tudo") e [ADR 0244](0244-telas-sem-card-e-componentes-novos.md) (campo de feito)
- **Complementa:** [ADR 0260](0260-situacao-por-treino-verde-e-amarelo.md)

## Contexto

O usuário pediu o sinal de feito em verde e os alertas em amarelo, com a linha e a ação ainda vermelhas. Dois problemas de cor: verde sobre o campo vermelho "Feito" tem 1,18 de contraste e vibra; e amarelo como letra só passa de 4,5 no tema claro escurecendo até virar marrom, que é o âmbar que ele viu e não reconheceu como amarelo.

## Decisão

- **`feito` `#0E9448`** nos dois temas, só no disco do sinal, com o visto branco. Tem 3,2 ou mais em todo fundo onde aparece. Nunca em letra.
- **O campo "Feito" deixa de ser vermelho** e passa a ser o próprio topo grafite. A linha cheia, branca com a área vermelha, continua em cima dele.
- **`alerta` `#FFCB2E` é sempre fundo**, com letra e ícone em `#1C191A` (11,5), nos dois temas: tarja no erro, e faixa do título no bloco de risco.
- **`risco` sai.** Campo com erro usa o fio forte em `texto`, e a tarja diz o que falta.
- **"Apagar tudo" e "Apagar" ficam na cor de link**, porque são ações. O diálogo é que protege.

Descartado: verde dentro do campo vermelho; tirar a área vermelha do feito, que quase iguala feito e previsto; bloco de risco todo amarelo, que competiria com o botão principal; e um amarelo diferente em cada tema.

## Consequências

- O amarelo contra o chão claro tem 1,4: a forma da tarja não pode carregar informação sozinha. Ícone e frase são obrigatórios.
- "Apagar tudo" volta a ter a cor de "Editar", o que o ADR 0251 evitava. A diferença fica na posição e no diálogo.
- O verde não pode ir sobre `cor` nem sobre `superficieNoTopo`.
