# ADR 0232: Versão web do app só para validação

- **Status:** Aceita
- **Data:** 2026-12-22
- **Complementa:** [ADR 0010](0010-expo-go-sem-apple-developer.md) e [ADR 0120](0120-e2e-com-maestro.md)

## Contexto

Os agentes de Desenvolvimento, QA e Segurança rodam num ambiente sem iPhone nem emulador. Sem ver o app rodando, só provariam que ele compila. O usuário também ganha com um link para abrir antes de ligar o computador e ler o QR code.

## Decisão

Adicionar `react-native-web` e `react-dom` e exportar o app para web com o Expo. A versão web serve para conferir e mostrar, e **não é um produto**: iOS pelo Expo Go continua sendo a referência.

## Consequências

- Os agentes percorrem o fluxo num navegador em tamanho de celular, com captura de tela.
- Gesto nativo, resposta tátil, teclado do iOS e área segura não são provados na web. Cada entrega diz o que ainda precisa ser conferido no iPhone.
- Uma dependência que não funcione na web precisa de alternativa ou de um motivo para ficar.
