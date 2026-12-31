# CLAUDE.md

Guia de trabalho para o Claude neste repositório.

## Projeto

App Corrida: app para reunir dados de treinos de corrida e interagir com eles para criar ou alterar planos. O app reconhece e analisa os treinos e dá ao usuário controle total do plano, com feedback ou replanejamento a qualquer momento. MVP para amigos e família, projetado para múltiplos usuários.

É um projeto de aprendizado do ciclo completo de desenvolvimento de software (SDLC) com IA.

## Regras de trabalho

- Responder sempre em português, de forma direta e concisa.
- Ao propor ou executar algo, dizer a etapa do SDLC a que a ação pertence (concepção, design, desenvolvimento, segurança, banco de dados, testes, etc.).
- Não usar a skill `treinador-corrida` como base do projeto.
- Antes de implementar uma decisão, registrá-la como ADR em `docs/decisions/` e atualizar o índice em `docs/decisions/README.md`.
- Perguntar as decisões em aberto uma por vez, até que cada ramo esteja resolvido. Dentro de uma entrega, os agentes decidem e registram, e vai para o usuário só o que o ADR 0230 reserva a ele.
- **Toda mudança no app passa pela esteira de agentes** (ADR 0230): `produto`, `ux`, `design`, `desenvolvedor`, `qa`, `seguranca` e `tech-lead`, em sequência, conduzidos pela skill `entrega`. Se uma etapa pedir alteração, a entrega volta a Produto e passa por todos de novo. Vale mesmo quando o usuário não citar os agentes.
- O usuário atua em todo o projeto e é dono dos critérios de aceitação e da decisão final.
- Fazer commits pequenos, no padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`...), com mensagens claras para que o usuário consiga ler cada entrega.
- Descrever nos PRs o que mudou e por quê.
- Acompanhar o andamento no board "App corrida live run" do Trello (https://trello.com/b/CTSU0zLf), que é a fonte da verdade (ADR 0268). Toda entrega tem card e branch e entra por PR com o link do card na descrição, inclusive lotes de ADRs. Nada de commit direto na `main`. Mover o card a cada passo: "Em andamento" ao começar, "Revisão" ao abrir o PR e "Concluído" quando ele entrar na `main`. Não criar issue nova no GitHub.
- **Leitura enxuta no começo da sessão** (ADR 0271): para dizer onde o projeto está ou o próximo passo, ler só o git (`git fetch`, diferença para a `origin/main` e PRs abertos), as listas "Em andamento", "Revisão" e "Backlog" do Trello, uma por vez, e as pendências abertas, pelo comando da seção "Comandos". Não ler o board inteiro, a lista "Concluído" nem o índice de ADRs sem a tarefa pedir.
- O painel do projeto é o artifact "Painel do Live Run" (https://claude.ai/artifact/QUuXtYCCmnMTFUxWPNUndG), que lê o Trello sozinho quando abre (ADR 0272). Para ele contar certo, todo card de um épico traz `Parte do épico #N` na descrição, e todo épico, `Etapa N da ordem do projeto`.
- Seguir a pirâmide de testes: unitários na base, integração no meio, E2E no topo. Respeitar os quality gates de CI antes de qualquer merge.
- Nunca commitar segredos, chaves ou tokens. Usar variáveis de ambiente (`.env*` está no `.gitignore`; documentar as variáveis em `.env.example`).
- **Só o merge pede aprovação do usuário** (ADR 0270): uma vez para cada PR, com a CI verde. Push de branch, abrir ou atualizar PR e mover card não pedem confirmação: fazer e contar o que foi feito. Continua com o usuário o que o ADR 0230 reserva a ele: gasto de dinheiro, dado pessoal saindo do aparelho, ação irreversível (apagar dado, reescrever histórico enviado) e mudança no foco do app.
- Ao fim de cada épico ou grande entrega, fazer um fechamento de tópico: atualizar o board, resumir o que foi entregue (ADRs, PRs, board), listar o que ficou pendente e qual é o próximo épico, e indicar se é um bom momento para iniciar um novo contexto. O usuário decide quando trocar de contexto. Tudo o que for necessário para retomar deve estar no repositório, no board ou nos PRs, nunca só na conversa.

## Onde cada coisa acontece

| Onde | O quê |
|---|---|
| Project do Claude | conversa, comparação de opções visuais e decisões |
| Claude Code, neste repositório | ADR, código, testes e PR |
| Trello | andamento (ADR 0268) |

Decisão tomada fora daqui entra no `pedido.md` da entrega ou num ADR **antes** do código. Nada que só exista na conversa do Project vale como especificação.

## Stack

- **App:** React Native + Expo, TypeScript. iOS primeiro, validando Android cedo. Execução via Expo Go no iPhone.
- **Backend:** Supabase (Postgres, auth, RLS).
- **Motor de regras:** pacote TypeScript isolado (`packages/rules-engine`).
- **IA:** interface agnóstica de provedor (`packages/ai-provider`). Claude como primeira implementação, provedor fake para testes.
- **Dados de treino:** API do Strava (polling a cada 2h + atualização manual, conciliação dos últimos 7 dias). **Dados do Strava nunca vão para a IA**, nem derivados (ADR 0106): só o motor de regras os usa.
- **Feedback:** caixa de entrada dentro do app, sem push.
- **Design:** Claude (design mode), sem Figma.

Detalhes e justificativas em [`docs/decisions/`](docs/decisions/README.md).

## Estrutura de pastas (provisória)

```
apps/mobile/            App Expo
packages/rules-engine/  Motor de regras
packages/ai-provider/   Interface e implementações de IA
supabase/               Migrations e configuração
tests/                  Testes (pasta dedicada)
docs/decisions/         ADRs
docs/entregas/          Pedido, pareceres e pendências de cada entrega
.claude/agents/         Os sete agentes da esteira
.github/                CI (GitHub Actions)
```

## Comandos

Todos rodam na raiz, com o Node 24 (ADR 0130). O `.npmrc` tem `engine-strict`, então o `npm install` falha com outra versão (ADR 0221).

- Ativar o Node 24: `fnm use` (lê o `.nvmrc`)
- Instalar dependências: `npm install`
- Lint: `npm run lint`
- Formatação: `npm run format:check` (checa) e `npm run format` (corrige). `docs/` e os `.md` ficam de fora (ADR 0222).
- Typecheck: `npm run typecheck` (raiz e cada workspace)
- Rodar o app: `npm run start -w @app-corrida/mobile` e ler o QR code com o Expo Go no iPhone. No emulador Android: `npm run android -w @app-corrida/mobile`. Só em rede de confiança e nunca com `--tunnel`: com o túnel, quem souber o endereço executa código no app aberto e lê o plano. Sempre no mesmo computador: em outro, o app abre vazio, e o plano antigo fica no iPhone sem aparecer.
- Exportar para a web, só para conferir e mostrar (ADR 0232): `npm run exportar:web -w @app-corrida/mobile`, que sai em `apps/mobile/dist-web`. Depois de mexer em `app.json`, limpar o cache: `npm run exportar:web -w @app-corrida/mobile -- --clear`.
- Testes unitários: `npm run test:unit` (Jest, com cobertura mínima por pacote; ADRs 0119, 0124 e 0225). Os testes ficam em `tests/unit/<pacote>/`; os do app, em `tests/unit/mobile/`, usam o React Native Testing Library, em que `render` e `fireEvent` são assíncronos (`await`).
- Supabase local: com o Docker Desktop no ar, `npx supabase start` sobe o ambiente, `npx supabase status` mostra as URLs e as chaves locais, e `npx supabase stop` derruba tudo. O CLI é uma devDependency fixada (ADR 0227). Migrations: TBD (épico #4).
- Dados de uso do Supabase: o CLI envia dados de uso a cada comando (identificador da máquina, sistema, comando e nomes de algumas variáveis de ambiente; nada do app). Desligar uma vez em cada computador: `npx supabase telemetry disable`. Os testes de integração e a CI já desligam, com `SUPABASE_TELEMETRY_DISABLED=1` (P-351 da entrega 003).
- Testes de integração: `npm run test:integration`, com o Supabase local no ar. Os testes ficam em `tests/integration/` e usam o `criarClienteAdmin()` de `tests/integration/supabase.ts` (ADR 0228). A URL e a chave vêm de `SUPABASE_URL` e `SUPABASE_SECRET_KEY` ou, sem elas, do `supabase status` (ADR 0229).
- Pendências abertas de todas as entregas, no Git Bash (ADR 0271): `awk -F'|' '/^\| P-/ {e=tolower($(NF-1)); if (e !~ /^ *(\*\*)?(fechada|corrigida|resolvida)/ || e ~ /continua aberta/) print $2 "|" $6 "|" $7 "|" $(NF-1)}' docs/entregas/0*/pendencias.md`
- Testes E2E: `npm run test:e2e`, com um emulador Android ligado e o [Maestro](https://docs.maestro.dev) instalado (ADR 0273). Os fluxos ficam em `tests/e2e/` e tocam pelo `testID`. O comando instala o Expo Go no emulador e **apaga os dados dele**; por isso, recusa celular. Capturas e registros em `test-results/e2e/`.
- CI: `.github/workflows/ci.yml` roda em todo PR para a `main` o lint com a formatação, o typecheck, a busca de segredos, os testes unitários, os de integração (ADR 0267) e o E2E (ADR 0273). A cobertura por pacote sai no resumo da execução, e as capturas do E2E, no artifact `e2e`.
