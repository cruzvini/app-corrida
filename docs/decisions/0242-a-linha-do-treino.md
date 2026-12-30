# ADR 0242: A linha do treino como identidade, com contorno para o previsto e cor cheia para o feito

- **Status:** Aceita (revisada pelos ADRs 0251, 0252, 0253, 0265 e 0274)
- **Data:** 2026-12-22
- **Substitui:** [ADR 0142](0142-tons-de-status-e-selos.md) e [ADR 0144](0144-dia-atual-com-barra-embaixo.md)
- **Revisa:** [ADR 0140](0140-direcao-visual-esportiva.md), [ADR 0146](0146-icones-de-atividade-em-figuras.md), [ADR 0153](0153-numero-em-destaque-no-card-do-treino.md), [ADR 0169](0169-dias-da-semana-em-grupo.md) e [ADR 0171](0171-grafico-de-volume-semanal.md)
- **Complementa:** [ADR 0240](0240-marcar-e-mudar-o-treino-onde-ele-aparece.md) e [ADR 0241](0241-plano-em-uma-tela-com-a-semana-primeiro.md)

## Contexto

O visual desenhado é correto e genérico: card com contorno, ícone em quadradinho, chip e sete caixinhas na faixa. Trocando o nome, serviria a qualquer app. O usuário pediu um visual moderno, sem traços de app feito por IA.

O ícone do app, o Ritmo, é uma linha de traço grosso com um pico. Um treino em blocos também é uma linha: sobe no trecho forte e desce no trote. Quem usa montador de treino já lê a largura de um bloco como distância ou duração.

Foram renderizadas três versões do Hoje: a linha sobre um fundo azul-claro, a linha sobre fundo limpo e a silhueta sempre cheia.

## Decisão

- **Todo treino de corrida é uma linha:** a altura é o esforço (caminhada, leve, moderado, forte) e a largura, a distância. Na corrida e caminhada, a largura é o tempo.
- **Contorno é previsto. Cor cheia é feito.** Não feito é contorno cinza tracejado. Vale em todo lugar.
- **Três tamanhos da mesma forma:** o treino, de borda a borda, no Hoje e no detalhe; a semana, em silhuetas pequenas na faixa e no Plano, com largura proporcional à distância; o plano, no gráfico de volume, com uma semana por degrau.
- **Marcar como feito enche a linha** da esquerda para a direita, e a cor desce para o campo com "Feito". É a única animação elaborada do app.
- **Descanso** é só o chão da linha, em cinza.
- **Um número domina o Hoje:** a medida do treino, em 120 pt, no lugar de 30.
- **Marcas da faixa e das listas:** ✓ em círculo cheio (feito), ✕ em círculo vazado (não feito), "?" em círculo cheio (sem resposta) e círculo meio cheio (dia misto). A palavra acompanha na lista e no detalhe.
- **Hoje na faixa** é a coluna com fundo. A barra embaixo sai.
- O ícone de corrida sai das listas: a silhueta diz que é corrida e qual. Os das outras atividades ficam.

## Consequências

- Cada dia tem uma tela diferente, porque o treino é diferente. O desenho informa: dá para ver que o domingo é o maior treino da semana.
- A cor vira recompensa. O preço é o Hoje ter pouca cor antes do treino, só na linha e no botão.
- A geometria precisa de um módulo próprio, com teste, e os extremos (1 km, 32 km, 8 repetições curtas) foram conferidos em desenho.
- Silhueta pequena simplifica: mostra até 3 repetições. O número certo está no texto.
- A linha não é lida pelo leitor de tela. Tudo o que ela diz está em palavras.
- Com o Strava, o feito pode ganhar a forma real da corrida.
