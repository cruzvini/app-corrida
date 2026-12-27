# ADR 0244: Telas sem card, com borda a borda e componentes redesenhados

- **Status:** Aceita (revisada pelos ADRs 0251, 0264 e 0274)
- **Data:** 2026-12-22
- **Substitui:** [ADR 0147](0147-icone-do-hoje-elevado.md)
- **Revisa:** [ADR 0140](0140-direcao-visual-esportiva.md) (Reanimated), [ADR 0145](0145-antes-e-depois-com-riscado-e-seta.md), [ADR 0149](0149-chips-de-status-do-treino.md), [ADR 0150](0150-aviso-neutro-de-falha-do-strava.md), [ADR 0152](0152-folha-da-escolha-do-treino.md), [ADR 0154](0154-cabecalho-e-secoes-do-detalhe.md), [ADR 0155](0155-chip-de-nao-feito.md), [ADR 0163](0163-dialogo-de-confirmacao.md), [ADR 0165](0165-secoes-em-grupo-sem-contorno.md), [ADR 0167](0167-card-do-objetivo.md), [ADR 0169](0169-dias-da-semana-em-grupo.md), [ADR 0190](0190-aviso-de-risco-na-proposta.md), [ADR 0194](0194-linhas-de-dados-do-perfil.md), [ADR 0197](0197-editar-perfil.md), [ADR 0198](0198-contador-da-frequencia.md), [ADR 0199](0199-campo-que-mudou.md), [ADR 0202](0202-boas-vindas-com-a-marca-no-alto.md), [ADR 0207](0207-progresso-do-setup.md), [ADR 0208](0208-opcoes-de-escolha.md), [ADR 0210](0210-risco-no-setup.md) e [ADR 0211](0211-resumo-do-setup.md)
- **Complementa:** [ADR 0242](0242-a-linha-do-treino.md) e [ADR 0243](0243-azul-pista-e-barlow.md)

## Contexto

O ADR 0165 já tinha tirado o contorno das seções, mas o card do treino, o do objetivo, as opções do setup e a faixa continuaram emoldurados. Com o botão em pílula e o chip em cada treino, tudo tinha o mesmo peso. O Hoje elevado fazia sentido com cinco abas; com três, sobra.

## Decisão

- **O conteúdo fica direto no fundo da tela.** Agrupa-se por espaço e, em lista, por divisória fina. Sem sombra e sem contorno em volta de grupo.
- **Bloco com fundo só para aviso**, e nunca um dentro do outro.
- **De borda a borda:** a linha do treino, a opção marcada, a linha de hoje no Plano, a barra de progresso e o campo de feito.
- **Situação em palavra com marca**, sem chip.
- **Botão** de 52 pt com raio de 14, no lugar da pílula. Secundário em cinza, sem contorno.
- **Opção do setup** é uma linha com o círculo à esquerda. Marcada, ganha fundo na largura toda e abre os campos dentro.
- **Campo de número** é o valor em 44 pt sobre um fio, no lugar da caixa.
- **Risco** é um bloco cinza com ícone e título em vermelho. O fundo rosa com contorno parecia erro, e o risco não impede.
- **Resumo e Perfil** são listas no fundo da tela. "Editar" em palavra, no lugar do lápis.
- **Barra de abas plana:** o Hoje é um círculo de 30 pt com o dia, no mesmo nível dos outros ícones. A atual fica em azul, com o ícone cheio, sem pílula atrás.
- **S1 abre com a marca:** campo azul com o nome e uma linha que começa como o pulso do Ritmo e vira treino.
- **Folha e diálogo** mantêm estrutura e comportamento, com as cores e a letra novas. O antes e depois mantém o riscado e a seta, e ganha as silhuetas.
- **Movimento** só em resposta a um toque, com o `Animated` do React Native. O Reanimated não entra nesta entrega. `expo-haptics` entra.

## Consequências

- Quem diz o que é tocável é o texto da ação, a seta ou a posição, e não a moldura. É o que mais precisa ser observado no uso real.
- A barra de abas ocupa menos altura, e o conteúdo não passa mais por trás do círculo.
- Componentes só do Piu, das propostas e do Strava não foram redesenhados. Quando essas funções entrarem, seguem estes princípios.
- O design system no Claude e `docs/telas/index.html` mostram a versão anterior até a P-06 da entrega 001 ser resolvida.
