// "Mudar o plano" em palavras (2-ux.md da entrega 003, seção 1): a tela única, a do objetivo e a
// prévia. A linha acima do botão, o título da prévia e o botão saem do mesmo efeito, para nunca dizerem
// coisas diferentes (UX-43).
import {
  type DataISO,
  type DataNaEdicao,
  type EfeitoNoPlano,
  type RespostaDoPlano,
  type Respostas,
} from '@app-corrida/rules-engine';

import { dataCompleta, dataCurta, diaEmFrase } from './datas';
import { falar } from './falar';
import { contar, distancia, lista, maiuscula, minuscula, tempo } from './formatos';
import {
  atividadesEmTexto,
  corridaDeHoje,
  objetivoEmTexto,
  partesDaSemana,
  tempoEmTexto,
} from './setup';
import { PERFIL } from './telas';

export const MUDAR_O_PLANO = {
  titulo: 'Mudar o plano',
  apoio: 'Toque no que quer mudar. Nada vale antes de você confirmar.',
  verOQueMuda: 'Ver o que muda',
  outraCoisa: 'Mudar outra coisa',
  soEstaSemana: 'Só esta semana',
  umTreinoSo: 'Para mudar um treino só, toque nele e em Mudar treino.',
  escolherDistancia: 'Escolher a distância',
  faltaDistancia: 'Falta só a distância do objetivo.',
  nadaMuda: 'O plano já está assim. Nada muda.',
  juntoComOResto: 'Entra junto com o que você já mudou.',
  /** Na linha da semana mais leve, com algo mudado: as duas mudanças não cabem numa confirmação. */
  confirmeAntes: 'Confirme ou descarte antes o que você mudou.',
  naoMontou: {
    titulo: 'Não consegui montar o plano novo',
    texto: 'O seu plano continua como estava, e o que você mudou está aqui. Tente de novo.',
  },
} as const;

/** Os rótulos das linhas, que são também o nome do voltar quando a prévia veio de uma delas. */
export const ASSUNTOS = {
  objetivo: 'Objetivo',
  data: 'Data do objetivo',
  datas: 'Datas',
  tempo: 'Tempo recente',
  tempoEMeta: 'Tempo recente e meta',
  semana: 'Corridas e outras atividades',
  corrida: 'Sua corrida hoje',
} as const;

export const OBJETIVO_NO_PLANO = {
  data: ASSUNTOS.data,
  trocar: 'Trocar',
  trocarAData: 'Trocar a data do objetivo',
  daDoPlano: 'É a data que o seu plano já tem.',
  dataSemDistancia: 'A data sugerida aparece quando você escolher a distância.',
  faltaSoADistancia: 'Falta só a distância. A data vem sugerida, e você pode trocar.',
  tempoOpcional: 'Tempo recente, opcional',
  porQueOTempo:
    'Com ele, cada treino vem com o pace, e o app sugere uma meta. Sem ele, valem o esforço e a zona.',
  informar: 'Informar',
  informarOTempo: 'Informar tempo recente',
  trocarOTempo: 'Trocar o tempo recente',
} as const;

type SoOObjetivo = Pick<Respostas, 'objetivo' | 'distanciaKm'>;

/** "Completar 10 km" ou "10 km em menos tempo": a meta tem a linha dela. */
export const objetivoSemMeta = (respostas: SoOObjetivo): string =>
  objetivoEmTexto({ ...respostas, metaSegundos: null });

/** "3 corridas, superiores 2 vezes". */
export function corridasEAtividades({
  corridasPorSemana,
  atividades,
}: Pick<Respostas, 'corridasPorSemana' | 'atividades'>): string {
  return partesDaSemana({ corridasPorSemana, atividades }).join(', ');
}

/** "5 km em 28:00. Meta de 56:50", "5 km em 28:00" ou "Não informado". */
export function tempoEMeta({
  tempoRecente,
  metaSegundos,
}: Pick<Respostas, 'tempoRecente' | 'metaSegundos'>): string {
  const doTempo = tempoRecente ? tempoEmTexto(tempoRecente) : PERFIL.semTempo;
  return metaSegundos === null ? doTempo : `${doTempo}. Meta de ${tempo(metaSegundos)}`;
}

// --- Continua ou recomeça ------------------------------------------------------------------------

type Efeito = Pick<EfeitoNoPlano, 'tipo' | 'desde' | 'antesDoInicio'>;

/** Acima do botão, assim que algo muda. */
export function linhaDoEfeito({ tipo, desde, antesDoInicio }: Efeito, hoje: DataISO): string {
  if (tipo === 'continua') return 'O plano continua de onde está.';
  return antesDoInicio
    ? `O plano novo começa ${dataCompleta(desde, hoje)}.`
    : `O plano recomeça na semana 1, ${diaEmFrase(desde, hoje)}.`;
}

export function tituloDaPrevia({ tipo, desde, antesDoInicio }: Efeito, hoje: DataISO): string {
  if (tipo === 'continua') return 'O plano continua de onde está';
  return antesDoInicio
    ? `O plano novo começa ${dataCompleta(desde, hoje)}`
    : `O plano recomeça ${diaEmFrase(desde, hoje)}`;
}

export const botaoDoRecomeco = ({ antesDoInicio }: Efeito): string =>
  antesDoInicio ? 'Confirmar o plano novo' : 'Recomeçar o plano';

/**
 * De onde o plano novo parte (RN-80): recomeçar é a contagem, e não a pessoa.
 */
export function apoioDoRecomeco(
  { desde, antesDoInicio, parteDe }: Pick<EfeitoNoPlano, 'desde' | 'antesDoInicio' | 'parteDe'>,
  hoje: DataISO,
  {
    diasParado,
    jaCaminhava,
    parteDoQueCorre = true,
  }: {
    /** 28 dias ou mais sem correr, e a pessoa não disse outra corrida. Senão, nulo. */
    readonly diasParado: number | null;
    /** O plano de agora já está na corrida e caminhada. */
    readonly jaCaminhava: boolean;
    /** Falso se o número veio de uma leve contada sem o teto da volta (RN-122). */
    readonly parteDoQueCorre?: boolean;
  },
): string {
  if (antesDoInicio) return 'O plano ainda não começou.';
  const contagem = 'A contagem volta para a semana 1';
  const parte =
    diasParado !== null
      ? `${contagem}, com treinos leves, porque faz ${contar(diasParado, 'dia')} que você não corre.`
      : parteDe.longaoKm !== null
        ? `${contagem}, mas você não volta do zero: o primeiro longão é de ${distancia(parteDe.longaoKm)}${parteDoQueCorre ? ', a partir do que você já corre' : ''}.`
        : jaCaminhava
          ? `${contagem}, mas você não volta do zero: segue da etapa em que está.`
          : `${contagem}, com corrida e caminhada.`;
  return [
    ...(desde > hoje ? ['Hoje já tem treino marcado ou comentado.'] : []),
    parte,
    'O que você já fez fica no Plano, em Semanas anteriores.',
  ].join(' ');
}

const O_QUE_FICA: Readonly<Record<RespostaDoPlano, string>> = {
  objetivo: 'o objetivo',
  data: 'a data',
  tempoRecente: 'o tempo recente',
  meta: 'a meta',
  corridasPorSemana: 'as corridas por semana',
  atividades: 'as outras atividades',
  corridaHoje: 'a sua corrida hoje',
  inicio: 'o início',
};

/** "Não muda: a data, as corridas por semana e as outras atividades." */
export function oQueNaoMuda(campos: readonly RespostaDoPlano[]): string | null {
  return campos.length === 0
    ? null
    : `Não muda: ${lista(campos.map((campo) => O_QUE_FICA[campo]))}.`;
}

/** Uma linha do antes e depois. Sem `antes`, não havia nada ali. */
export interface LinhaDaPrevia {
  readonly rotulo: string;
  readonly antes: string | null;
  readonly valor: string;
  readonly nota: string | null;
}

/** O que a pessoa trocou, com o antes e o depois. */
export function linhaDaResposta(
  campo: RespostaDoPlano,
  antes: Respostas,
  depois: Respostas,
  hoje: DataISO,
): LinhaDaPrevia {
  const linha = (rotulo: string, dizer: (respostas: Respostas) => string | null) => ({
    rotulo,
    antes: dizer(antes),
    valor: dizer(depois) ?? 'Sem meta',
    nota: null,
  });
  const dia = (data: DataISO | null) =>
    data === null ? 'Sem data final' : maiuscula(dataCompleta(data, hoje));
  switch (campo) {
    case 'objetivo':
      return linha(ASSUNTOS.objetivo, objetivoSemMeta);
    case 'data':
      return linha('Data', ({ dataDoObjetivo }) => dia(dataDoObjetivo));
    case 'tempoRecente':
      return linha(ASSUNTOS.tempo, ({ tempoRecente }) =>
        tempoRecente ? tempoEmTexto(tempoRecente) : PERFIL.semTempo,
      );
    case 'meta':
      return linha('Meta', ({ metaSegundos }) =>
        metaSegundos === null ? null : tempo(metaSegundos),
      );
    case 'corridasPorSemana':
      return linha('Corridas por semana', ({ corridasPorSemana }) => String(corridasPorSemana));
    case 'atividades':
      return linha('Outras atividades', ({ atividades }) => atividadesEmTexto(atividades));
    case 'corridaHoje':
      return linha(ASSUNTOS.corrida, corridaDeHoje);
    case 'inicio':
      return linha('Início do plano', ({ inicio }) => dia(inicio));
  }
}

/** "Objetivo, vai mudar. Depois: 10 quilômetros em menos tempo. Antes: completar 10 quilômetros." */
export function linhaFalada({
  rotulo,
  valor,
  antes = null,
  nota = null,
}: {
  readonly rotulo: string;
  readonly valor: string;
  readonly antes?: string | null | undefined;
  readonly nota?: string | null | undefined;
}): string {
  const linha =
    antes === null
      ? `${rotulo}, ${minuscula(valor)}`
      : `${rotulo}, vai mudar. Depois: ${minuscula(valor)}. Antes: ${minuscula(antes)}`;
  return falar(nota ? `${linha}. ${nota}` : linha);
}

// --- A data na tela do objetivo ------------------------------------------------------------------

/** Embaixo da data. A sugerida traz o motivo, que depende das respostas (`motivoDoPrazo`). */
export function notaDaData(data: DataNaEdicao, hoje: DataISO): string | null {
  switch (data.tipo) {
    case 'doPlano':
      return OBJETIVO_NO_PLANO.daDoPlano;
    case 'trocada':
      return data.antes === null ? null : `A do seu plano é ${dataCurta(data.antes, hoje)}.`;
    case 'naoCabe': {
      const porque =
        data.motivo === 'antesDoInicio'
          ? 'antes do começo do plano novo'
          : 'a mais de 52 semanas do começo';
      return `${dataCurta(data.antes, hoje)}, a data que o seu plano tem, fica ${porque}. Esta é a sugerida.`;
    }
    case 'faltaDistancia':
      return OBJETIVO_NO_PLANO.dataSemDistancia;
    case 'semData':
    case 'sugerida':
      return null;
  }
}

/** "Voltar para 11 abr". */
export const voltarParaAData = (data: DataISO, hoje: DataISO): string =>
  `Voltar para ${dataCurta(data, hoje)}`;
