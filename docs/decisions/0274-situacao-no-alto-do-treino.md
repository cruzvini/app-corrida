# ADR 0274: A situação do treino fica no alto, à direita, e a linha cheia fecha o topo

- **Status:** Aceita (revisada pelo ADR 0278)
- **Data:** 2026-12-27
- **Etapa do SDLC:** design (interface)
- **Revisa:** [ADR 0242](0242-a-linha-do-treino.md) (a cor que desce para o campo com "Feito"), [ADR 0244](0244-telas-sem-card-e-componentes-novos.md) (campo de feito de borda a borda), [ADR 0264](0264-verde-no-sinal-e-amarelo-como-fundo.md) (só o lugar do "Feito") e [ADR 0265](0265-a-linha-desenha-a-outra-atividade.md) (altura do desenho)
- **Mantém:** a linha que enche, a vibração e todas as regras de cor do ADR 0264

## Contexto

Marcar como feito criava uma faixa a mais embaixo da linha, só para dizer "Feito". O usuário pediu para tirá-la e levar a situação para o canto superior direito. Esse canto já tem o rótulo da semana, e "Semana 1" ao lado de "Feito" poderia ser lido como "semana feita".

## Decisão

- **A linha cheia fecha o topo.** Nada vem embaixo dela.
- **No Hoje, "Feito" e "Não feito" ficam na linha do nome do treino, à direita**, com a letra e a cor do nome. Data e semana não mudam de lugar.
- **No detalhe, as quatro situações** ("Previsto", "Feito", "Não feito" e "Sem resposta") **ficam na barra do alto, à direita do voltar**, visíveis mesmo com a tela rolada.
- **Uma peça só:** palavra em 26 e sinal de 22, sem fundo e sem contorno. O disco tem a altura da letra maiúscula. O X do não feito tem traço forte.
- **O nome nunca encolhe.** No Hoje, a peça usa o primeiro lugar livre:
  1. ao lado do nome ou, se ele quebra, da última linha dele;
  2. ao lado do número ou de "Hoje não tem corrida.";
  3. na corrida, no espaço da duração estimada, embaixo do número;
  4. na outra atividade, numa linha própria.
- **Marcar não mexe no topo.** A duração estimada some, e o espaço dela fica.
- **Na outra atividade, a área vermelha vai até o fim do topo.**

Descartado: **na linha da data**, que não tem largura para "Semana 3 de 10, fase de construção"; **ao lado do título, no detalhe**, onde "Corrida e caminhada" ocupa quase tudo; e **a palavra em 20**, que ficava com o peso do rótulo da semana.

## Consequências

- O chão do Hoje sobe 54 com o treino feito.
- No detalhe, quem marca com a tela rolada vê a resposta.
- Em 375, "Não feito" não cabe ao lado de "Superiores", "Inferiores" e "Funcional" e desce para a linha de baixo. "Ioga ou pilates" usa a linha de baixo nas duas respostas.
- Na outra atividade com letra a partir de cerca de 140%, o "Feito" abre uma linha, e o desenho desce.
- O lugar depende da largura do texto, então precisa ser medido na tela.
- No detalhe com letra muito grande, a barra do alto pode ter duas linhas, e mantém a mesma altura em toda situação.
