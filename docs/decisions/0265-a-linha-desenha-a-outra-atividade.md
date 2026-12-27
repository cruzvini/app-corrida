# ADR 0265: No dia sem corrida, a linha do treino desenha a atividade, e a faixa usa o ícone

- **Status:** Aceita (revisada pelos ADRs 0269 e 0274)
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0242](0242-a-linha-do-treino.md) (outra atividade sem linha) e [ADR 0252](0252-faixa-e-listas-so-com-texto.md) (faixa só com texto)
- **Complementa:** [ADR 0263](0263-faixa-que-anda-e-marca-junto-do-numero.md)

## Contexto

O dia só de musculação ficava com um vazio na faixa e com o topo do Hoje quase sem nada. O usuário sugeriu um emoji no lugar da distância e pediu a melhor opção. Desenhei emoji e ícone lado a lado, em todas as atividades, estados e temas.

## Decisão

- **Na faixa, o ícone** que o app já usa, em 30 e traço forte, no lugar da distância.
- **No alto do Hoje e do detalhe, a linha do treino vira a atividade**, com o mesmo traço de 8, de borda a borda: a barra com anilhas, as ondas, as rodas, os picos, os quiques e a curva.
- Os estados são os da corrida: vermelha no previsto, branca com a área cheia no feito, cinza e tracejada no não feito.

Descartado: **emoji**, que distingue braço de perna, mas traz o amarelo do alerta, pesa mais que o longão na semana e muda de desenho em cada sistema; e **ícone ampliado** ao lado do nome, que repete a faixa e deixa o resto do topo vazio.

## Consequências

- São seis desenhos novos para manter, em função pura da largura.
- Superiores e inferiores têm o mesmo desenho e o mesmo ícone. O nome é que os separa, e na faixa ele é "Superior" ou "Inferior" (ADR 0263).
- Atividade nova no app precisa de ícone e de linha.
