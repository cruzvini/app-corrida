# Pedido

- **Entrega:** 002-blocos-workout-e-cores
- **Data:** 2026-12-23
- **Branch:** `feat/002-blocos-workout-e-cores`, a partir da `feat/001-meu-plano-no-celular`

## O que o usuário pediu, depois de abrir a prévia da 001

1. Não gostou da demonstração de volume em cada dia (a silhueta na faixa de 7 dias). Quer outras propostas.
2. Quer ver os **blocos de cada treino de corrida**, em termos de pace, zona cardíaca ou outra especificação do treino. Perguntou se a falta era por causa do estágio do projeto; se não for, quer já.
3. Quer o arquivo **`.workout`** para compartilhar com o app Exercício, do Apple Watch.
4. Não gostou das cores. Quer opções no padrão "60x20x10", lido aqui como a regra 60-30-10: dominante, secundária e destaque.

## O que já se sabe

- Os blocos existem na 001, mas o usuário viu um leve de 2 km, que tem **um bloco só** ("Ritmo: leve, dá para conversar"). Treino com vários blocos só aparece da 3ª semana em diante (RN-25), e só com 3 corridas ou mais. Pace só existe em "Melhorar o tempo" com tempo recente (RN-27). Zona cardíaca não existe em lugar nenhum.
- **`.workout` é viável sem app nativo.** É o `WorkoutPlan` do WorkoutKit em protobuf, sem documentação da Apple, com o mapa de campos levantado por terceiros: [workoutgen, FORMAT.md](https://github.com/ayaanh03/workoutgen/blob/main/FORMAT.md) (MIT) e [bibixx/workoutkit](https://github.com/bibixx/workoutkit), biblioteca em TypeScript que também decodifica. A Apple confirma que o arquivo só entra e sai em binário ([fórum](https://developer.apple.com/forums/thread/750557)).
- O formato tem aquecimento, blocos com repetição (trabalho e recuperação) e desaquecimento. Cada passo tem meta de distância, de tempo ou aberta, e **no máximo um alerta**: pace (médio ou atual, valor ou faixa) ou frequência (faixa em bpm ou **zona de 1 a 5, que usa as zonas do próprio relógio da pessoa**).
- Para importar: abrir o arquivo no iPhone pareado com o Apple Watch, e o app Exercício recebe.

## Decisões já tomadas pelo usuário

- As decisões visuais (cor e faixa de dias) são dele, escolhidas entre propostas. O desenvolvimento só começa depois da escolha.
- Continua tudo no aparelho, sem login, Strava nem IA.
- **Volume de cada dia: "Só texto"** (opção 2A, 23/12). A faixa mostra distância e nome do treino, sem desenho.
- **Blocos do treino: "Raias"** (opção 3B, 23/12). A linha do treino corre em cinco raias, uma por zona cardíaca. Design recomendava a Planilha; vale a escolha dele.
- **Cores: "Pista, refeita"** (opção C, 23/12). A cor mais viva fica nos 10%: chão `#121011` / `#F7F5F3`, topo `#2A2729`, destaque `#E8102A`. O risco sai do vermelho e vai para âmbar.
- **O `.workout` de teste abriu no iPhone dele** (23/12). Ele não disse como apareceram os alertas nem o caminho até o relógio.
- **Seguidas pela recomendação de Produto, sem o usuário ter sido perguntado:** alerta do leve e do longão por zona, e os paces de treino dentro do arquivo. Avisar no fechamento.

## Fora do pedido

Ler frequência cardíaca do relógio, Apple Health e envio automático para o Apple Watch.
