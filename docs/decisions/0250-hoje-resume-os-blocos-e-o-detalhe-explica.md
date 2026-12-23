# ADR 0250: Hoje resume os blocos, e o detalhe explica

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** design (experiência)
- **Revisa:** [ADR 0076](0076-acoes-e-feedback-no-rodape-do-detalhe.md) (toda ação do treino no rodapé do detalhe)
- **Complementa:** [ADR 0240](0240-marcar-e-mudar-o-treino-onde-ele-aparece.md), [ADR 0247](0247-blocos-em-toda-corrida-com-zona.md), [ADR 0248](0248-pace-em-qualquer-objetivo.md) e [ADR 0249](0249-exportar-corrida-em-workout.md)

## Contexto

O Hoje e o detalhe mostravam as mesmas linhas de bloco. Com o ADR 0247, uma corrida tem até cinco blocos, cada um com esforço, zona e, às vezes, pace. Tudo isso no Hoje viraria uma tabela difícil de ler na rua e empurraria "Marcar como feito" para fora da tela em 375 × 667.

O detalhe também ganha uma ação nova, compartilhar com o Apple Watch, e o tempo recente precisa de um lugar para quem já tem plano.

## Decisão

- **Hoje:** uma linha por bloco. Zona e pace só onde há ritmo a manter; aquecimento, trote e desaquecimento dizem "Bem leve". O trote fica na segunda linha das repetições.
- **Detalhe:** todo bloco com esforço, zona e pace. Logo abaixo, e só ali, duas frases explicam a zona e dizem que a palavra manda.
- **Compartilhar com o Apple Watch** fica no corpo do detalhe, com a condição escrita antes do botão. O rodapé continua só com marcar e mudar. Depois do toque, o app não afirma nada.
- **Tempo recente** tem tela própria, aberta também do detalhe e do Perfil, e vai direto à prévia, sem passar pelas outras respostas.

Descartado: a ação no card do Hoje, que não serve a quem não tem o relógio; uma folha com instruções antes da folha do iPhone, que custaria um toque a cada treino; e a zona explicada num botão de ajuda em cada bloco.

## Consequências

- Quem quer a zona do aquecimento abre o detalhe.
- As linhas dos blocos passam a ter dois formatos, tirados do mesmo bloco.
- No progressivo, com cinco linhas, a folga no Hoje é de cerca de 3 pt, e o card precisa ser ajustado.
- Compartilhar exige abrir o detalhe e rolar. Se virar rotina, vale rever o lugar.
