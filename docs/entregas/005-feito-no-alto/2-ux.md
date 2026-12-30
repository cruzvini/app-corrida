# 2. UX: "Feito" no alto do treino, sem barra extra

- **Rodada:** 1
- **Data:** 2026-12-27
- **Etapa do SDLC:** design (experiência)
- **Base:** `2-ux.md` da [003](../003-ajustes-da-validacao/2-ux.md) e da [004](../004-faixa-mais-limpa/2-ux.md). O que não aparece aqui continua valendo. Regras em [`1-produto.md`](1-produto.md).

**Como ler:** texto entre aspas é o texto exato da interface. Cor, fonte e espaço são do Design. As larguras são estimativas minhas, feitas pelo código: não abri o app. Design confirma renderizando.

## Resultado

As duas escolhas do usuário são viáveis. O que ficou decidido:

1. **No Hoje, "Feito" fica na linha do nome do treino, à direita**, logo abaixo de "Semana 1". Data e semana não saem do lugar.
2. **No detalhe, a situação fica à direita do botão de voltar**, na barra que não rola. Vale para as quatro situações.
3. **"Não feito" segue o mesmo lugar** em cada tela.
4. **Duas melhorias pequenas entram junto** (seção 5).
5. **Um caso não cumpre a regra à risca:** outra atividade de nome largo. Está na P-500, baixa, e não para a entrega.

## Pesquisa e o que ela mudou

| Achado | Fonte | O que muda aqui |
|---|---|---|
| O que está perto é lido como um grupo só | [NN/g, proximidade](https://www.nngroup.com/articles/gestalt-proximity/) | "Feito" vai para a linha do nome, e não para a da data. Como "Semana 1" fica logo acima, ele também precisa parecer parte do nome (seção 1) |
| Etiqueta de situação com cara de botão leva a pessoa a tocar nela | [NICE Design System](https://design-system.nice.org.uk/components/tag/) | "Feito" não tem fundo, contorno nem cor de link |
| Num app de treino, uma pessoa marcou o treino como feito, a barra do planejado continuou embaixo, e ela achou confuso | [Fórum do Intervals.icu](https://forum.intervals.icu/t/solved-marking-done-doesnt-remove-planned-workout-bar/52533) | É um incômodo próximo ao do usuário: faixa a mais depois de marcar. Confirma que nada entra no lugar dela |

**Limites:** li só o resumo da busca, porque os sites não abriram neste ambiente. O relato do fórum é de uma pessoa. Não achei como Runna, Garmin ou Nike mostram o treino feito na tela do dia.

## O que muda no design existente

| Era | Passa a ser | Por quê | ADR |
|---|---|---|---|
| Hoje: "Feito" numa faixa embaixo da linha | Na linha do nome, à direita | pedido | 0242, 0244, 0264 |
| Hoje: "Não feito" no chão | No mesmo lugar do "Feito" | RN-110 | 0274 |
| Detalhe: "Previsto", "Sem resposta" e "Não feito" embaixo da data, e "Feito" embaixo da linha | Os quatro à direita do voltar | um lugar só, em que todos cabem | 0274 |

**Mantido:** a linha que enche, a vibração, os anúncios, os textos e botões do chão e o rodapé do detalhe.

---

## 1. Hoje, com o treino feito

| Ordem | O que aparece | Muda ao marcar? |
|---|---|---|
| 1 | "Quinta, 11 fev" e, à direita, "Semana 6" | não |
| 2 | Aviso, se houver | só por regra própria |
| 3 | "Corrida e caminhada" com a seta e, à direita, **sinal e "Feito"** | o "Feito" entra |
| 4 | "40 min" | a duração ou distância estimada some, sem puxar nada |
| 5 | A linha cheia, que fecha o topo | enche |
| 6 | No chão: "Na semana: …", "Próximo treino: …" e os botões | como hoje |

### Por que na linha do nome

- **Na linha da data não cabe.** "Semana 3 de 10, fase de construção" já desce para a segunda linha em 375. Trocar "Semana 1" de lugar moveria o topo ao marcar.
- **Ao lado do nome, ele é do treino.** Com aviso no topo, fica embaixo do aviso, junto do nome.

### Para não ser lido como "Semana 1, feita"

É o maior risco deste lugar, e mais ainda no domingo, quando a semana acaba. Design garante três coisas:

- "Feito" na mesma linha de base do nome;
- mais perto do nome que de "Semana 1" na aparência: letra e cor do nome, e não as do rótulo da semana;
- altura que não aumenta a linha do nome.

### Quando não cabe ao lado do nome

O nome quebra como quebraria sem o "Feito". Ele nunca espreme, corta nem empurra o nome. O sinal e a palavra andam sempre juntos, à direita, no primeiro lugar livre desta lista:

1. ao lado da primeira linha do nome;
2. na linha de baixo: ao lado do número ou de "Hoje não tem corrida.";
3. só em corrida: embaixo do número, no espaço que a duração estimada deixou;
4. só em outra atividade: numa linha própria, a última antes do desenho.

| Caso, em 375 | Lugar esperado |
|---|---|
| Qualquer corrida, letra padrão, inclusive "Corrida e caminhada" | 1 |
| "Corrida e caminhada" ou "Ritmo do objetivo" com letra grande | 2 ou 3 |
| Outra atividade, letra padrão, "Feito" | 1. "Superiores" é o mais justo: sobram cerca de 68 pt para sinal e palavra |
| "Superiores" ou "Esporte com bola", letra padrão, "Não feito" | 2 (P-500) |
| Outra atividade com letra grande | 2 ou 4 (P-500) |

No lugar 4, a linha própria abre **no toque**, antes de a linha encher, para o desenho não pular depois.

### Os outros estados

| Estado | O que aparece |
|---|---|
| Previsto, descanso, antes do início, plano concluído | nada muda, e nenhum espaço vazio é reservado |
| Dia do objetivo | "É hoje:" vira "Objetivo" no mesmo lugar, com "Feito" à direita. No chão, "Você chegou aos 10 km." |
| Dois treinos no dia | "Feito" só no treino do topo. O outro continua com a situação e o botão na linha dele |
| Não feito | sinal neutro e "Não feito". O chão começa direto em "Tudo bem. O próximo é sexta, leve 5 km.", que se entende sozinho |
| Erro ao salvar | "Não consegui salvar. Tente de novo." no alto, como hoje. O "Feito" sai, e a linha volta a prevista |
| Carregando | não existe: tudo sai do aparelho |

---

## 2. Detalhe

"‹ Hoje" à esquerda e a situação à direita, na barra do alto, que não rola.

- **Por que ali:** o título tem letra maior, e "Corrida e caminhada" ocupa quase a linha toda. A linha da data também. Na barra, a situação cabe com qualquer nome, e nada se move ao marcar.
- **Ganho:** o rodapé de marcar é fixo. Quem marca com a tela rolada hoje não vê o "Feito"; na barra, vê.
- **Precedente:** no setup, "2 de 5" já fica nesse lugar, como texto que não se toca.
- **Contra:** no iPhone, esse canto costuma ter botões. Por isso a situação não usa cor de link nem muda ao toque.

| Situação | Na barra | Embaixo da data | No chão |
|---|---|---|---|
| Previsto hoje | "Previsto", sem sinal | – | – |
| Previsto de dia futuro | "Previsto", sem sinal | "Dá para marcar como feito no dia. Para adiantar, toque em Mudar treino." | – |
| Sem resposta | sinal e "Sem resposta" | "O dia passou e o plano não sabe se você fez." | – |
| Não feito | sinal e "Não feito" | "Tudo bem. Não precisa compensar." | – |
| Feito | sinal e "Feito" | – | só no objetivo: "Você chegou aos 10 km." |

- As frases ficam onde estão e fazem sentido sem a situação em cima.
- Os avisos e a tarja de erro ficam embaixo da barra, inteiros.
- **Com letra grande**, se voltar e situação não couberem lado a lado, a situação desce para uma segunda linha da barra, à direita. O voltar nunca é cortado.

---

## 3. Marcar e desmarcar

| Momento | Hoje | Detalhe |
|---|---|---|
| Toque em "Marcar como feito" ou "Fiz" | vibra, e a linha enche da esquerda para a direita | igual. A situação anterior continua na barra |
| A linha chega à borda direita | o "Feito" entra no alto, do mesmo lado, e o chão troca | o "Feito" toma o lugar da situação anterior |
| Toque em "Desmarcar" | na hora: "Feito" sai, a linha volta a prevista e o chão troca | na hora: "Previsto" ou "Sem resposta" |
| Abrir com o treino já feito | parado | parado |
| Movimento reduzido | aparece, sem percurso | igual |

O sinal longe da linha não quebra a sequência: a cor termina à direita, e o "Feito" surge acima dela, do mesmo lado. Ele só aparece: não viaja da linha até o canto.

**Tocar no "Feito":** no Hoje, abre o detalhe, como o resto da linha do nome. No detalhe, não faz nada. Em nenhum dos dois desmarca.

---

## 4. Acessibilidade

- **Hoje:** nome, medida e situação são uma parada só, e o texto de hoje já serve: "Corrida e caminhada, 40 minutos, feito. Abre o detalhe". O "Feito" da tela não é outra parada.
- **Detalhe:** o título passa a dizer a situação, nas quatro: "Corrida e caminhada, feito", "Limiar, sem resposta". O texto da barra fica fora da leitura, para não repetir nem vir antes do nome.
- **Ordem no detalhe:** voltar, erro ou aviso, título com situação, data e semana, frase de apoio, medida, chão, rodapé.
- **Anúncios:** "Feito", "Desmarcado" e "Não feito", como hoje, no toque, sem esperar a linha encher.
- **Toque:** o "Feito" não é alvo. Na barra, o voltar mantém os 44 pt, sem a situação dentro da área dele.
- **Sem cor:** a palavra está sempre junto do sinal.
- **Letra grande:** sinal e palavra crescem juntos, até o mesmo limite do nome do treino.

---

## 5. Outras sugestões

### Entram nesta entrega

| Sugestão | Por quê |
|---|---|
| **A situação fica visível ao rolar o detalhe** | vem de graça com o lugar escolhido na seção 2 |
| **"Próximo treino: …" deixa de ser apagado no Hoje feito** e ganha o mesmo destaque de "Na semana: …" | com o treino feito, "o que eu faço hoje?" vira "e o próximo?". Hoje essa resposta é o texto mais fraco do chão. Mesmas palavras, mesmo lugar |

### Sugestões para depois

Para o usuário escolher. Nenhuma está nesta entrega.

1. **Tocar em "Próximo treino" abre o treino**, como já acontece no descanso. É um toque novo.
2. **"Desmarcar" com menos peso.** Ele tem o mesmo tamanho de "Comentar", ao lado, e quase nunca é o que a pessoa quer depois de correr.
3. **Um destaque quando a semana fecha.** "Semana completa: 3 corridas e 15 km." hoje aparece igual a qualquer outro dia.

---

## 6. Critérios para o QA

| # | Critério |
|---|---|
| UX-82 | Em 375 × 667 e 390 × 844, letra padrão, todo tipo de corrida feito tem "Feito" na linha do nome, à direita, inteiro, na mesma linha de base |
| UX-83 | Toda outra atividade feita tem "Feito" ao lado da primeira linha do nome, com letra padrão. O nome quebra igual ao previsto |
| UX-84 | Na captura do Hoje feito em "Semana 1", "Feito" tem a letra e a cor do nome do treino, e não as do rótulo da semana |
| UX-85 | A 130 e a 200%, "Feito" ocupa o primeiro lugar livre da lista da seção 1, com sinal e palavra juntos. Em corrida, a linha do treino não muda de lugar ao marcar |
| UX-86 | No detalhe, as quatro situações aparecem na barra do alto, à direita, uma vez só, e continuam visíveis com a tela rolada até o fim |
| UX-87 | No detalhe, "Fiz" com a tela rolada mostra "Feito" na barra depois que a linha enche |
| UX-88 | Tocar no "Feito" abre o detalhe, no Hoje, e não faz nada, no detalhe. O treino continua feito |
| UX-89 | O leitor de tela diz a situação uma vez por tela, junto do nome, nas quatro situações do detalhe e nas duas do Hoje |
| UX-90 | No Hoje não feito, "Não feito" não aparece no chão, que começa em "Tudo bem." |
| UX-91 | No Hoje feito, "Próximo treino: …" tem o mesmo destaque de "Na semana: …" |

## Para as próximas etapas

- **Design:**
  - medir "Superiores" com "Feito" em 375 (cerca de 68 pt livres) e "Corrida e caminhada" (cerca de 108). Usar um tamanho só para todos os treinos; se não couber, reduzir o sinal e a palavra, nunca o nome;
  - escolher o que separa "Feito" de "Semana 1", dentro das três garantias da seção 1;
  - registrar no ADR 0274 o lugar em cada tela e a lista de lugares.
- **Desenvolvedor:**
  - no detalhe, a barra está fora do `TreinoNoTopo`: ela precisa saber quando a linha acabou de encher;
  - a duração estimada que some no Hoje deixa o espaço dela quando está embaixo do número (RN-107).
- **QA:** os testes que procuram `campo-de-feito` embaixo da linha e `situacao-*` embaixo da data mudam por decisão, e não por regressão.
- **Usuário:** ver no iPhone se "Feito" embaixo de "Semana 1" é lido como do treino. É o ponto que o papel não resolve.

VEREDITO: aprovado
