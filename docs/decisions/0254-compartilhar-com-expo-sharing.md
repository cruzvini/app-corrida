# ADR 0254: Compartilhar o treino com `expo-sharing` e cópia temporária no cache

- **Status:** Aceita
- **Data:** 2026-12-23
- **Etapa do SDLC:** desenvolvimento
- **Complementa:** [ADR 0010](0010-expo-go-sem-apple-developer.md), [ADR 0232](0232-versao-web-para-validacao.md) e [ADR 0249](0249-exportar-corrida-em-workout.md)

## Contexto

O treino sai do app pela folha de compartilhar do iPhone (ADR 0249). O `Share` do React Native não resolve sozinho: ele compartilha um endereço de arquivo, e o app não tinha como criar um. É a primeira vez que um dado sai do app, então a cópia não pode sobrar no aparelho (RN-76).

## Decisão

- **Duas dependências novas**, ambas do SDK 58 e incluídas no Expo Go: `expo-file-system`, para gravar a cópia, e `expo-sharing`, para abrir a folha e saber quando ela fechou. A primeira já vinha com o `expo`; agora é declarada.
- **O UUID** que o formato pede vem do próprio pacote `expo` (`uuid.v4()`). O `expo-crypto` não entra.
- **A cópia** fica numa pasta só do app, no cache. É apagada quando a folha fecha, quando algo falha, ao abrir o app e em "Apagar tudo". Se ela não sai em "Apagar tudo", nada é apagado, e a tela avisa.
- **Nenhum tipo declarado.** A Apple não documenta o UTI nem o tipo MIME do `.workout`, e não achei fonte que os cite. O `expo-sharing` diz que o iPhone deduz o tipo pela extensão, e que um tipo desconhecido, como `application/octet-stream`, não tem efeito. Um tipo conhecido com outra extensão criaria uma segunda cópia, com o nome trocado.
- **O iPhone é um arquivo à parte** (`compartilhamento.ios.ts`). O Metro não o põe no pacote do Android nem no da web, onde a ação não existe (RN-75).

Descartado: `expo-crypto`, por um UUID que o `expo` já dá; e declarar `public.data`, que não ajuda a folha a escolher o app Exercício.

## Consequências

- O app não sabe se a pessoa compartilhou ou cancelou: a biblioteca termina igual nos dois casos.
- **Falta provar no aparelho** que o app Exercício aparece na folha só pela extensão e que ele já leu a cópia quando ela é apagada (P-200 e P-211). Se não leu, a cópia passa a ser apagada na próxima abertura do app, e não no fim.
- O `expo-sharing` traz ferramentas de configuração do Expo que o projeto já usava. O `npm audit` conta uma entrada a mais por isso, e nenhuma vai para o app.
