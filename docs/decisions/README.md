# Decisões de arquitetura (ADRs)

Cada decisão relevante é registrada aqui antes de ser implementada, no formato: título, status, contexto, decisão, consequências.

**Status possíveis:** Proposta, Aceita, Adiada, Substituída, Rejeitada.

| # | Decisão | Status |
|---|---------|--------|
| 0001 | [Monorepo com pasta dedicada de testes](0001-monorepo-com-pasta-de-testes.md) | Aceita |
| 0002 | [Stack do app: React Native + Expo + TypeScript, iOS primeiro](0002-stack-react-native-expo-typescript.md) | Aceita |
| 0003 | [Backend: Supabase com Postgres, auth e RLS](0003-backend-supabase.md) | Aceita |
| 0004 | [Motor de regras como pacote isolado](0004-motor-de-regras-isolado.md) | Aceita (revisada pelo ADR 0022) |
| 0005 | [Provedor de IA agnóstico, com Claude como primeira implementação e fake para testes](0005-provedor-de-ia-agnostico.md) | Aceita |
| 0006 | [Strava como fonte inicial, com polling agendado e pull-to-refresh](0006-strava-polling-e-pull-to-refresh.md) | Aceita (revisada pelos ADRs 0109 e 0111) |
| 0007 | [Feedback em caixa de entrada no app, sem push](0007-feedback-em-caixa-de-entrada.md) | Aceita |
| 0008 | [Modelo de planos em duas camadas (genérico e específico)](0008-modelo-de-planos-em-duas-camadas.md) | Aceita (revisada pelo ADR 0103) |
| 0009 | [Protótipo pessoal primeiro, depois Health Connect / Apple Health ao abrir para amigos e família](0009-prototipo-pessoal-depois-health.md) | Aceita |
| 0010 | [Execução via Expo Go no iPhone, sem assinatura Apple Developer por enquanto](0010-expo-go-sem-apple-developer.md) | Aceita |
| 0011 | [Estratégia de testes: pirâmide com quality gates de CI](0011-estrategia-de-testes-piramide.md) | Aceita |
| 0012 | [Design e wireframes feitos no Claude (design mode), sem Figma](0012-design-no-claude-sem-figma.md) | Aceita |
| 0013 | [Adiados: questionário de prontidão para saúde e registro manual de treinos](0013-adiados-prontidao-e-registro-manual.md) | Adiada |
| 0014 | [Musculação entra no plano como carga que afeta a corrida](0014-musculacao-como-carga-no-plano.md) | Aceita (revisada pelo ADR 0137) |
| 0015 | [Nível de corrida sugerido pelo Strava e confirmado pelo usuário](0015-nivel-de-corrida-sugerido-e-confirmado.md) | Aceita |
| 0016 | [Plano específico com distância livre](0016-plano-especifico-com-distancia-livre.md) | Aceita (revisada pelo ADR 0103) |
| 0017 | [Avisar sobre riscos da meta sem bloquear a criação do plano](0017-avisar-riscos-sem-bloquear-plano.md) | Aceita |
| 0018 | [Replanejamento por ações prontas e por conversa livre](0018-replanejamento-acoes-prontas-e-conversa.md) | Aceita (revisada pelos ADRs 0078, 0085 e 0094) |
| 0019 | [Conexão com o Strava obrigatória](0019-conexao-strava-obrigatoria.md) | Aceita (revisada pelo ADR 0213) |
| 0020 | [Autenticação por e-mail com link mágico](0020-autenticacao-email-link-magico.md) | Aceita |
| 0021 | [Pace alvo sugerido a partir do Strava](0021-pace-alvo-sugerido-pelo-strava.md) | Aceita (revisada pelo ADR 0103) |
| 0022 | [IA propõe o plano, motor de regras valida](0022-ia-propoe-regras-validam-plano.md) | Aceita (revisada pelos ADRs 0106 e 0107) |
| 0023 | [Plano inteiro com detalhe progressivo](0023-plano-inteiro-com-detalhe-progressivo.md) | Aceita (revisada pelo ADR 0139) |
| 0024 | [Treinos estruturados por blocos com pace alvo](0024-treinos-estruturados-por-blocos.md) | Aceita (revisada pelo ADR 0247) |
| 0025 | [Strava marca o treino como feito, e o usuário corrige](0025-strava-marca-treino-feito-usuario-corrige.md) | Aceita |
| 0026 | [Treino não feito gera ajuste automático do plano, com aviso](0026-treino-nao-feito-ajuste-automatico.md) | Aceita (revisada pelos ADRs 0078 e 0107) |
| 0027 | [Atividade fora do plano conta como carga e gera ajuste com aviso](0027-atividade-fora-do-plano-conta-como-carga.md) | Aceita (revisada pelo ADR 0107) |
| 0028 | [Feedback do usuário vira contexto e gera proposta de ajuste quando relevante](0028-feedback-do-usuario-como-contexto.md) | Aceita |
| 0029 | [Dados enviados ao provedor de IA](0029-dados-enviados-ao-provedor-de-ia.md) | Aceita (revisada pelo ADR 0106) |
| 0030 | [Exclusão de conta e dados fora do MVP](0030-exclusao-de-conta-adiada.md) | Adiada |
| 0031 | [Controle de custos da IA com teto mensal e limite por usuário](0031-controle-de-custos-da-ia.md) | Aceita |
| 0032 | [Nome do app: Live Run](0032-nome-do-app-live-run.md) | Aceita |
| 0033 | [Tom de voz: parceiro de treino](0033-tom-de-voz-parceiro-de-treino.md) | Aceita |
| 0034 | [Navegação por barra de abas inferior com Hoje no centro](0034-navegacao-por-abas-com-hoje-no-centro.md) | Aceita (revisada pelos ADRs 0065, 0138 e 0238) |
| 0035 | [Assistente de conversa chamado Piu](0035-assistente-de-conversa-piu.md) | Aceita |
| 0036 | [Tela de detalhe do treino como ponto central das ações](0036-tela-de-detalhe-do-treino.md) | Aceita (revisada pelos ADRs 0078 e 0084) |
| 0037 | [Onboarding e setup em fluxo linear, sem a barra de abas](0037-onboarding-e-setup-em-fluxo-linear.md) | Aceita (revisada pelos ADRs 0095, 0097, 0099, 0102 e 0239) |
| 0038 | [Conteúdo da aba Perfil, com o histórico de replanejamentos](0038-conteudo-da-aba-perfil.md) | Aceita (revisada pelos ADRs 0094 e 0116) |
| 0039 | [Lesões e limitações como campo opcional no setup](0039-lesoes-e-limitacoes-no-setup.md) | Aceita (revisada pelo ADR 0234) |
| 0040 | [Falha na importação do histórico do Strava não bloqueia o setup](0040-falha-na-importacao-do-strava.md) | Aceita |
| 0041 | [Dias da semana de cada modalidade escolhidos no setup e editáveis no Perfil](0041-dias-da-semana-fixos-e-editaveis.md) | Substituída pelo ADR 0097 |
| 0042 | [Idade sem limite mínimo, só com validação de valor plausível](0042-idade-sem-limite-minimo.md) | Aceita |
| 0043 | [Data de início do plano escolhida no setup](0043-data-de-inicio-escolhida-no-setup.md) | Aceita (revisada pelo ADR 0102) |
| 0044 | [Detalhamento da próxima semana na rotina das 22h do último dia da semana](0044-detalhamento-semanal-na-rotina-das-22h.md) | Aceita (revisada pelos ADRs 0139, 0235 e 0237) |
| 0045 | [Atividade feita em outro dia não é ligada ao treino previsto](0045-atividade-em-outro-dia-nao-e-religada.md) | Aceita (revisada pelo ADR 0078) |
| 0046 | [Atividades compatíveis do mesmo dia são somadas como um treino](0046-atividades-do-mesmo-dia-somadas.md) | Aceita |
| 0047 | [Só o ajuste automático mais recente pode ser desfeito](0047-so-o-ajuste-mais-recente-pode-ser-desfeito.md) | Aceita |
| 0048 | [Feedback pós-treino como campo opcional no card do Hoje](0048-feedback-opcional-no-card-do-hoje.md) | Aceita (revisada pelo ADR 0257) |
| 0049 | [Falha na sincronização com o Strava suspende o "não feito" automático](0049-falha-de-sincronizacao-suspende-nao-feito.md) | Aceita |
| 0050 | [Mensagens em Notificações assinadas pelo Piu](0050-notificacoes-assinadas-pelo-piu.md) | Aceita (revisada pelo ADR 0117) |
| 0051 | [Dor ou lesão no feedback não gera recomendação automática de procurar um profissional](0051-sem-recomendacao-automatica-de-profissional.md) | Aceita |
| 0052 | [Proposta pendente vence quando o plano muda e é refeita pelo Piu](0052-proposta-desatualizada-e-refeita.md) | Aceita |
| 0053 | [Editar uma proposta é conversar com o Piu](0053-editar-proposta-e-conversar-com-o-piu.md) | Aceita |
| 0054 | [Mensagem lida ao abrir e propostas pendentes no topo de Notificações](0054-lidas-e-propostas-aguardando.md) | Aceita |
| 0055 | [Feedback salvo antes da análise, e falha da IA sem mensagem de erro](0055-feedback-salvo-antes-da-analise.md) | Aceita |
| 0056 | [Feedback pode ser apagado, mas não editado](0056-feedback-pode-ser-apagado-nao-editado.md) | Aceita (revisada pelo ADR 0257) |
| 0057 | [Ação pronta "trocar dia" dentro da semana atual do plano](0057-acao-trocar-dia.md) | Substituída pelo ADR 0078 |
| 0058 | ["Pular" e "não será feito" são a mesma ação](0058-pular-e-nao-sera-feito-sao-a-mesma-acao.md) | Substituída pelo ADR 0078 |
| 0059 | [Ação pronta "semana mais leve" reduz só a corrida restante da semana](0059-acao-semana-mais-leve.md) | Substituída pelo ADR 0085 |
| 0060 | [Ação pronta "adiar a prova" recalcula a estrutura pelas regras](0060-acao-adiar-a-prova.md) | Aceita (revisada pelos ADRs 0084 e 0236) |
| 0061 | [Mudança nos dados do setup passa por revisão antes de valer](0061-mudanca-no-perfil-passa-por-revisao.md) | Substituída pelo ADR 0095 |
| 0062 | [Proposta da conversa com o Piu aparece na conversa e vai para Notificações se ficar pendente](0062-proposta-do-piu-na-conversa.md) | Aceita |
| 0063 | [Wireframes em artifact HTML de baixa fidelidade](0063-wireframes-em-artifact-html.md) | Aceita |
| 0064 | [Atualização manual do Strava por gesto de puxar e por botão](0064-atualizacao-manual-puxar-e-botao.md) | Aceita |
| 0065 | [Faixa de 7 dias no Hoje, centrada no dia atual, no lugar do lembrete do treino anterior](0065-faixa-de-7-dias-centrada-no-hoje.md) | Aceita (revisada pelos ADRs 0070, 0240 e 0258) |
| 0066 | [Card do Hoje sem ações rápidas, com as ações só no detalhe do treino](0066-card-do-hoje-sem-acoes-rapidas.md) | Aceita (revisada pelo ADR 0240) |
| 0067 | [Corrida e musculação no mesmo dia: card principal da corrida e card resumido da musculação](0067-corrida-e-musculacao-no-mesmo-dia.md) | Aceita |
| 0068 | [Dia de descanso no Hoje mostra só "Dia de descanso"](0068-dia-de-descanso-no-hoje.md) | Aceita (revisada pelo ADR 0240) |
| 0069 | [Tocar em um dia com dois treinos na faixa abre a escolha do treino](0069-dia-com-dois-treinos-abre-escolha.md) | Aceita |
| 0070 | [Ícone da modalidade e cor de status no contorno do dia na faixa de 7 dias](0070-icones-e-cores-de-status-na-faixa.md) | Aceita |
| 0071 | [Dia com um treino feito e outro não fica verde com selo "!" na faixa](0071-dia-misto-verde-com-selo.md) | Aceita |
| 0072 | [Dia atual com treino ainda por fazer fica com o contorno padrão](0072-dia-atual-parcial-fica-no-padrao.md) | Aceita |
| 0073 | [Selos ✓ e ✕ reforçam a cor do contorno na faixa de 7 dias](0073-selos-de-status-na-faixa.md) | Aceita (revisada pelo ADR 0240) |
| 0074 | [Dia atual na faixa se destaca pelo fundo preenchido](0074-destaque-do-dia-atual-na-faixa.md) | Substituída pelo ADR 0144 |
| 0075 | [Detalhe do treino mostra os paces em lista e compara previsto e feito só no geral](0075-paces-sem-barras-e-comparacao-geral.md) | Aceita (revisada pelo ADR 0080) |
| 0076 | [Ações, feedback e Piu ficam numa área fixa no rodapé do detalhe do treino](0076-acoes-e-feedback-no-rodape-do-detalhe.md) | Aceita (revisada pelos ADRs 0157, 0240 e 0250) |
| 0077 | [Apagar um feedback pede confirmação](0077-apagar-feedback-pede-confirmacao.md) | Aceita |
| 0078 | [Mudar um treino é replanejar com o Piu, no lugar de "Pular" e "Trocar dia"](0078-replanejar-treino-com-o-piu.md) | Aceita (revisada pelos ADRs 0084, 0106 e 0236) |
| 0079 | [O executado no detalhe do treino usa só o resumo do Strava](0079-executado-so-com-o-resumo-do-strava.md) | Aceita |
| 0080 | [Treino feito mostra só o previsto × feito](0080-treino-feito-mostra-so-previsto-x-feito.md) | Aceita (revisada pelo ADR 0240) |
| 0081 | [Tela inicial do Plano com objetivo, fases e semanas](0081-tela-inicial-do-plano.md) | Aceita (revisada pelos ADRs 0094 e 0241) |
| 0082 | [Fases do plano em retângulos de mesma largura, com rolagem horizontal](0082-fases-em-faixa-com-rolagem.md) | Aceita (revisada pelo ADR 0241) |
| 0083 | [Detalhe do plano com o volume semanal previsto × feito](0083-detalhe-do-plano.md) | Aceita (revisada pelos ADRs 0094, 0098 e 0241) |
| 0084 | ["Semana mais leve" e "Adiar objetivo" viram sugestões de pedido ao Piu](0084-acoes-da-semana-viram-sugestoes-do-piu.md) | Aceita (revisada pelo ADR 0085) |
| 0085 | [Sugestões de pedido no Piu geram uma proposta do Piu](0085-sugestoes-do-piu-geram-proposta.md) | Aceita (revisada pelo ADR 0236) |
| 0086 | [Mensagem de Notificações abre em tela própria](0086-mensagem-abre-em-tela-propria.md) | Aceita (revisada pelo ADR 0238) |
| 0087 | [Lista de Notificações em ordem cronológica, com dia e hora em cada mensagem](0087-lista-de-notificacoes-cronologica.md) | Aceita |
| 0088 | [Antes e depois em uma linha por dia, com o antes riscado](0088-antes-e-depois-em-linhas.md) | Aceita |
| 0089 | [Mensagens lidas são excluídas 30 dias depois da leitura](0089-notificacoes-lidas-excluidas-apos-30-dias.md) | Aceita (revisada pelo ADR 0094) |
| 0090 | [Conversa única e contínua com o Piu](0090-conversa-unica-com-o-piu.md) | Aceita (revisada pelo ADR 0106) |
| 0091 | [Sugestões de pedido aparecem só no início de um assunto](0091-sugestoes-de-pedido-so-no-inicio.md) | Aceita |
| 0092 | [O histórico da conversa com o Piu é mantido](0092-historico-da-conversa-mantido.md) | Aceita (revisada pelo ADR 0094) |
| 0093 | [Limite diário de mensagens mantido, com aviso só perto do fim](0093-limite-diario-com-aviso-no-fim.md) | Aceita |
| 0094 | [Perfil só com dados pessoais, sem itens do plano nem histórico de replanejamentos](0094-perfil-so-com-dados-pessoais.md) | Aceita (revisada pelos ADRs 0098, 0099 e 0193) |
| 0095 | [Editar o perfil salva os dados e leva ao Piu com o que mudou](0095-editar-perfil-leva-ao-piu.md) | Aceita (revisada pelos ADRs 0098 e 0099) |
| 0096 | [Sair da conta pede confirmação](0096-sair-pede-confirmacao.md) | Aceita |
| 0097 | [Frequência semanal no lugar de dias fixos](0097-frequencia-semanal-sem-dias-fixos.md) | Aceita (revisada pelos ADRs 0098 e 0137) |
| 0098 | [Frequência semanal fica no Perfil, em Meus dados](0098-frequencia-semanal-no-perfil.md) | Aceita (revisada pelo ADR 0137) |
| 0099 | [Nome no Perfil, sugerido pelo Strava](0099-nome-no-perfil.md) | Aceita (revisada pelo ADR 0234) |
| 0100 | [Boas-vindas só com uma frase e o campo de e-mail](0100-boas-vindas-so-com-frase-e-email.md) | Aceita (revisada pelo ADR 0239) |
| 0101 | [Progresso do setup com barra e contagem de passos](0101-progresso-do-setup-com-passos.md) | Aceita (revisada pelo ADR 0239) |
| 0102 | [Plano fica ativo direto depois de gerar, sem tela de revisão e aceite](0102-plano-ativo-direto-apos-gerar.md) | Aceita |
| 0103 | [Objetivo em três opções: completar uma distância, melhorar o tempo ou sem objetivo definido](0103-objetivo-em-tres-opcoes.md) | Aceita (revisada pelos ADRs 0214 e 0248) |
| 0104 | [Prazo sugerido em "Completar uma distância" é calculado pelas regras](0104-prazo-sugerido-pelas-regras.md) | Aceita |
| 0105 | [Integração com a API do Strava no backend, sem o Strava MCP](0105-api-do-strava-no-backend.md) | Aceita |
| 0106 | [Dados do Strava nunca vão para a IA](0106-dados-do-strava-nunca-vao-para-a-ia.md) | Aceita |
| 0107 | [Ajustes disparados pelo Strava são feitos só pelo motor de regras](0107-ajustes-do-strava-so-pelo-motor-de-regras.md) | Aceita |
| 0108 | [Histórico do Strava: 12 semanas, só o resumo de cada atividade](0108-historico-de-12-semanas-com-resumo.md) | Aceita |
| 0109 | [Polling no Supabase a cada 2h, das 5h às 23h](0109-polling-a-cada-2h.md) | Aceita |
| 0110 | [Permissão activity:read_all no Strava, sem guardar mapa ou GPS](0110-permissao-activity-read-all.md) | Aceita |
| 0111 | [Cada consulta concilia as atividades dos últimos 7 dias](0111-conciliacao-dos-ultimos-7-dias.md) | Aceita |
| 0112 | [Tokens do Strava cifrados com o Supabase Vault](0112-tokens-do-strava-no-vault.md) | Aceita |
| 0113 | [Limite de atletas do app no Strava](0113-limite-de-atletas-no-strava.md) | Aceita |
| 0114 | [Testes da integração com o Strava sem depender do Strava real](0114-testes-da-integracao-com-o-strava.md) | Aceita |
| 0115 | [Marca do Strava no app](0115-marca-do-strava-no-app.md) | Aceita |
| 0116 | [Desconectar o Strava deixa o app no estado de falha de sincronização](0116-desconectar-o-strava.md) | Aceita |
| 0117 | [Conversa sobre um ajuste disparado pelo Strava leva só o antes e o depois do plano](0117-piu-sem-o-motivo-dos-ajustes-do-strava.md) | Aceita |
| 0118 | [Planejamento de testes e CI antes do setup do monorepo](0118-planejamento-de-testes-e-ci-antes-do-setup.md) | Aceita (revisada pelo ADR 0231) |
| 0119 | [Jest como runner de testes unitários e de integração](0119-runner-jest.md) | Aceita |
| 0120 | [E2E com Maestro no Android](0120-e2e-com-maestro.md) | Aceita |
| 0121 | [CI no GitHub Actions](0121-ci-no-github-actions.md) | Aceita |
| 0122 | [Repositório público para os quality gates bloquearem o merge](0122-repositorio-publico.md) | Aceita |
| 0123 | [Todos os quality gates rodam e bloqueiam o merge em todo PR](0123-gates-obrigatorios-em-todo-pr.md) | Aceita (revisada pelo ADR 0267) |
| 0124 | [Cobertura mínima de testes por pacote](0124-cobertura-minima-por-pacote.md) | Aceita |
| 0125 | [Fluxos cobertos pelo E2E do MVP](0125-fluxos-cobertos-pelo-e2e.md) | Aceita (revisada pelo ADR 0219) |
| 0126 | [Gitleaks na CI e push protection do GitHub](0126-scanner-de-segredos.md) | Aceita |
| 0127 | [App mobile entregue em fatias verticais](0127-app-mobile-em-fatias-verticais.md) | Aceita (revisada pelos ADRs 0220 e 0231) |
| 0128 | [Provedor de IA construído no épico do motor de regras](0128-ai-provider-no-epico-do-motor-de-regras.md) | Aceita |
| 0129 | [npm workspaces como gerenciador do monorepo](0129-npm-workspaces.md) | Aceita |
| 0130 | [Node 24 LTS fixado no projeto](0130-node-24-lts.md) | Aceita |
| 0131 | [ESLint e Prettier para lint e formatação](0131-eslint-e-prettier.md) | Aceita |
| 0132 | [Expo Router para a navegação do app](0132-expo-router.md) | Aceita |
| 0133 | [StyleSheet com módulo de tokens para os estilos do app](0133-stylesheet-com-tokens.md) | Aceita |
| 0134 | [Pacotes internos consumidos como TypeScript fonte, sem build](0134-pacotes-internos-sem-build.md) | Aceita |
| 0135 | [Pasta `tests/` organizada por camada da pirâmide](0135-pasta-tests-por-camada.md) | Aceita |
| 0136 | [Todos os quality gates ativos desde o setup, com testes de fumaça](0136-gates-ativos-desde-o-setup.md) | Aceita (revisada pelos ADRs 0267 e 0273) |
| 0137 | [Outras atividades declaradas no setup, só como registro de carga](0137-outras-atividades-como-registro-de-carga.md) | Aceita |
| 0138 | [Identidade visual do Live Run](0138-identidade-visual.md) | Aceita (revisada pelo ADR 0243) |
| 0139 | [Detalhamento semanal pela IA, sem dados do Strava](0139-detalhamento-semanal-sem-dados-do-strava.md) | Aceita |
| 0140 | [Direção visual esportiva sobre a base da identidade](0140-direcao-visual-esportiva.md) | Aceita (revisada pelos ADRs 0242, 0243 e 0244) |
| 0141 | [Skills de design copiadas para o repositório](0141-skills-de-design.md) | Aceita |
| 0142 | [Tons de status, fundo com transparência e selos](0142-tons-de-status-e-selos.md) | Substituída pelo ADR 0242 |
| 0143 | [Definições de alta fidelidade registradas no design system Live Run](0143-alta-fidelidade-no-design-system.md) | Aceita |
| 0144 | [Dia atual na faixa se destaca por uma barra embaixo](0144-dia-atual-com-barra-embaixo.md) | Substituída pelo ADR 0242 |
| 0145 | [Antes e depois com o antes riscado e uma seta no depois](0145-antes-e-depois-com-riscado-e-seta.md) | Aceita (revisada pelo ADR 0244) |
| 0146 | [Ícones dos tipos de atividade em figuras](0146-icones-de-atividade-em-figuras.md) | Aceita (revisada pelo ADR 0242) |
| 0147 | [Ícone da aba Hoje elevado, com o número do dia](0147-icone-do-hoje-elevado.md) | Substituída pelo ADR 0244 |
| 0148 | [Telas de alta fidelidade em artifact próprio, com o código no repositório](0148-telas-de-alta-fidelidade-em-artifact.md) | Aceita |
| 0149 | [Chips de status do treino](0149-chips-de-status-do-treino.md) | Aceita (revisada pelos ADRs 0243 e 0244) |
| 0150 | [Aviso neutro de falha do Strava](0150-aviso-neutro-de-falha-do-strava.md) | Aceita (revisada pelo ADR 0244) |
| 0151 | [Contagem de não lidas na aba Notificações](0151-contagem-de-nao-lidas.md) | Aceita |
| 0152 | [Folha da escolha do treino](0152-folha-da-escolha-do-treino.md) | Aceita (revisada pelo ADR 0244) |
| 0153 | [Número em destaque no card do treino](0153-numero-em-destaque-no-card-do-treino.md) | Aceita (revisada pelo ADR 0242) |
| 0154 | [Cabeçalho e seções do detalhe do treino](0154-cabecalho-e-secoes-do-detalhe.md) | Aceita (revisada pelos ADRs 0157 e 0244) |
| 0155 | [Chip de não feito](0155-chip-de-nao-feito.md) | Aceita (revisada pelos ADRs 0243 e 0244) |
| 0156 | [Previsto × feito e origem no Strava](0156-previsto-feito-e-origem-no-strava.md) | Aceita |
| 0157 | [Ações diretas no detalhe do treino](0157-acoes-diretas-no-detalhe.md) | Aceita (revisada pelo ADR 0240) |
| 0158 | [Rodapé fixo do detalhe do treino](0158-rodape-fixo-do-detalhe.md) | Aceita (revisada pelo ADR 0238) |
| 0159 | [Balões de mensagem do feedback e do Piu](0159-baloes-de-mensagem.md) | Aceita |
| 0160 | ["Feedback salvo" na própria mensagem](0160-feedback-salvo-na-propria-mensagem.md) | Aceita |
| 0161 | [Aviso neutro com link](0161-aviso-neutro-com-link.md) | Aceita |
| 0162 | [Proposta do Piu na conversa, com o treino como contexto](0162-proposta-do-piu-na-conversa.md) | Aceita |
| 0163 | [Diálogo de confirmação próprio](0163-dialogo-de-confirmacao.md) | Aceita (revisada pelo ADR 0244) |
| 0164 | [Título de seção sem caixa alta](0164-titulo-de-secao-sem-caixa-alta.md) | Aceita |
| 0165 | [Seções em grupo sem contorno](0165-secoes-em-grupo-sem-contorno.md) | Aceita (revisada pelo ADR 0244) |
| 0166 | [Linhas de apoio em frases, sem pontos médios](0166-linhas-de-apoio-em-frases.md) | Aceita |
| 0167 | [Card do objetivo com a distância em destaque](0167-card-do-objetivo.md) | Aceita (revisada pelos ADRs 0241 e 0244) |
| 0168 | [Faixa de fases com contorno na fase atual](0168-faixa-de-fases.md) | Aceita (revisada pelo ADR 0241) |
| 0169 | [Dias da semana num grupo, com o dia em miniatura](0169-dias-da-semana-em-grupo.md) | Aceita (revisada pelos ADRs 0242 e 0244) |
| 0170 | [Linhas de semana e volume da semana em texto](0170-linhas-de-semana.md) | Aceita (revisada pelo ADR 0241) |
| 0171 | [Gráfico de volume semanal com a semana atual em faixa](0171-grafico-de-volume-semanal.md) | Aceita (revisada pelo ADR 0242) |
| 0172 | [Adiar objetivo com o seletor de data do sistema](0172-adiar-objetivo-com-seletor-nativo.md) | Aceita |
| 0173 | [Cabeçalho do detalhe do plano igual ao card do objetivo](0173-cabecalho-do-detalhe-do-plano.md) | Aceita (revisada pelo ADR 0241) |
| 0174 | [Contexto do plano no Piu com o ícone da aba Plano](0174-contexto-do-plano-no-piu.md) | Aceita |
| 0175 | [Acompanhamento do projeto no board do GitHub, com painel em artifact](0175-acompanhamento-no-board-com-painel.md) | Aceita (revisada pelos ADRs 0268 e 0272) |
| 0176 | [Coluna Revisão para issue com PR aguardando merge](0176-coluna-revisao-para-pr-aberto.md) | Aceita (revisada pelo ADR 0268) |
| 0177 | [Linha de mensagem com ponto de não lida, sem avatar](0177-linha-de-mensagem.md) | Aceita |
| 0178 | [Propostas aguardando você com a mesma linha, numa seção no topo](0178-propostas-aguardando-na-mesma-linha.md) | Aceita |
| 0179 | [Cabeçalho da mensagem com a assinatura do Piu acima do título](0179-cabecalho-da-mensagem.md) | Aceita |
| 0180 | [Chips de status da proposta, com o pendente em ardósia](0180-chips-de-status-da-proposta.md) | Aceita |
| 0181 | [Ações do ajuste com "Desfazer" no card e o link do Piu fora](0181-acoes-do-ajuste.md) | Aceita |
| 0182 | [Desfazer um ajuste pede confirmação e não tem refazer](0182-desfazer-pede-confirmacao.md) | Aceita |
| 0183 | [Antes e depois que não vale mais vira registro, em grupo sem contorno](0183-registro-do-antes-e-depois.md) | Aceita |
| 0184 | [Cabeçalho da conversa compacto, com o avatar do Piu, sem avatar nos balões](0184-cabecalho-da-conversa.md) | Aceita |
| 0185 | [Separador de dia da conversa só com texto, sem hora nas mensagens](0185-separador-de-dia.md) | Aceita |
| 0186 | [Sugestões de pedido em botões secundários, acima do campo](0186-sugestoes-de-pedido-em-botoes.md) | Aceita |
| 0187 | [Proposta aceita na conversa fica no card, com chip, nota e "Desfazer"](0187-proposta-aceita-na-conversa.md) | Aceita |
| 0188 | [Na conversa, a proposta com status final continua no card, sem botões](0188-status-final-no-card-da-conversa.md) | Aceita |
| 0189 | [Proposta editada continua no card, com o chip neutro "Editada"](0189-proposta-editada.md) | Aceita |
| 0190 | [Aviso de risco dentro do card da proposta, em `risco-suave` com contorno](0190-aviso-de-risco-na-proposta.md) | Aceita (revisada pelo ADR 0244) |
| 0191 | [Limite diário atingido troca o campo de mensagem por um aviso no rodapé](0191-limite-diario-no-rodape.md) | Aceita |
| 0192 | [IA indisponível vira um aviso neutro no lugar da resposta do Piu](0192-ia-indisponivel-na-conversa.md) | Aceita |
| 0193 | [Cabeçalho do Perfil com avatar, nome e e-mail, e Conta só com "Sair"](0193-cabecalho-do-perfil.md) | Aceita (revisada pelo ADR 0238) |
| 0194 | [Linhas de dados do Perfil com o rótulo em cima e o valor embaixo](0194-linhas-de-dados-do-perfil.md) | Aceita (revisada pelo ADR 0244) |
| 0195 | ["Desconectar o Strava" e "Sair" como linhas de ação em ardósia, sem vermelho](0195-linhas-de-acao-do-perfil.md) | Aceita |
| 0196 | [Status do Strava no Perfil em chip neutro, com a marca abaixo do grupo](0196-status-do-strava-em-chip.md) | Aceita |
| 0197 | ["Editar perfil" em botão secundário, com o formulário em tela própria e "Salvar" no rodapé fixo](0197-editar-perfil.md) | Aceita (revisada pelo ADR 0244) |
| 0198 | [Contador com − e + para a frequência semanal, com aviso quando passa de 7 atividades](0198-contador-da-frequencia.md) | Aceita (revisada pelos ADRs 0235, 0239 e 0244) |
| 0199 | [No "Editar perfil", o campo que mudou ganha contorno em ardósia e a legenda com o valor de antes](0199-campo-que-mudou.md) | Aceita (revisada pelo ADR 0244) |
| 0200 | [Mensagem pronta do perfil no campo do Piu, que cresce para mostrar o texto todo](0200-mensagem-pronta-no-piu.md) | Aceita |
| 0201 | [Strava desconectado no Perfil sem aviso à parte, com a seção Strava no topo e o botão oficial](0201-strava-desconectado-no-perfil.md) | Aceita |
| 0202 | [Boas-vindas com a marca à esquerda, no alto, e o campo de e-mail logo abaixo](0202-boas-vindas-com-a-marca-no-alto.md) | Aceita (revisada pelo ADR 0244) |
| 0203 | [Botão da etapa flutuante no fim da tela, sem fundo de rodapé, no onboarding](0203-botao-da-etapa-flutuante.md) | Aceita |
| 0204 | [Cada nível de corrida descrito com duas referências concretas, frequência e maior distância](0204-descricao-dos-niveis-com-referencias.md) | Aceita (revisada pelo ADR 0233) |
| 0205 | ["Verifique seu e-mail" alinhada à esquerda, com o envelope em círculo e sem ação principal](0205-verifique-o-email-a-esquerda.md) | Aceita |
| 0206 | [Explicação do Strava no onboarding com as garantias em lista, num grupo sem contorno](0206-explicacao-do-strava-com-garantias.md) | Aceita |
| 0207 | [Progresso do setup com o voltar e a contagem na mesma linha e uma barra fina embaixo](0207-progresso-do-setup.md) | Aceita (revisada pelo ADR 0244) |
| 0208 | [Opções de escolha do setup em cards com contorno e botão de rádio, com a marcada em primaria-suave](0208-opcoes-de-escolha.md) | Aceita (revisada pelos ADRs 0239 e 0244) |
| 0209 | [Sugestão das regras no setup numa nota com info, sem caixa, com o porquê e o link "Ajustar"](0209-sugestao-das-regras-em-nota.md) | Aceita |
| 0210 | [Risco no setup com o AvisoDeRisco abaixo dos campos e as alternativas em botões secundários](0210-risco-no-setup.md) | Aceita (revisada pelos ADRs 0239 e 0244) |
| 0211 | [Resumo do setup com a LinhaDeDado e um botão de lápis em cada linha](0211-resumo-do-setup.md) | Aceita (revisada pelo ADR 0244) |
| 0212 | [Montando o plano com o ícone Ritmo, o objetivo numa frase e a barra de progresso; falha no AvisoNeutro](0212-montando-o-plano.md) | Aceita (revisada pelo ADR 0239) |
| 0213 | ["Agora não" na conexão com o Strava, com o app em modo manual até conectar](0213-strava-opcional-com-agora-nao.md) | Aceita (revisada pelos ADRs 0234 e 0237) |
| 0214 | ["Outro" em "Qual é o seu objetivo?", com o texto levado ao Piu para virar proposta](0214-outro-objetivo-combinado-com-o-piu.md) | Aceita (revisada pelo ADR 0234) |
| 0215 | [Passos do setup completos, com o pace alvo na tela da distância e da data](0215-passos-do-setup-com-pace-na-tela-da-distancia.md) | Aceita (revisada pelos ADRs 0234 e 0239) |
| 0216 | [Treino sem meta de pace com faixa de intensidade em palavras](0216-treino-sem-meta-de-pace.md) | Aceita (revisada pelo ADR 0247) |
| 0217 | [Atividade fora do plano numa linha do Hoje e como ícone secundário na faixa](0217-atividade-fora-do-plano.md) | Aceita |
| 0218 | [Confirmação de desconectar o Strava com o diálogo do "Sair"](0218-confirmacao-de-desconectar-o-strava.md) | Aceita |
| 0219 | [E2E cobre o modo manual no fluxo 1 e a conexão com o Strava no fluxo 2](0219-e2e-cobre-o-modo-manual.md) | Aceita |
| 0220 | [Tela "Conecte o Strava" só entra no app no épico de Integração Strava](0220-tela-do-strava-so-no-epico-do-strava.md) | Aceita |
| 0221 | [`engine-strict` no npm para barrar outra versão do Node](0221-engine-strict-no-npm.md) | Aceita |
| 0222 | [Prettier não formata a documentação em Markdown](0222-prettier-fora-de-docs.md) | Aceita |
| 0223 | [Pacotes internos com o escopo `@app-corrida`](0223-pacotes-internos-com-escopo.md) | Aceita |
| 0224 | [ESLint 9 por compatibilidade com o Expo](0224-eslint-9-por-compatibilidade-com-o-expo.md) | Aceita |
| 0225 | [Babel compila o TypeScript no Jest, também nos pacotes](0225-babel-no-jest-em-todo-o-monorepo.md) | Aceita |
| 0226 | [Projeto de integração do Jest passa sem testes até o Supabase local](0226-integracao-sem-testes-ate-o-supabase-local.md) | Aceita |
| 0227 | [Supabase CLI como devDependency fixada na raiz](0227-supabase-cli-como-devdependency.md) | Aceita |
| 0228 | [Teste de fumaça da integração passa pela API com o supabase-js](0228-fumaca-da-integracao-pelo-supabase-js.md) | Aceita |
| 0229 | [Variáveis do Supabase nos testes, com fallback no `supabase status`](0229-variaveis-do-supabase-com-fallback-no-status.md) | Aceita |
| 0230 | [Esteira de sete agentes em toda entrega](0230-esteira-de-sete-agentes.md) | Aceita |
| 0231 | [Primeira entrega usável antes do backend, com os dados no aparelho](0231-primeira-entrega-no-aparelho.md) | Aceita |
| 0232 | [Versão web do app só para validação](0232-versao-web-para-validacao.md) | Aceita |
| 0233 | [Quatro níveis de corrida e a corrida mais longa recente no setup](0233-quatro-niveis-e-corrida-mais-longa.md) | Aceita |
| 0234 | [Setup só com dado que uma regra usa, e tempo recente informado à mão](0234-setup-so-com-dado-usado.md) | Aceita (revisada pelo ADR 0248) |
| 0235 | [Regras de geração do plano, com o longão como eixo](0235-regras-de-geracao-do-plano.md) | Aceita |
| 0236 | [Replanejar por regras enquanto o Piu não existe](0236-replanejar-por-regras-sem-ia.md) | Aceita (revisada pelos ADRs 0248 e 0255) |
| 0237 | [Treino sem resposta fica pendente, e a semana vira ao abrir o app](0237-pendente-e-virada-da-semana.md) | Aceita |
| 0238 | [Três abas até o Piu e a caixa de entrada existirem](0238-tres-abas-ate-o-piu-e-a-caixa-de-entrada.md) | Aceita |
| 0239 | [Setup em cinco passos, com o objetivo primeiro](0239-setup-em-cinco-passos-com-o-objetivo-primeiro.md) | Aceita (revisada pelo ADR 0248) |
| 0240 | [Marcar e mudar o treino onde ele aparece](0240-marcar-e-mudar-o-treino-onde-ele-aparece.md) | Aceita (revisada pelos ADRs 0252 e 0262) |
| 0241 | [Plano em uma tela só, com a semana atual primeiro](0241-plano-em-uma-tela-com-a-semana-primeiro.md) | Aceita (revisada pelo ADR 0261) |
| 0242 | [A linha do treino como identidade, com contorno para o previsto e cor cheia para o feito](0242-a-linha-do-treino.md) | Aceita (revisada pelos ADRs 0251, 0252, 0253, 0265 e 0274) |
| 0243 | [Azul-pista como única cor e Barlow no lugar da DM Sans](0243-azul-pista-e-barlow.md) | Aceita (revisada pelo ADR 0251) |
| 0244 | [Telas sem card, com borda a borda e componentes redesenhados](0244-telas-sem-card-e-componentes-novos.md) | Aceita (revisada pelos ADRs 0251, 0264 e 0274) |
| 0245 | [Motor com estado serializável, prévia antes de aplicar e geração por peças](0245-motor-com-estado-serializavel-e-previa.md) | Aceita |
| 0246 | [Recuperação depois do objetivo e volta dos longões pelo teto do nível](0246-recuperacao-e-volta-dos-longoes.md) | Aceita (revisada pelo ADR 0275) |
| 0247 | [Blocos em toda corrida, com cinco esforços e zona cardíaca](0247-blocos-em-toda-corrida-com-zona.md) | Aceita |
| 0248 | [Pace em qualquer objetivo, com tempo recente opcional](0248-pace-em-qualquer-objetivo.md) | Aceita (revisada pelo ADR 0255) |
| 0249 | [Exportar a corrida em `.workout` para o Apple Watch](0249-exportar-corrida-em-workout.md) | Aceita (revisada pelo ADR 0259) |
| 0250 | [Hoje resume os blocos, e o detalhe explica](0250-hoje-resume-os-blocos-e-o-detalhe-explica.md) | Aceita |
| 0251 | [Paleta Pista, com o vermelho só em ação, linha do treino e feito](0251-paleta-pista.md) | Aceita (revisada pelos ADRs 0260 e 0264) |
| 0252 | [Faixa de 7 dias e listas só com texto, sem silhueta](0252-faixa-e-listas-so-com-texto.md) | Aceita (revisada pelos ADRs 0260, 0263, 0265 e 0269) |
| 0253 | [No detalhe, a linha do treino corre em cinco raias, uma por zona](0253-raias-no-detalhe.md) | Aceita |
| 0254 | [Compartilhar o treino com `expo-sharing` e cópia temporária no cache](0254-compartilhar-com-expo-sharing.md) | Aceita |
| 0255 | [Mudar o plano mantém o que o app já sabe](0255-mudar-o-plano-mantem-o-que-o-app-sabe.md) | Aceita |
| 0256 | [Grupos musculares como registro, sem efeito no plano](0256-grupos-musculares-como-registro.md) | Aceita |
| 0257 | [Um comentário por treino, editável e só no aparelho](0257-comentario-livre-por-treino.md) | Aceita |
| 0258 | [Outras semanas na faixa do Hoje, do primeiro plano ao objetivo](0258-outras-semanas-no-hoje.md) | Aceita |
| 0259 | [Ação do `.workout` na web só como demonstração](0259-workout-na-web-como-demonstracao.md) | Aceita |
| 0260 | [Situação de cada treino na faixa, com feito em verde e alerta em amarelo](0260-situacao-por-treino-verde-e-amarelo.md) | Aceita (revisada pelo ADR 0269) |
| 0261 | [Mudar o plano com uma entrada só, e a prévia que diz se continua ou recomeça](0261-mudar-o-plano-em-uma-entrada.md) | Aceita |
| 0262 | [Registro do treino numa folha só, que nunca abre sozinha](0262-registro-numa-folha-que-nao-abre-sozinha.md) | Aceita |
| 0263 | [Faixa que anda por semana com setas, e marca junto do número do dia](0263-faixa-que-anda-e-marca-junto-do-numero.md) | Aceita (revisada pelo ADR 0269) |
| 0264 | [Verde só no sinal de feito, e amarelo sempre como fundo de alerta](0264-verde-no-sinal-e-amarelo-como-fundo.md) | Aceita (revisada pelo ADR 0274) |
| 0265 | [No dia sem corrida, a linha do treino desenha a atividade, e a faixa usa o ícone](0265-a-linha-desenha-a-outra-atividade.md) | Aceita (revisada pelos ADRs 0269 e 0274) |
| 0266 | [A semana guarda o dia em que ganhou treinos](0266-a-semana-guarda-quando-ganhou-treinos.md) | Aceita |
| 0267 | [CI com cinco checks agora, e o E2E com o card dele](0267-ci-com-cinco-checks-e-e2e-depois.md) | Aceita |
| 0268 | [Board do projeto no Trello](0268-board-no-trello.md) | Aceita |
| 0269 | [Na faixa, o que passou mostra só o sinal, e o que vem mostra a distância](0269-o-que-passou-mostra-so-o-sinal.md) | Aceita |
| 0270 | [Só o merge pede a aprovação do usuário](0270-so-o-merge-pede-aprovacao.md) | Aceita |
| 0271 | [Leitura enxuta no começo da sessão](0271-leitura-enxuta-no-comeco-da-sessao.md) | Aceita |
| 0272 | [Painel do projeto lê o Trello direto](0272-painel-le-o-trello.md) | Aceita |
| 0273 | [O primeiro E2E monta um plano e passa pelas três abas](0273-e2e-monta-o-plano-e-passa-pelas-abas.md) | Aceita |
| 0274 | [A situação do treino fica no alto, à direita, e a linha cheia fecha o topo](0274-situacao-no-alto-do-treino.md) | Aceita (revisada pelo ADR 0278) |
| 0275 | [Depois de um objetivo longo, as corridas leves voltam em duas semanas](0275-leves-voltam-em-duas-semanas.md) | Aceita |
| 0276 | [Antes de confirmar, o app fala no presente, e a mudança desfeita diz só que foi desfeita](0276-antes-de-confirmar-no-presente.md) | Aceita |
| 0277 | [No Hoje, quem responde com a tela rolada vê a resposta](0277-quem-marca-ve-a-resposta.md) | Aceita |
| 0278 | ["Não feito" pode abrir uma linha própria na corrida, e a folga ao lado da medida cai para 8](0278-linha-propria-e-folga-ao-lado-da-medida.md) | Aceita |

## Como criar um novo ADR

1. Copie o formato de um ADR existente com o próximo número (`NNNN-slug.md`).
2. Preencha contexto, decisão e consequências.
3. Adicione uma linha nesta tabela.
