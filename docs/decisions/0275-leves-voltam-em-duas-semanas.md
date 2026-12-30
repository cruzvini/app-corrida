# ADR 0275: Depois de um objetivo longo, as corridas leves voltam em duas semanas

- **Status:** Aceita
- **Data:** 2026-12-30
- **Etapa do SDLC:** concepção e requisitos
- **Revisa:** [ADR 0246](0246-recuperacao-e-volta-dos-longoes.md) (volume na volta dos longões)
- **Complementa:** [ADR 0235](0235-regras-de-geracao-do-plano.md) e [ADR 0247](0247-blocos-em-toda-corrida-com-zona.md)

## Contexto

Depois de um objetivo acima de 10 km, o plano tem 2 ou 3 semanas só de leves de até 5 km. Na semana seguinte, o longão e todas as leves voltavam juntos ao tamanho do nível: o Avançado com 5 corridas ia de 25 para 62 km (P-140 da entrega 001). O ADR 0247 já tirou os treinos fortes das duas primeiras semanas da volta, mas o volume continuou saltando.

## Decisão

- Nas **duas primeiras semanas depois da recuperação**, a corrida leve tem um teto: **5 km** na primeira e, na segunda, **o meio entre 5 km e a leve que a semana teria**, para baixo, em passos de 0,5 km. Da terceira em diante, nada muda.
- Vale só depois de objetivo **acima de 10 km**. O teto só reduz.
- **Longões, dias, datas sugeridas e semanas sem treino forte não mudam.**
- As duas semanas são **do calendário**: mudar o plano no meio delas não tira nem recomeça o teto.
- O passo de 0,5 km por semana conta da leve sem o teto. Descarga e polimento usam a leve que a semana teve.
- **O teto não conta contra o longão.** Onde uma regra usa a maior corrida dos últimos 28 dias, a leve segurada pelo teto vale pela distância que teria sem ele. Os textos continuam citando a distância real. Em "Mudar o plano", o número que vem dessa conta aparece como "plano a partir de 11 km", e não como "corrida mais longa".
- **Os dias entre o fim da recuperação e a segunda-feira da volta** seguem a recuperação em plano que começa neles: leve de até 5 km. O treino forte só vem na terceira semana da volta.
- **O teto limita o que o app prescreve.** A pessoa ainda pode levar uma leve maior de outra semana para uma destas.
- **Plano já salvo não muda sozinho.** A regra vale para as semanas calculadas depois da atualização.

Descartado:

- **subir 0,5 km por semana a partir de 5 km**, que levaria meses até as leves de 11 km do Avançado;
- **dividir a subida em três partes iguais** (7, 9 e 11 km), que ainda daria 46 km na primeira semana;
- **baixar também o longão**, que mudaria as datas sugeridas e reabriria o ADR 0246;
- **aplicar ao plano salvo**, que mudaria treinos sem a pessoa ver o antes e o depois;
- **limitar o longão pela leve com o teto**, como na primeira versão desta regra: quem perdia ou adiava o primeiro longão da volta ficava com longões de 5,5 km, e o plano de 42,2 km não passava de 8,5 (P-607);
- **recusar a leve maior trazida de outra semana**, que tiraria flexibilidade para evitar no máximo 3 km por troca (P-603).

Os números estão nas RN-112 a RN-115 e RN-122 a RN-124 de [`1-produto.md`](../entregas/006-pendencias-do-app/1-produto.md).

## Consequências

- Com prazo folgado, o Avançado com 5 corridas faz 25, 38, 50 e 63,5 km. O Intermediário, 25, 32, 39 e 45. Com a data sugerida, o longão sobe antes, e as leves são as mesmas. Não praticante e Iniciante não mudam, porque a leve deles já é de até 5 km.
- Volta uma coisa por vez: o longão, metade das leves e, por fim, o resto com os treinos fortes.
- O app precisa lembrar do objetivo por mais duas semanas depois da recuperação.
- Quem perde o primeiro longão da volta pode ter um de 12 km depois de só ter corrido 5. É o comportamento de antes desta regra, e menos do que os 18 km que o plano já previa.
- A leve sem o teto passa a decidir o longão, então a proposta de um provedor é recusada se ela for menor que a leve da semana ou maior que o máximo do nível.
- Os números são ponto de partida. A fonte usada no ADR 0235 liga lesão ao salto de uma corrida, e não ao volume semanal: a regra é prudência, e não proteção comprovada.
- O primeiro longão da volta continua em até 12 ou 18 km depois de semanas de 5 km. Fica para rever em entrega própria.
