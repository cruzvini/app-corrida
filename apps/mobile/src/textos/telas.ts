// Os textos fixos das telas: títulos, apoios, botões e diálogos (2-ux.md). As telas não escrevem
// texto próprio: o que não depende do plano está aqui, e o que depende, nos outros módulos.

export const NOME_DO_APP = 'Live Run';

export const BOTOES = {
  voltar: 'Voltar',
  fechar: 'Fechar',
  cancelar: 'Cancelar',
  continuar: 'Continuar',
  salvar: 'Salvar',
  desfazer: 'Desfazer',
  mudarOPlano: 'Mudar o plano',
  planoNovo: 'Montar um plano novo',
  tentarDeNovo: 'Tentar de novo',
  apagarTudo: 'Apagar tudo',
} as const;

/** No Plano e no Perfil: plano concluído não se muda (RN-80). */
export const botaoDoPlano = (concluido: boolean): string =>
  concluido ? BOTOES.planoNovo : BOTOES.mudarOPlano;

// --- Navegação -----------------------------------------------------------------------------------

/** De onde a pessoa veio: é o nome do voltar nas telas que cobrem as abas. */
export const NOME_DA_ORIGEM = { hoje: 'Hoje', plano: 'Plano', perfil: 'Perfil' } as const;
export type Origem = keyof typeof NOME_DA_ORIGEM;

/** A origem vem do endereço, que qualquer link pode montar: só vale uma das que existem (P-92). */
export function lerOrigem(origem: unknown): Origem | undefined {
  return typeof origem === 'string' && Object.hasOwn(NOME_DA_ORIGEM, origem)
    ? (origem as Origem)
    : undefined;
}

export function nomeDaOrigem(origem: Origem | undefined): string {
  return origem ? NOME_DA_ORIGEM[origem] : BOTOES.voltar;
}

// --- Setup ---------------------------------------------------------------------------------------

/** "2 de 5". */
export const contagemDePassos = (passo: number, total: number) => `${passo} de ${total}`;

export const PASSO_OBJETIVO = {
  titulo: 'Qual é o seu objetivo?',
  apoio:
    'Poucas perguntas e você já vê o seu primeiro treino. O app não envia os seus dados: eles ficam neste celular e podem entrar na cópia de segurança dele.',
  distancia: 'Distância',
  outra: 'Outra',
} as const;

export const PASSO_CORRIDA = {
  titulo: 'Como você corre hoje?',
  apoio: 'Na dúvida entre dois, fique com o mais leve.',
  maisLonga: 'Sua corrida mais longa nas últimas 4 semanas',
  ajudaDaMaisLonga: 'Sem parar para caminhar. É a base do plano. Se não correu, coloque 0.',
  /** A mesma, em "Corri e não marquei": com o teclado aberto, o apoio sai da tela (P-120). */
  ajudaSemMarcar:
    'Sem parar para caminhar. Essas semanas não têm treinos para marcar, e o plano se refaz com esta distância.',
  /** "Corri e não marquei", quando as semanas paradas não têm treinos para marcar (P-84). */
  semMarcar:
    'O app ficou fechado, e essas semanas não têm treinos para marcar. Diga qual foi a sua corrida mais longa, e o plano se refaz com ela.',
  semMarcarDoZero:
    'O app ficou fechado, e essas semanas não têm treinos para marcar. Se você já corre mais de 5 minutos sem parar, escolha Iniciante e diga qual foi a sua corrida mais longa.',
  idade: 'Sua idade',
  ajudaDaIdade: 'Antes dos 18 e a partir dos 60, o plano descansa mais vezes.',
} as const;

export const UNIDADES = {
  km: { unidade: 'km', unidadeFalada: 'quilômetros' },
  anos: { unidade: 'anos', unidadeFalada: 'anos' },
} as const;

export const PASSO_SEMANA = {
  titulo: 'Quantas corridas por semana?',
  corridas: 'Corridas por semana',
  apoio: 'O plano escolhe os dias. Depois, dá para mudar qualquer treino de dia.',
  outras: 'Outras atividades, se você faz',
  apoioDasOutras: 'Elas entram na semana para as pernas não chegarem cansadas nos treinos puxados.',
  musculacao: 'Musculação',
  ajudaDaMusculacao: 'Treino que inclui pernas conta em inferiores.',
} as const;

/** Leitor de tela, nos botões que põem a atividade na lista. */
export const adicionarFalado = (atividade: string) => `Adicionar ${atividade}`;

export const PASSO_DATAS = {
  titulo: 'Quando você quer começar?',
  inicio: 'Início do plano',
  outraData: 'Outra data',
  ateQuando: 'Até quando?',
  dataDoObjetivo: 'Data do objetivo',
  escolherData: 'Escolher data',
  escolherOutra: 'Escolher outra data',
  ajuda: 'O dia da prova ou do teste.',
} as const;

export const PASSO_TEMPO = {
  titulo: 'Qual é o seu tempo hoje?',
  apoio:
    'Com um tempo dos últimos 3 meses, cada treino vem com o pace. Sem ele, o treino diz o esforço em palavras e a zona.',
  /** Em "Completar" e "Sem objetivo", onde o pace é só referência de treino (RN-66). */
  apoioSemMeta:
    'Com um tempo dos últimos 3 meses, as corridas vêm também com o pace, como referência para treinar.',
  distancia: 'Distância',
  tempo: 'Tempo',
  ajuda:
    'Dos últimos 3 meses, de prova ou de treino em que você correu o mais rápido que conseguia.',
  voltarASugestao: 'Voltar à sugestão',
  semTempo: 'Não tenho um tempo recente',
  tirar: 'Tirar o tempo',
  /** Plano ainda na corrida e caminhada, que não tem pace. */
  notaDaCaminhada: 'O pace aparece quando os treinos passarem a ser só de corrida.',
  /** Tempo aceito, mas tão lento que nem o leve tem pace: no campo e na prévia, igual (P-241). */
  leveSemPace:
    'Com esse tempo, o pace do seu leve passa de 15:00/km, e o app mostra pace só até aí. Nos trechos leves, valem o esforço e a zona.',
} as const;

/** A oferta dentro do nível, em "Completar" e "Sem objetivo" (RN-67). */
export const OFERTA_DO_TEMPO = {
  abrir: 'Tenho um tempo recente',
  apoio: 'Opcional. Com ele, as corridas vêm também com o pace.',
  titulo: 'Seu tempo recente',
  seguirSem: 'Seguir sem o tempo',
} as const;

export const RESUMO = {
  titulo: 'Confira o seu plano',
  atencao: 'Pontos de atenção',
  verOpcoes: 'Ver opções',
  aviso: 'Este plano não substitui orientação médica ou profissional.',
  montar: 'Montar meu plano',
  montando: 'Montando seu plano',
} as const;

/** Leitor de tela: "Ver opções, prazo curto para 21,1 km". */
export const verOpcoesFalado = (risco: string) =>
  `${RESUMO.verOpcoes}, ${risco.charAt(0).toLocaleLowerCase('pt-BR')}${risco.slice(1)}`;

// --- Hoje e detalhe ------------------------------------------------------------------------------

export const HOJE = {
  marcar: 'Marcar como feito',
  mudar: 'Mudar treino',
  voltarParaOPlano: 'Voltar para o plano',
  desmarcar: 'Desmarcar',
  marcarNaLinha: 'Marcar',
  fiz: 'Fiz',
  naoFiz: 'Não fiz',
  planoNovo: BOTOES.planoNovo,
  verOQueTerminou: 'Ver o plano que terminou',
} as const;

/** Depois dos três primeiros pendentes: "Ver mais 2". */
export const verMais = (quantos: number) => `Ver mais ${quantos}`;

export const DETALHE = {
  blocos: 'Blocos',
  comoFazer: 'Como fazer',
  verMudanca: 'Ver mudança',
  adicionarPace: 'Adicionar pace aos treinos',
} as const;

/** Lidos em voz alta quando a tela muda no lugar. */
export const ANUNCIOS = {
  feito: 'Feito',
  desmarcado: 'Desmarcado',
  naoFeito: 'Não feito',
} as const;

// --- Folhas --------------------------------------------------------------------------------------

export const FAZER_EM_OUTRO_DIA = 'Fazer em outro dia';

// --- Plano ---------------------------------------------------------------------------------------

export const PLANO = {
  estaSemana: 'Esta semana',
  semanaQueVem: 'Semana que vem',
  planoInteiro: 'Plano inteiro',
  mudancas: 'Mudanças no plano',
} as const;

// --- Perfil e falha ------------------------------------------------------------------------------

export const PERFIL = {
  titulo: 'Perfil',
  dados: 'Seus dados',
  nesteCelular: 'Neste celular',
  /** RN-52: só o que é verdade no Expo Go e no app instalado, sem promessa absoluta. */
  ondeFicam:
    'O app não envia os seus dados. Eles ficam neste celular e podem entrar na cópia de segurança dele. Se você desinstalar o app ou trocar de celular, pode perder o plano.',
  /** No iPhone, onde dá para compartilhar um treino com o Apple Watch (P-203). */
  ondeFicamNoIPhone:
    'O app não envia os seus dados. Eles ficam neste celular e podem entrar na cópia de segurança dele. Um treino só sai do app quando você compartilha. Se você desinstalar o app ou trocar de celular, pode perder o plano.',
  aviso: 'O Live Run não substitui orientação médica ou profissional.',
  tempoRecente: 'Tempo recente',
  semTempo: 'Não informado',
  informar: 'Informar',
  editar: 'Editar',
} as const;

export const FALHA_AO_ABRIR = {
  titulo: 'Não consegui abrir o seu plano',
  texto: 'Tente de novo. Se continuar, dá para apagar tudo e recomeçar.',
} as const;

// --- Diálogos ------------------------------------------------------------------------------------

/** Os diálogos das telas; os da folha "Como foi?" são dela. */
export const DIALOGOS = {
  desfazer: {
    titulo: 'Desfazer esta mudança?',
    texto: 'O plano volta a como estava antes. Depois, não dá para refazer.',
    cancelar: 'Cancelar',
    confirmar: 'Desfazer',
  },
  /** O mesmo, com algum comentário guardado: ele não volta atrás (RN-85). */
  desfazerComComentarios: {
    titulo: 'Desfazer esta mudança?',
    texto:
      'O plano volta a como estava antes, e os seus comentários ficam. Depois, não dá para refazer.',
    cancelar: 'Cancelar',
    confirmar: 'Desfazer',
  },
  apagar: {
    titulo: 'Apagar tudo?',
    texto:
      'O plano, as marcações, os comentários e as suas respostas somem do app, e não dá para desfazer. Uma cópia de segurança já feita pelo celular não é apagada.',
    cancelar: 'Cancelar',
    confirmar: 'Apagar tudo',
  },
  /** O mesmo, no iPhone (P-203). */
  apagarNoIPhone: {
    titulo: 'Apagar tudo?',
    texto:
      'O plano, as marcações, os comentários e as suas respostas somem do app, e não dá para desfazer. Uma cópia de segurança já feita pelo celular e os treinos que você compartilhou não são apagados.',
    cancelar: 'Cancelar',
    confirmar: 'Apagar tudo',
  },
  descartar: {
    titulo: 'Descartar o que você mudou?',
    texto: 'O plano continua como está.',
    cancelar: 'Continuar mudando',
    confirmar: 'Descartar',
  },
} as const;
