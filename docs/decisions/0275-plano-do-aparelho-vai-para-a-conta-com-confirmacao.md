# ADR 0275: O plano que já está no aparelho vai para a conta, com confirmação

- **Status:** Aceita
- **Data:** 2026-12-30
- **Etapa do SDLC:** concepção e requisitos
- **Complementa:** [ADR 0100](0100-boas-vindas-so-com-frase-e-email.md) e [ADR 0231](0231-primeira-entrega-no-aparelho.md)

## Contexto

O app guarda tudo no aparelho (ADR 0231). Com o login, quem já usa o app chega à conta com um plano em andamento. Levar esse plano para o servidor é tirar dado pessoal do aparelho, o que o ADR 0230 reserva ao usuário.

Foram comparadas três opções: levar com confirmação, levar sem perguntar e começar do zero. O usuário escolheu a primeira.

## Decisão

- Depois do login, se há dados no aparelho, o app diz que o plano, as marcações e os dados do setup vão para a conta e **pede a confirmação da pessoa**. Nada sobe antes dela.
- Se a pessoa recusar, o app sai da conta, e o plano continua no aparelho, como estava.
- A pergunta aparece uma vez. Depois do sim, o que mudar passa a ser guardado na conta sem perguntar de novo.

Descartado: **levar sem perguntar**, que tira dado do aparelho sem aviso; e **começar do zero**, que perde o plano e o histórico.

## Consequências

- Quem já usa o app não perde o plano nem o histórico.
- O login ganha um passo a mais, só para quem tem dados no aparelho.
- Se o envio falhar, os dados do aparelho não podem se perder. Isso precisa de teste.
- Os comentários dos treinos, que o ADR 0257 deixa só no aparelho, e o caso de a conta já ter outro plano são decididos à parte.
