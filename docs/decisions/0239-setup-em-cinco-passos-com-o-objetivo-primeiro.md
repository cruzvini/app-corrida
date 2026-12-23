# ADR 0239: Setup em cinco passos, com o objetivo primeiro

- **Status:** Aceita (revisada pelo ADR 0248)
- **Data:** 2026-12-22
- **Revisa:** [ADR 0037](0037-onboarding-e-setup-em-fluxo-linear.md), [ADR 0100](0100-boas-vindas-so-com-frase-e-email.md), [ADR 0101](0101-progresso-do-setup-com-passos.md), [ADR 0198](0198-contador-da-frequencia.md), [ADR 0208](0208-opcoes-de-escolha.md) (botão desativado), [ADR 0210](0210-risco-no-setup.md), [ADR 0212](0212-montando-o-plano.md) e [ADR 0215](0215-passos-do-setup-com-pace-na-tela-da-distancia.md)
- **Complementa:** [ADR 0233](0233-quatro-niveis-e-corrida-mais-longa.md) e [ADR 0234](0234-setup-so-com-dado-usado.md)

## Contexto

O setup desenhado tem 7 passos e começa pelo nível. Três problemas:

- A data do objetivo é pedida **antes** da data de início, mas o prazo sugerido e o aviso de prazo curto dependem das duas. Mudar o início depois refaz a resposta anterior.
- A contagem começa em 7 e pode cair para 6 no meio, quando o objetivo é escolhido.
- Com a geração feita no aparelho, a tela "Montando seu plano" seria uma espera inventada.

A pesquisa da entrega 001 aponta o mesmo caminho: pedir só o que é preciso para começar e dizer o porquê (Nielsen Norman Group).

## Decisão

- **Ordem:** 1 objetivo (com a distância), 2 como você corre hoje (nível, corrida mais longa e idade), 3 semana (corridas e outras atividades), 4 datas (início e objetivo), 5 tempo e meta, só em "Melhorar o tempo", e o resumo. São **5 telas**, ou 6 em "Melhorar o tempo".
- Cada sugestão e cada aviso só depende de respostas já dadas. O total de passos é conhecido no primeiro toque e não muda mais.
- **Sem tela de boas-vindas** enquanto não houver login. O passo 1 traz a marca e uma frase.
- **O que dá para propor vem marcado:** 3 corridas, início hoje e a data sugerida. O nível não vem marcado (RN-03).
- Corridas por semana são **sete botões, de 1 a 7**: um toque em vez de vários no "+". Outras atividades entram por botões e só então ganham contador. Musculação mostra só superiores e inferiores, e o total é a soma.
- **"Continuar" fica sempre ativo.** Se falta algo, ele leva ao campo e diz o que é.
- **Risco aparece no passo em que nasce**, com as alternativas. No resumo, vira uma linha que leva de volta a ele.
- **Sem tela de espera.** O botão do resumo gera e abre o Hoje. Se falhar, o aviso aparece no próprio resumo.

## Consequências

- No caminho mais comum são 10 toques e dois números até o primeiro treino.
- Quando o login e o Strava entrarem, os passos deles vêm antes do objetivo, fora da contagem (ADR 0101).
- Quando a IA gerar o plano, a espera volta a existir, e o ADR 0212 volta a valer.
- As telas de setup desenhadas precisam ser refeitas.
