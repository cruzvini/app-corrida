// Tipos públicos do motor. Tudo aqui é serializável em JSON: sem Date, classe nem undefined dentro
// do estado. As telas leem estes tipos e os traduzem em texto; o motor nunca devolve texto pronto.

/** AAAA-MM-DD, sem hora nem fuso. */
export type DataISO = string;

/** Data e hora em ISO 8601, só para mostrar quando algo aconteceu. */
export type Instante = string;

/** O relógio nunca é lido pelo motor: quem chama diz que dia é. */
export interface Contexto {
  readonly hoje: DataISO;
  readonly agora: Instante;
}

/** Resultado de uma operação que pode não valer agora. O motor não lança exceção para isso. */
export type Resultado<T, E> =
  { readonly ok: true; readonly valor: T } | { readonly ok: false; readonly erro: E };

// ---------------------------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------------------------

export type Nivel = 'naoPraticante' | 'iniciante' | 'intermediario' | 'avancado';

export type TipoDeObjetivo = 'completar' | 'melhorarTempo' | 'semObjetivo';

/** Outras atividades (RN-06), na ordem da lista. */
export type TipoDeAtividade =
  | 'superiores'
  | 'inferiores'
  | 'natacao'
  | 'ciclismo'
  | 'funcional'
  | 'esporteComBola'
  | 'iogaOuPilates';

export type AtividadesPorSemana = Readonly<Partial<Record<TipoDeAtividade, number>>>;

export interface TempoRecente {
  readonly distanciaKm: number;
  readonly segundos: number;
}

export interface ObjetivoFeito {
  readonly data: DataISO;
  readonly distanciaKm: number;
}

/** O que o plano atual já sabe da pessoa. Só existe em "Mudar o plano" (RN-46). */
export interface Historico {
  /**
   * Maior corrida contínua marcada como feita nos últimos 28 dias, sem contar o objetivo. Levanta o
   * teto da RN-15 até o pico do plano novo, a não ser que haja `maiorNaVoltaKm`.
   */
  readonly maiorCorridaKm: number;
  /**
   * A mesma medida, com a leve que o teto da volta segurou valendo pela distância que teria sem ele
   * (RN-122). É a que as regras usam; os textos citam `maiorCorridaKm`. Ausente quando são iguais.
   */
  readonly maiorSemTetoKm?: number;
  /**
   * O número preenchido em "Mudar o plano", se veio dessa leve e passa da maior marcada. Só vale
   * enquanto `corridaMaisLongaKm` for ele: ver `parteDeLeveSemTeto`.
   */
  readonly partidaSemTetoKm?: number;
  /**
   * Com `objetivo`: a mesma medida, nos 28 dias antes da segunda-feira em que os longões voltam. É
   * ela que levanta o teto (RN-15). Ausente em quem gravou o plano antes da regra.
   */
  readonly maiorNaVoltaKm?: number;
  /** De 14 a 27 dias sem correr (RN-40). Ausente fora disso. */
  readonly pausa?: {
    readonly dias: number;
    /** De onde o plano parte: 70% da maior marcada. Nulo em corrida e caminhada. */
    readonly km: number | null;
    /** Corrida e caminhada: `etapa` já é uma antes da que a pessoa estava. */
    readonly voltouEtapa: boolean;
  };
  /** Objetivo feito ou sem resposta há até 7, 14 ou 21 dias: abre a recuperação (RN-41). */
  readonly objetivo?: ObjetivoFeito;
  /**
   * O objetivo acima de 10 km de que as leves ainda voltam: vale por mais duas semanas depois da
   * recuperação (RN-114). Ausente quando é o próprio `objetivo`.
   */
  readonly objetivoLongo?: ObjetivoFeito;
  /** Etapa de corrida e caminhada em que a pessoa está. 10 = já passou da última. */
  readonly etapa: number | null;
}

/**
 * Respostas em construção: cada campo pode faltar. Mude sempre com `mudarRespostas`, que descarta
 * a sugestão que deixou de valer.
 */
export interface RespostasParciais {
  readonly objetivo?: TipoDeObjetivo;
  readonly distanciaKm?: number;
  readonly nivel?: Nivel;
  readonly corridaMaisLongaKm?: number;
  readonly idade?: number;
  readonly corridasPorSemana?: number;
  readonly atividades?: AtividadesPorSemana;
  readonly inicio?: DataISO;
  /** Ausente em "Completar": vale a data sugerida (RN-09). */
  readonly dataDoObjetivo?: DataISO;
  /** A data presente veio de uma sugestão e é refeita quando uma resposta que a explica muda. */
  readonly dataSugerida?: boolean;
  readonly tempoRecente?: TempoRecente;
  /** Ausente com tempo recente: vale a meta sugerida (RN-10). */
  readonly metaSegundos?: number;
  readonly metaSugerida?: boolean;
  readonly historico?: Historico;
}

/** Respostas completas e coerentes, só com o que o objetivo escolhido usa. */
export interface Respostas {
  readonly objetivo: TipoDeObjetivo;
  readonly distanciaKm: number | null;
  readonly nivel: Nivel;
  /** Nulo em quem não corre. */
  readonly corridaMaisLongaKm: number | null;
  readonly idade: number;
  readonly corridasPorSemana: number;
  readonly atividades: AtividadesPorSemana;
  readonly inicio: DataISO;
  readonly dataDoObjetivo: DataISO | null;
  readonly dataSugerida: boolean;
  readonly tempoRecente: TempoRecente | null;
  readonly metaSegundos: number | null;
  readonly metaSugerida: boolean;
  readonly historico: Historico | null;
  /**
   * De quando é o tempo recente, se ele mudou com o plano em andamento: o ganho que o prazo permite
   * conta daí, e não do início (RN-68). Ausente quando veio do setup.
   */
  readonly tempoInformadoEm?: DataISO;
}

export type CampoDoSetup =
  | 'objetivo'
  | 'distanciaKm'
  | 'nivel'
  | 'corridaMaisLongaKm'
  | 'idade'
  | 'corridasPorSemana'
  | 'atividades'
  | 'inicio'
  | 'dataDoObjetivo'
  | 'tempoRecente'
  | 'metaSegundos';

export type CodigoDeErro =
  /** Falta responder. */
  | 'obrigatorio'
  /** Fora do mínimo e do máximo da regra. */
  | 'foraDaFaixa'
  /** Não é uma opção, um número ou uma data que exista. */
  | 'invalido'
  /** Data do objetivo no dia do início ou antes. */
  | 'antesDoInicio'
  /** Data além do limite: 52 semanas para o objetivo, 60 dias para o início. */
  | 'longeDemais'
  /** Mais de 14 atividades por semana; `excesso` diz quantas tirar. */
  | 'somaAcimaDoLimite'
  /** O tempo daria um pace fora de 2:30 a 15:00/km; `paceSegKm` diz qual. */
  | 'paceImpossivel';

export interface ErroDeResposta {
  readonly campo: CampoDoSetup;
  readonly codigo: CodigoDeErro;
  readonly excesso?: number;
  readonly paceSegKm?: number;
}

export interface PrazoSugerido {
  readonly data: DataISO;
  /** Com as de recuperação. */
  readonly semanasCheias: number;
  /** Quantas das semanas cheias são de recuperação (RN-41). */
  readonly semanasDeRecuperacao: number;
  /** O plano parte da corrida e caminhada, e não de uma distância. */
  readonly daCaminhada: boolean;
  /** De onde o plano parte, em km. Nulo na corrida e caminhada. */
  readonly aPartirDeKm: number | null;
}

/** As semanas só de leves no começo do plano, depois de um objetivo (RN-41). */
export interface RecuperacaoInicial {
  /** Contando a de entrada e a do objetivo novo, se ela estiver nesse prazo. */
  readonly semanas: number;
  /** Do objetivo de que a pessoa se recupera. */
  readonly distanciaKm: number;
  /** Corrida e caminhada: as semanas ficam na etapa em que a pessoa está. */
  readonly daCaminhada: boolean;
  /** Vai até o objetivo novo: nenhuma semana dele fica fora da recuperação. */
  readonly ateOObjetivo: boolean;
}

export interface MetaSugerida {
  /** Tempo que a pessoa faria hoje na distância do objetivo. */
  readonly previstoSegundos: number;
  /** Nula quando a meta daria um pace fora do que o app aceita. */
  readonly metaSegundos: number | null;
  /** O objetivo tem mais de 3 vezes a distância do tempo recente. */
  readonly menosPrecisa: boolean;
}

// ---------------------------------------------------------------------------------------------
// Riscos (RN-32 e RN-33)
// ---------------------------------------------------------------------------------------------

export type CodigoDeRisco = 'RK-1' | 'RK-2' | 'RK-3' | 'RK-4' | 'RK-5' | 'RK-6' | 'RK-7';

/** O que o aviso diz. `motivo` separa os textos que dividem o mesmo código. */
export type Risco =
  | {
      readonly codigo: 'RK-1';
      readonly motivo: 'prazoCurto';
      readonly distanciaKm: number;
      /** Conta a semana de entrada. */
      readonly semanas: number;
      readonly data: DataISO;
    }
  | { readonly codigo: 'RK-2'; readonly motivo: 'acimaDoNivel'; readonly distanciaKm: number }
  | { readonly codigo: 'RK-2'; readonly motivo: 'acimaDaMaratona'; readonly distanciaKm: number }
  | {
      readonly codigo: 'RK-3';
      readonly motivo: 'poucasCorridas';
      readonly distanciaKm: number;
      readonly corridas: number;
    }
  | { readonly codigo: 'RK-4'; readonly motivo: 'muitasCorridas'; readonly corridas: number }
  | { readonly codigo: 'RK-4'; readonly motivo: 'semDiaLivre' }
  | {
      readonly codigo: 'RK-5';
      readonly motivo: 'metaAgressiva';
      readonly previstoSegundos: number;
      readonly metaSegundos: number;
      /** Conta a semana de entrada. */
      readonly semanas: number;
    }
  | {
      readonly codigo: 'RK-6';
      readonly motivo: 'pernaNaVesperaDoLongao';
      readonly atividade: TipoDeAtividade;
    }
  | {
      readonly codigo: 'RK-7';
      readonly motivo: 'puxadosSeguidos';
      readonly dias: readonly [DataISO, DataISO];
    }
  | {
      readonly codigo: 'RK-7';
      readonly motivo: 'pernaNaVespera';
      readonly data: DataISO;
      readonly atividade: TipoDeAtividade;
      readonly puxado: TipoDeTreino;
    }
  | {
      readonly codigo: 'RK-7';
      readonly motivo: 'longaoAcimaDoPasso';
      readonly data: DataISO;
      /** Quanto passa da maior corrida das últimas 4 semanas. */
      readonly diferencaKm: number;
    };

/** Respostas novas, prontas para trocar pelas atuais. Os outros campos servem ao texto do botão. */
export type Alternativa =
  | {
      readonly tipo: 'data';
      readonly data: DataISO;
      readonly distanciaKm: number;
      readonly respostas: RespostasParciais;
    }
  | {
      readonly tipo: 'distancia';
      readonly distanciaKm: number;
      readonly data: DataISO | null;
      readonly respostas: RespostasParciais;
    }
  | {
      readonly tipo: 'corridas';
      readonly corridas: number;
      readonly respostas: RespostasParciais;
    }
  | {
      readonly tipo: 'atividade';
      readonly atividade: TipoDeAtividade;
      readonly respostas: RespostasParciais;
    }
  | {
      readonly tipo: 'meta';
      readonly metaSegundos: number;
      readonly respostas: RespostasParciais;
    };

export interface AvisoDeRisco {
  readonly risco: Risco;
  readonly alternativas: readonly Alternativa[];
}

// ---------------------------------------------------------------------------------------------
// Plano
// ---------------------------------------------------------------------------------------------

export type TipoDeCorrida =
  | 'leve'
  | 'longao'
  | 'progressivo'
  | 'limiar'
  | 'intervalado'
  | 'ritmoDoObjetivo'
  | 'corridaECaminhada'
  | 'objetivo';

export type TipoDeTreino = TipoDeCorrida | TipoDeAtividade;

/**
 * O esforço em palavras, um para cada zona (RN-63). É a palavra que manda: zona e pace ajudam.
 *
 * - `bemLeve`: dá para cantar. Aquecimento, trote, desaquecimento e caminhada.
 * - `leve`: dá para conversar.
 * - `moderado`: frases curtas.
 * - `forte`: só palavras soltas.
 * - `muitoForte`: sem conversa.
 */
export type Intensidade = 'bemLeve' | 'leve' | 'moderado' | 'forte' | 'muitoForte';

export type NumeroDaZona = 1 | 2 | 3 | 4 | 5;

/** Zona cardíaca, a do relógio da pessoa. "1 a 2" tem os dois diferentes; nas outras são iguais. */
export interface Zona {
  readonly de: NumeroDaZona;
  readonly ate: NumeroDaZona;
}

/** Segundos por km. `rapido` é o menor. No ritmo da meta, os dois são iguais. */
export interface FaixaDePace {
  readonly rapido: number;
  readonly lento: number;
}

export type PapelDoBloco =
  | 'corrida'
  | 'aquecimento'
  | 'repeticoes'
  | 'desaquecimento'
  /** Os 5 min de caminhada antes e depois, na corrida e caminhada. */
  | 'caminhada';

export interface Recuperacao {
  readonly tipo: 'trote' | 'caminhada';
  /** Trote: uma a menos que as repetições. Caminhada: uma depois de cada repetição. */
  readonly vezes: number;
  readonly distanciaKm: number | null;
  readonly duracaoMin: number | null;
  /** `bemLeve`. Em treino de antes da entrega 002, `leve`. */
  readonly intensidade: Intensidade;
  /** Caminhada: 1. Nula no trote, porque o coração não baixa a tempo (RN-63). */
  readonly zona: Zona | null;
  readonly pace: FaixaDePace | null;
}

/** Distância ou duração, nunca as duas; as medidas são de uma repetição. */
export interface Bloco {
  readonly papel: PapelDoBloco;
  /** 1 quando não repete. */
  readonly vezes: number;
  readonly distanciaKm: number | null;
  readonly duracaoMin: number | null;
  readonly intensidade: Intensidade;
  /** Nula só em treino de antes da entrega 002, já feito ou passado (RN-69). */
  readonly zona: Zona | null;
  /** Nulo sem tempo recente: a tela mostra a intensidade em palavras (RN-27). */
  readonly pace: FaixaDePace | null;
  readonly recuperacao: Recuperacao | null;
}

/** Pendente não é guardado: é um previsto cujo dia passou. Ver `situacaoDoTreino`. */
export type SituacaoGuardada = 'previsto' | 'feito' | 'naoFeito';
export type Situacao = SituacaoGuardada | 'pendente';

/** O bastante para dizer "limiar 8 km" ou "corrida e caminhada 34 min". */
export interface ResumoDoTreino {
  readonly id: string;
  readonly tipo: TipoDeTreino;
  readonly distanciaKm: number | null;
  readonly duracaoMin: number | null;
}

export interface Treino extends ResumoDoTreino {
  readonly data: DataISO;
  /** Prevista. Estimada na corrida e caminhada, nula em outra atividade. */
  readonly distanciaKm: number | null;
  /**
   * A distância que a leve teria sem o teto da volta: é por ela que o limite do longão a conta
   * (RN-122). Ausente quando o teto não a segurou.
   */
  readonly distanciaSemTetoKm?: number;
  /** Estimada, menos na corrida e caminhada. Nula em outra atividade. */
  readonly duracaoMin: number | null;
  /** Etapa da RN-22, só na corrida e caminhada. */
  readonly etapa: number | null;
  /** Vazio em outra atividade. */
  readonly blocos: readonly Bloco[];
  readonly situacao: SituacaoGuardada;
  /** Como era antes de mudar: outro dia ("Veio de") ou outra medida ("Era"). */
  readonly antes: (ResumoDoTreino & { readonly data: DataISO }) | null;
  /** Não feito que foi para outro dia: não conta no previsto da semana. */
  readonly passouPara: DataISO | null;
}

export type Fase = 'base' | 'construcao' | 'especifica' | 'polimento';

export type TipoDeSemana =
  | 'entrada'
  /** Só leves, depois de um objetivo. Vale também para a primeira, mesmo parcial (RN-41). */
  | 'recuperacao'
  | 'carga'
  | 'descarga'
  | 'polimento'
  | 'objetivo';

export interface Semana {
  /** A de entrada é a 1. */
  readonly numero: number;
  /** Segunda-feira, ou o dia de início. */
  readonly inicio: DataISO;
  /** Domingo, ou o dia do objetivo. */
  readonly fim: DataISO;
  readonly tipo: TipoDeSemana;
  /** Nula sem objetivo definido. */
  readonly fase: Fase | null;
  /** Etapa da corrida e caminhada (RN-22). Nula na corrida contínua. */
  readonly etapa: number | null;
  /** Nulo quando a semana não tem longão. */
  readonly longaoKm: number | null;
  /** Distância de cada corrida que não é o longão nem o objetivo. */
  readonly leveKm: number;
  /**
   * A leve que a semana teria sem o teto da volta: é dela que a carga continua (RN-113). Ausente
   * quando o teto não a reduziu.
   */
  readonly leveSemTetoKm?: number;
  /** Quantas corridas, contando o objetivo. */
  readonly corridas: number;
  /** Previsto pela estrutura, contando o objetivo. */
  readonly volumeKm: number;
  /** Nulo até a semana ganhar detalhe (RN-30). */
  readonly treinos: readonly Treino[] | null;
  /**
   * O dia em que a semana ganhou os treinos, só se ela já tinha começado: o app passou fechado os dias
   * antes dele (RN-89). Ausente nas outras e no que foi salvo antes de o app guardar isso.
   */
  readonly detalhadaEm?: DataISO;
  /**
   * Os dias não são mais os da regra: a pessoa mexeu, ou o app só abriu no meio da semana. Os
   * itens 1 e 4 da RN-31 deixam de valer, e o RK-7 avisa.
   */
  readonly replanejada: boolean;
  readonly maisLeve: boolean;
  /** Só leves de 3 km ou a etapa 5, depois de 28 dias sem correr (RN-40). */
  readonly retomada: boolean;
  /** Limite da RN-39 que a pessoa desfez. Mantém o aviso RK-7 no longão. */
  readonly limiteRecusadoKm: number | null;
}

export interface Plano {
  readonly id: string;
  readonly criadoEm: Instante;
  readonly respostas: Respostas;
  readonly semanas: readonly Semana[];
  /** Riscos com que a pessoa seguiu (RN-33). Some o que deixou de existir. */
  readonly riscos: readonly Risco[];
}

// ---------------------------------------------------------------------------------------------
// Mudanças (RN-42 a RN-49)
// ---------------------------------------------------------------------------------------------

export interface TreinoNoDia extends ResumoDoTreino {
  readonly situacao: SituacaoGuardada;
}

/** Um dia afetado. Lista vazia é dia livre. */
export interface DiaMudado {
  readonly data: DataISO;
  readonly antes: readonly TreinoNoDia[];
  readonly depois: readonly TreinoNoDia[];
}

/** O que o plano fez sozinho para caber a mudança (RN-42.3). */
export type Ajuste =
  | {
      readonly tipo: 'pernaMudouDeDia';
      readonly treino: ResumoDoTreino;
      readonly de: DataISO;
      readonly para: DataISO;
      /** O treino puxado que ela deixaria cansado. */
      readonly antesDe: ResumoDoTreino;
    }
  | {
      readonly tipo: 'qualidadeVirouLeve';
      readonly treino: ResumoDoTreino;
      readonly data: DataISO;
      readonly motivo: 'puxadosSeguidos' | 'pernaNaVespera';
    };

/** Por que a semana mudou sozinha (RN-39 e RN-40). */
export type MotivoDoAjuste =
  | { readonly tipo: 'paradaLonga'; readonly dias: number }
  | {
      readonly tipo: 'voltaAosPoucos';
      readonly dias: number;
      /** Longão novo, só de 14 dias em diante. */
      readonly longaoKm: number | null;
      /** Etapa anterior, na corrida e caminhada. Nula na corrida contínua. */
      readonly etapa: number | null;
    }
  /** Um para cada longão que baixou na semana. */
  | {
      readonly tipo: 'longaoMenor';
      readonly data: DataISO;
      readonly deKm: number;
      readonly paraKm: number;
      /** A que a pessoa correu de verdade. */
      readonly maiorCorridaKm: number;
      /** O limite veio de uma leve contada sem o teto: `maiorCorridaKm` não o explica (RN-122). */
      readonly pelaLeveSemTeto?: boolean;
    }
  | { readonly tipo: 'etapaRepetida'; readonly feitas: number; readonly total: number }
  /** Vem junto de outro motivo: o RK-1 surgiu. */
  | { readonly tipo: 'prazoCurto'; readonly data: DataISO };

/** O bastante para escrever a frase da mudança. */
export type Descricao =
  | {
      readonly tipo: 'mover';
      readonly treino: ResumoDoTreino;
      readonly de: DataISO;
      readonly para: DataISO;
    }
  | {
      readonly tipo: 'trocar';
      readonly treino: ResumoDoTreino;
      readonly com: ResumoDoTreino;
      readonly de: DataISO;
      readonly para: DataISO;
    }
  | { readonly tipo: 'tirar'; readonly treino: ResumoDoTreino; readonly data: DataISO }
  | {
      readonly tipo: 'encaixar';
      readonly treino: ResumoDoTreino;
      readonly de: DataISO;
      readonly para: DataISO;
      readonly noLugarDe: ResumoDoTreino;
    }
  | { readonly tipo: 'semanaMaisLeve'; readonly semana: number }
  | { readonly tipo: 'mudarData'; readonly de: DataISO; readonly para: DataISO }
  /** Tempo recente ou meta, com ou sem data junto (RN-68). Só entra o que a pessoa mudou. */
  | {
      readonly tipo: 'mudarRitmo';
      /** `para` nulo: tirou o tempo. */
      readonly tempo: {
        readonly de: TempoRecente | null;
        readonly para: TempoRecente | null;
      } | null;
      /** A que a pessoa trocou, digitando ou voltando à sugestão. A que mudou com o tempo está em `plano`. */
      readonly meta: { readonly de: number | null; readonly para: number } | null;
      readonly data: { readonly de: DataISO; readonly para: DataISO } | null;
    }
  | {
      readonly tipo: 'planoNovo';
      readonly objetivo: TipoDeObjetivo;
      readonly distanciaKm: number | null;
      readonly data: DataISO | null;
      readonly metaSegundos: number | null;
    }
  | { readonly tipo: 'ajusteDaSemana'; readonly motivos: readonly MotivoDoAjuste[] };

export interface MedidaDoPlano {
  readonly objetivo: TipoDeObjetivo;
  readonly distanciaKm: number | null;
  readonly data: DataISO | null;
  readonly metaSegundos: number | null;
  /** Nulo também em mudança guardada antes da entrega 002. */
  readonly tempoRecente: TempoRecente | null;
  /** O pace do leve, para o antes e o depois do tempo recente. Nulo sem ele. */
  readonly paceDoLeve: FaixaDePace | null;
  /**
   * Nulo sem objetivo definido. Em plano novo, conta dos dois lados a partir do começo dele, e o
   * maior longão do plano antigo é o do que faltava.
   */
  readonly semanas: number | null;
  /** Nulo quando o plano é só de corrida e caminhada. */
  readonly maiorLongaoKm: number | null;
}

export interface Mudanca {
  readonly id: string;
  readonly quando: Instante;
  readonly data: DataISO;
  /** Feita pelo plano na virada, e não pela pessoa. */
  readonly automatica: boolean;
  readonly descricao: Descricao;
  readonly ajustes: readonly Ajuste[];
  readonly dias: readonly DiaMudado[];
  /** Só quando muda o plano inteiro: data, tempo recente, meta ou plano novo. */
  readonly plano: { readonly antes: MedidaDoPlano; readonly depois: MedidaDoPlano } | null;
  /** Primeiro dia que esta mudança afeta. Depois dele, não dá mais para desfazer. */
  readonly primeiroDia: DataISO;
  /** Treinos que ela mexeu. Marcar um deles também impede de desfazer. */
  readonly treinos: readonly string[];
  /** O treino que ela deixou como não feito. Marcá-lo como feito a desfaz (RN-47). */
  readonly naoFeito: string | null;
  readonly desfeitaEm: Instante | null;
}

/** O que falta para desfazer a mudança mais recente. */
export interface PontoDeRetorno {
  readonly mudancaId: string;
  /** Quantas semanas do começo do plano a mudança não tocou, e por isso não estão em `plano`. */
  readonly semanasIntactas: number;
  /** O plano antes da mudança, sem as semanas intactas. */
  readonly plano: Plano;
  readonly emCurso: SemanaEmCurso | null;
}

/** Por que uma opção não vale agora. */
export type MotivoDeRecusa =
  | 'semPlano'
  | 'planoConcluido'
  | 'treinoNaoExiste'
  /** Treino futuro não se marca (RN-36). */
  | 'treinoFuturo'
  /** Já feito, já não feito ou o objetivo: não muda por aqui. */
  | 'treinoNaoMuda'
  | 'foraDoPrazo'
  | 'mesmoDia'
  | 'temPuxado'
  | 'temDuasAtividades'
  | 'temMesmaAtividade'
  | 'soNoLugarDeLeve'
  /** O dia já tem uma corrida feita. */
  | 'jaTreinou'
  /** A corrida que sairia do dia tem comentário (RN-85). */
  | 'corridaComentada'
  /** Objetivo, véspera ou, para puxado e perna, os 3 dias antes. */
  | 'pertoDoObjetivo'
  /** Puxado de outra semana numa semana de volta depois de uma pausa (RN-40). */
  | 'semanaDeVolta'
  | 'semanaJaMaisLeve'
  | 'semCorridaAteDomingo'
  | 'semanaDoObjetivo'
  /** As corridas que faltam já estão no mínimo. */
  | 'jaNoMinimo'
  | 'antesDoInicio'
  | 'dataInvalida'
  /** Tempo recente ou meta fora dos limites da RN-10. */
  | 'tempoInvalido'
  | 'nadaMudou'
  /** O lugar do treino foi ocupado por outra mudança. */
  | 'lugarOcupado'
  | 'semMudanca'
  | 'treinoAfetadoMarcado'
  /** Desfazer faria um comentário sumir (RN-85). */
  | 'treinoAfetadoComentado'
  | 'diaAfetadoPassou'
  /** Depois de 28 dias sem correr, o plano antigo não volta por aqui (RN-40). */
  | 'paradaLonga'
  /** O dia virou ou o plano mudou desde a prévia: mostrar de novo. */
  | 'previaVencida'
  /** A mudança quebraria uma regra da RN-31. Com o motor local, é defeito. */
  | 'incoerente';

export type Pedido =
  | { readonly tipo: 'mover'; readonly treinoId: string; readonly para: DataISO }
  /** `encaixar` passa o puxado para o lugar da primeira leve que servir (RN-43). */
  | { readonly tipo: 'tirar'; readonly treinoId: string; readonly encaixar: boolean }
  | { readonly tipo: 'semanaMaisLeve' }
  | { readonly tipo: 'mudarData'; readonly data: DataISO }
  | PedidoDeRitmo
  | { readonly tipo: 'planoNovo'; readonly plano: Plano };

/** RN-68: o plano continua de onde está, com outros paces. `pedidoDeRitmo` monta a partir da edição. */
export interface PedidoDeRitmo {
  readonly tipo: 'mudarRitmo';
  /** Nulo tira o tempo recente e, com ele, a meta. */
  readonly tempoRecente: TempoRecente | null;
  /**
   * Um número é a meta escolhida à mão; `sugerida` troca a escolhida à mão pela sugestão de agora.
   * Ausente, a escolhida à mão continua. A sugerida só é refeita se o tempo muda. Só vale em "Melhorar
   * o tempo".
   */
  readonly meta?: number | 'sugerida';
  /** Data nova junto. Ausente, continua a mesma. */
  readonly data?: DataISO;
}

/** O antes e o depois. Nada muda até `aplicar`. */
export interface Previa {
  readonly pedido: Pedido;
  readonly hoje: DataISO;
  readonly revisao: number;
  readonly descricao: Descricao;
  readonly ajustes: readonly Ajuste[];
  readonly dias: readonly DiaMudado[];
  readonly plano: Mudanca['plano'];
  /** Continua ou recomeça, e o que não muda (RN-80). Só quando a mudança é do plano inteiro. */
  readonly efeito: EfeitoNoPlano | null;
  /** RK-7 dos dias mexidos, ou RK-1 na data nova. */
  readonly riscos: readonly Risco[];
  /** Com RK-7: outro dia da mesma semana, sem risco e sem mexer em outros treinos. */
  readonly diaMelhor: DataISO | null;
  /** Nenhum outro treino muda: basta confirmar. */
  readonly soOProprioTreino: boolean;
}

/** Um dia na lista de "Fazer em outro dia" (RN-44). */
export interface OpcaoDeDia {
  readonly data: DataISO;
  readonly semanaQueVem: boolean;
  /** O que já está no dia, sem o próprio treino. */
  readonly noDia: readonly TreinoNoDia[];
  readonly acao: 'livre' | 'troca' | 'noLugarDe' | 'indisponivel';
  /** O treino que sai ou troca de lugar. */
  readonly com: ResumoDoTreino | null;
  readonly recusa: MotivoDeRecusa | null;
  readonly mexeEmOutros: boolean;
  readonly riscos: readonly Risco[];
}

// ---------------------------------------------------------------------------------------------
// Editar o plano em andamento (RN-78 a RN-81)
// ---------------------------------------------------------------------------------------------

/** O que a prévia compara. `corridaHoje` junta nível, corrida mais longa e idade. */
export type RespostaDoPlano =
  | 'objetivo'
  | 'data'
  | 'tempoRecente'
  | 'meta'
  | 'corridasPorSemana'
  | 'atividades'
  | 'corridaHoje'
  /** Só antes do início do plano: depois, quem escolhe é o app. */
  | 'inicio';

/** O que a troca faz com o plano inteiro. O mesmo na edição, acima do botão, e na prévia. */
export interface EfeitoNoPlano {
  /** `recomeca` volta à contagem da semana 1 (RN-80). */
  readonly tipo: 'continua' | 'recomeca';
  /** O primeiro dia do plano novo. Em `continua`, hoje ou o início, se ele ainda não começou. */
  readonly desde: DataISO;
  readonly antesDoInicio: boolean;
  /** De onde o plano novo parte. Um dos dois é nulo; em `continua`, os dois. */
  readonly parteDe: { readonly longaoKm: number | null; readonly etapa: number | null };
  readonly mudou: readonly RespostaDoPlano[];
  /** O que ficou igual e existe no plano: sem objetivo, por exemplo, não há `data`. */
  readonly naoMuda: readonly RespostaDoPlano[];
  readonly antes: Respostas;
  /** As respostas que serão gravadas, inclusive a meta (P-270 da 002). */
  readonly depois: Respostas;
}

export type EfeitoDaEdicao =
  | EfeitoNoPlano
  /** Não mudou, ou mudou e voltou ao que era. */
  | { readonly tipo: 'nada' }
  /** Falta ou está errada alguma resposta. Só a distância, com `obrigatorio`: "Falta só a distância". */
  | { readonly tipo: 'incompleta'; readonly erros: readonly ErroDeResposta[] };

/** De onde vem a data do objetivo que está na edição (RN-78 e RN-79). */
export type DataNaEdicao =
  | { readonly tipo: 'semData' }
  /** Sem distância, não há o que sugerir. */
  | { readonly tipo: 'faltaDistancia' }
  | { readonly tipo: 'doPlano'; readonly data: DataISO }
  /** `antes` é a do plano, para "Voltar para {data}". Nula se ele não tinha. */
  | { readonly tipo: 'trocada'; readonly data: DataISO; readonly antes: DataISO | null }
  /** O plano não tinha data. `prazo` explica a sugestão. */
  | { readonly tipo: 'sugerida'; readonly data: DataISO; readonly prazo: PrazoSugerido }
  /** A do plano deixou de caber na RN-08, e a sugerida entrou no lugar. */
  | {
      readonly tipo: 'naoCabe';
      readonly data: DataISO;
      readonly antes: DataISO;
      readonly motivo: 'antesDoInicio' | 'longeDemais';
      readonly prazo: PrazoSugerido;
    };

// ---------------------------------------------------------------------------------------------
// Registro do treino (RN-83 a RN-86)
// ---------------------------------------------------------------------------------------------

export type GrupoMuscular =
  | 'peito'
  | 'costas'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'abdomen'
  | 'quadriceps'
  | 'posterior'
  | 'gluteos'
  | 'panturrilha';

export interface Registro {
  /** Texto da pessoa, sem interpretação. Nunca vai para log, erro, mudança nem `.workout`. */
  readonly comentario: string | null;
  /** Na ordem da lista. Vazio é o mesmo que não ter registrado. */
  readonly grupos: readonly GrupoMuscular[];
}

/** No estado, um por treino, fora do plano: mudar ou desfazer o plano não mexe nele. */
export interface RegistroGuardado extends Registro {
  readonly treinoId: string;
}

/** O que a folha "Como foi?" pode oferecer agora para um treino. */
export interface OQueRegistrar {
  readonly comentario: boolean;
  readonly grupos: boolean;
}

export type MotivoDeNaoRegistrar =
  | 'treinoNaoExiste'
  /** Sem resposta, previsto ou futuro: primeiro a pessoa diz se fez. */
  | 'semResposta'
  /** Só musculação feita tem grupos. */
  | 'semGrupos'
  /** Só espaços. Para apagar, o comentário é nulo. */
  | 'comentarioVazio'
  | 'comentarioLongo';

// ---------------------------------------------------------------------------------------------
// Faixa do Hoje (RN-87 e RN-89)
// ---------------------------------------------------------------------------------------------

export interface TreinoDaFaixa {
  readonly treino: Treino;
  readonly situacao: Situacao;
}

/**
 * - `treino`: há pelo menos um, mesmo não feito.
 * - `descanso`: dia de plano, com a semana detalhada e nada previsto.
 * - `semDetalhe`: o plano ainda não tem os treinos do dia.
 * - `appFechado`: passou com o app fechado, e nunca teve treinos.
 * - `semPlano`: antes, depois ou entre dois planos.
 */
export type TipoDeDiaDaFaixa = 'treino' | 'descanso' | 'semDetalhe' | 'appFechado' | 'semPlano';

export interface DiaDaFaixa {
  readonly data: DataISO;
  readonly tipo: TipoDeDiaDaFaixa;
  /** O principal, o segundo e os que a faixa não mostra, nesta ordem (RN-95 e RN-96). */
  readonly treinos: readonly TreinoDaFaixa[];
}

/** De segunda a domingo, sempre com sete dias. */
export interface SemanaDaFaixa {
  readonly segunda: DataISO;
  readonly domingo: DataISO;
  /** De que plano são os dias. `misto`: a semana em que um plano deu lugar a outro. */
  readonly plano: 'atual' | 'anterior' | 'misto' | 'nenhum';
  /** Número, volume, longão e etapa. Nula em `misto` e `nenhum`. */
  readonly semana: Semana | null;
  /** O que dizer no lugar dos dias. Nulo quando algum dia tem o que mostrar. */
  readonly semDias: 'semDetalhe' | 'appFechado' | 'semPlano' | null;
  /** O objetivo do plano atual, se cai nesta semana. */
  readonly objetivo: { readonly data: DataISO; readonly distanciaKm: number } | null;
  readonly dias: readonly DiaDaFaixa[];
}

export interface FaixaDoHoje {
  /** Hoje, 3 dias antes e 3 depois. */
  readonly aoAbrir: readonly DiaDaFaixa[];
  /** Todas, em ordem e sem falha, da do primeiro plano guardado à última que se vê. */
  readonly semanas: readonly SemanaDaFaixa[];
  /**
   * Posição em `semanas` para onde a seta leva a partir de `aoAbrir`. Nula no limite: tudo o que há
   * naquele lado já está à vista.
   */
  readonly paraTras: number | null;
  readonly paraFrente: number | null;
}

// ---------------------------------------------------------------------------------------------
// Estado
// ---------------------------------------------------------------------------------------------

/** Trecho já vivido de um plano substituído ou concluído. */
export type PlanoAnterior = Plano;

/** O que já foi decidido na semana em curso, para abrir o app duas vezes não mudar nada. */
/** O que entra na conta da RN-39 e da RN-40. Enquanto não muda, a semana não é refeita. */
export interface MedidaDaSemana {
  /** Pausa: 0 nenhuma, 1 de 7 dias, 2 de 14, 3 de 28 ou mais. */
  readonly faixa: number;
  readonly maiorCorridaKm: number;
  /** Com a leve da volta contada sem o teto: é a que limita o longão (RN-122). Ausente se igual. */
  readonly maiorSemTetoKm?: number;
  /** Só na faixa 2: a maior corrida marcada como feita, também sem o teto. */
  readonly maiorAntesDaPausaKm: number | null;
  readonly etapa: number | null;
}

export interface SemanaEmCurso {
  readonly segunda: DataISO;
  /** Dia em que a semana virou: referência da RN-39. */
  readonly virada: DataISO;
  /** Dia em que a pausa mudou de faixa pela última vez: referência da RN-40. */
  readonly volta: DataISO | null;
  readonly medida: MedidaDaSemana | null;
  /** O ajuste que a pessoa desfez. Só um mais protetor volta a valer. */
  readonly recusado: {
    readonly faixa: number;
    readonly longaoKm: number | null;
    readonly etapa: number | null;
  } | null;
}

export interface Rascunho {
  readonly respostas: RespostasParciais;
  /** Identificador da tela em que a pessoa parou. O motor só guarda. */
  readonly passo: string | null;
}

export interface Estado {
  readonly versao: 3;
  /** Sobe a cada mudança. Prévia de outra revisão não se aplica. */
  readonly revisao: number;
  readonly rascunho: Rascunho | null;
  readonly plano: Plano | null;
  readonly anteriores: readonly PlanoAnterior[];
  /** Da mais nova à mais antiga. */
  readonly mudancas: readonly Mudanca[];
  readonly retorno: PontoDeRetorno | null;
  readonly emCurso: SemanaEmCurso | null;
  /**
   * Comentários e grupos, um item por treino. Ficam fora do plano para a cópia de desfazer não os ter:
   * apagar apaga de verdade, e o que foi escrito depois de uma mudança não se perde (RN-85). Leia com
   * `registroDoTreino`, que esconde os grupos de quem não está feito.
   */
  readonly registros: readonly RegistroGuardado[];
  /** Avisos que a pessoa dispensou. O motor só guarda. */
  readonly dispensados: readonly string[];
  /**
   * Veio da versão 1: na próxima vez que o dia abrir, as corridas que faltam ganham os blocos e as
   * zonas, uma vez só (RN-69).
   */
  readonly blocosPorAtualizar: boolean;
}

/** Proposta de um provedor, já no formato do motor e ainda sem identidade nem riscos. */
export interface PropostaDePlano {
  readonly versao: 1;
  readonly semanas: readonly Semana[];
}

/** Item da RN-31 que falhou, e onde. Sem nenhum valor de resposta. */
export interface Incoerencia {
  readonly item: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly semana: number;
  readonly data: DataISO | null;
}

// ---------------------------------------------------------------------------------------------
// Apple Watch (RN-70 a RN-76)
// ---------------------------------------------------------------------------------------------

/** No máximo um por passo (RN-72). */
export type AlertaDoPasso =
  | { readonly tipo: 'zona'; readonly zona: NumeroDaZona }
  /** Pace atual, e não o médio. */
  | ({ readonly tipo: 'pace' } & FaixaDePace);

/** Um passo do treino no relógio. Distância ou duração, nunca as duas. */
export interface PassoDoRelogio {
  readonly papel: 'aquecimento' | 'trabalho' | 'recuperacao' | 'desaquecimento';
  readonly distanciaKm: number | null;
  readonly duracaoMin: number | null;
  readonly alerta: AlertaDoPasso | null;
}

export interface TreinoParaORelogio {
  /** "Limiar 7,5 km, 3 × 1 km". */
  readonly nome: string;
  /** "live-run-limiar-7-5-km-3x1-km.workout". Sem data nem dado pessoal. */
  readonly nomeDoArquivo: string;
  /** Na ordem em que se corre, com as repetições abertas. */
  readonly passos: readonly PassoDoRelogio[];
  /** Que alertas o arquivo leva, para o texto de antes do toque. */
  readonly alertas: { readonly zona: boolean; readonly pace: boolean };
}

export interface ArquivoWorkout extends TreinoParaORelogio {
  readonly bytes: Uint8Array;
}

/** Por que a ação de compartilhar não existe neste treino. A tela não mostra o motivo (RN-70). */
export type MotivoDeNaoExportar =
  | 'treinoNaoExiste'
  | 'naoEhCorrida'
  /** Feito ou tirado. */
  | 'naoEhPrevisto'
  /** Pendente: primeiro traz para hoje. */
  | 'diaPassou'
  /** O identificador recebido não é um UUID. */
  | 'uuidInvalido';

/**
 * Se dá para levar o treino ao relógio e o que ele leva, sem criar o arquivo. É o que a tela usa
 * para mostrar a seção "Apple Watch".
 */
export type PrepararParaORelogio = (
  estado: Estado,
  treinoId: string,
  contexto: Contexto,
) => Resultado<TreinoParaORelogio, MotivoDeNaoExportar>;

/** O mesmo, com os bytes do `.workout`. `uuid` vem de quem chama: o motor não sorteia nada. */
export type ExportarTreino = (
  estado: Estado,
  treinoId: string,
  contexto: Contexto,
  uuid: string,
) => Resultado<ArquivoWorkout, MotivoDeNaoExportar>;
