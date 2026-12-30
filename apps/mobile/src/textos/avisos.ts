// Os avisos do Hoje: o que o plano ajustou sozinho e por quê (2-ux.md, "Avisos"; RN-39 e RN-40).
import type { DataISO, MotivoDoAjuste } from '@app-corrida/rules-engine';

import { dataCompleta, dataCurta, diaEmFrase } from './datas';
import { contar, distancia, lista, NBSP, numero } from './formatos';

export type AcaoDoAviso =
  'recomecar' | 'corriENaoMarquei' | 'verAntesEDepois' | 'entendi' | 'mudarData';

export const TEXTO_DA_ACAO: Readonly<Record<AcaoDoAviso, string>> = {
  recomecar: 'Recomeçar do meu ponto de hoje',
  corriENaoMarquei: 'Corri e não marquei',
  verAntesEDepois: 'Ver antes e depois',
  entendi: 'Entendi',
  mudarData: 'Mudar a data',
};

export interface AvisoDoAjuste {
  readonly titulo: string;
  readonly texto: string;
  readonly acoes: readonly AcaoDoAviso[];
  /** Volta depois de parar: vai no topo do Hoje, acima do treino. */
  readonly volta: boolean;
}

type Dizer = (data: DataISO) => string;
type LongaoMenor = Extract<MotivoDoAjuste, { tipo: 'longaoMenor' }>;

/** Dois longões na mesma semana são um motivo só para quem lê (P-71). */
type Parte =
  | Exclude<MotivoDoAjuste, LongaoMenor>
  | {
      readonly tipo: 'longoesMenores';
      readonly longoes: readonly [LongaoMenor, ...LongaoMenor[]];
    };

/** Na ordem de dizer: o prazo curto nunca vem sozinho nem dá o título. */
function partesDe(motivos: readonly MotivoDoAjuste[]): Parte[] {
  const [primeiro, ...outros] = motivos
    .filter((motivo) => motivo.tipo === 'longaoMenor')
    .sort((a, b) => a.data.localeCompare(b.data));
  const juntos: Parte[] = primeiro
    ? [{ tipo: 'longoesMenores', longoes: [primeiro, ...outros] }]
    : [];
  const lugar = motivos.findIndex(({ tipo }) => tipo === 'longaoMenor');
  const partes = motivos.flatMap((motivo, i): Parte[] => {
    if (motivo.tipo !== 'longaoMenor') return [motivo];
    return i === lugar ? juntos : [];
  });
  const ehPrazo = ({ tipo }: Parte) => tipo === 'prazoCurto';
  return [...partes.filter((parte) => !ehPrazo(parte)), ...partes.filter(ehPrazo)];
}

function titulo(motivo: Parte, dia: Dizer): string {
  switch (motivo.tipo) {
    case 'paradaLonga':
      return `Faz ${contar(motivo.dias, 'dia')} desde a sua última corrida`;
    case 'voltaAosPoucos':
      return 'Semana para voltar aos poucos';
    case 'longoesMenores': {
      const [primeiro, ...outros] = motivo.longoes;
      return outros.length === 0
        ? `O longão de ${dia(primeiro.data)} ficou menor`
        : `Os longões de ${lista(motivo.longoes.map(({ data }) => dia(data)))} ficaram menores`;
    }
    case 'etapaRepetida':
      return 'Esta semana repete a anterior';
    case 'prazoCurto':
      return 'O prazo ficou curto';
  }
}

/** O título do primeiro motivo. É também a frase do registro. */
export function tituloDoAjuste(motivos: readonly MotivoDoAjuste[], dia: Dizer): string {
  const [primeiro] = partesDe(motivos);
  return primeiro ? titulo(primeiro, dia) : 'O plano se ajustou';
}

interface ComoDizer {
  readonly hoje: DataISO;
  readonly dia: Dizer;
  readonly comCaminhada: boolean;
}

const deParaKm = ({ deKm, paraKm }: LongaoMenor) => `de ${numero(deKm)} para ${distancia(paraKm)}`;

/** O título diz qual longão; numa segunda frase, é ela que precisa dizer (P-110). */
function fraseDosLongoes(
  longoes: readonly [LongaoMenor, ...LongaoMenor[]],
  dia: Dizer,
  temTitulo: boolean,
): string {
  const [primeiro, ...outros] = longoes;
  const sujeito = `${temTitulo ? 'O' : 'O longão'} de ${dia(primeiro.data)} passou`;
  const comeco = temTitulo && outros.length === 0 ? 'Passou' : sujeito;
  const passaram = [
    `${comeco} ${deParaKm(primeiro)}`,
    ...outros.map((outro) => `e o de ${dia(outro.data)}, ${deParaKm(outro)}`),
  ].join(', ');
  // Os 5 km que a pessoa correu não explicam os 12, e os 11 da conta ela não correu (RN-122).
  if (primeiro.pelaLeveSemTeto) {
    const eles =
      outros.length === 0
        ? 'ele volta por uma distância menor'
        : 'eles voltam por distâncias menores';
    return `${passaram}. Você não marcou nenhum longão desse tamanho nas últimas 4${NBSP}semanas, então ${eles}.`;
  }
  return `${passaram}. A sua maior corrida das últimas 4${NBSP}semanas foi de ${distancia(primeiro.maiorCorridaKm)}, e um salto grande aumenta o risco de lesão.`;
}

function frase(motivo: Parte, temTitulo: boolean, { hoje, dia, comCaminhada }: ComoDizer): string {
  switch (motivo.tipo) {
    case 'paradaLonga': {
      const treinos = comCaminhada ? 'de corrida e caminhada' : `leves, de 3${NBSP}km`;
      return `O plano antigo ficou puxado para voltar direto. Até você recomeçar, os treinos são ${treinos}.`;
    }
    case 'voltaAosPoucos': {
      const dias = `Faz ${contar(motivo.dias, 'dia')} desde a sua última corrida.`;
      // "Sem treino forte" vale também na semana de recuperação, que não tinha nenhum; na corrida e
      // caminhada, o que muda é a etapa (P-100).
      if (comCaminhada || motivo.etapa != null) {
        return `${dias} Os treinos desta semana voltam para uma etapa anterior.`;
      }
      return motivo.longaoKm === null
        ? `${dias} Esta semana fica sem treino forte.`
        : `${dias} Esta semana fica sem treino forte, e o longão, em ${distancia(motivo.longaoKm)}.`;
    }
    case 'longoesMenores':
      return fraseDosLongoes(motivo.longoes, dia, temTitulo);
    case 'etapaRepetida':
      return `Você fez ${motivo.feitas} de${NBSP}${contar(motivo.total, 'treino')}. Repetir ajuda mais do que pular uma etapa.`;
    case 'prazoCurto':
      return `Com isso, o prazo até ${dataCurta(motivo.data, hoje)} ficou curto.`;
  }
}

const CORREU_E_NAO_MARCOU = 'Correu e não marcou? Responda abaixo, e a conta é refeita.';

/** Só as frases, para o registro em "Mudanças no plano". */
export function textoDoAjuste(motivos: readonly MotivoDoAjuste[], como: ComoDizer): string {
  return partesDe(motivos)
    .map((motivo, i) => frase(motivo, i === 0, como))
    .join(' ');
}

export function avisoDoAjuste(
  motivos: readonly MotivoDoAjuste[],
  hoje: DataISO,
  {
    comCaminhada = false,
    temPendentes = false,
  }: {
    /** A semana é de corrida e caminhada: muda o texto da parada longa. */
    comCaminhada?: boolean;
    /** Há treinos sem resposta no Hoje, que podem refazer a conta. */
    temPendentes?: boolean;
  } = {},
): AvisoDoAjuste {
  const parada = motivos.some(({ tipo }) => tipo === 'paradaLonga');
  const volta = parada || motivos.some(({ tipo }) => tipo === 'voltaAosPoucos');
  const prazo = motivos.some(({ tipo }) => tipo === 'prazoCurto');
  const dia = (data: DataISO) => diaEmFrase(data, hoje);
  const texto = textoDoAjuste(motivos, { hoje, dia, comCaminhada });
  const acoes: AcaoDoAviso[] = parada
    ? ['recomecar', 'corriENaoMarquei']
    : ['verAntesEDepois', 'entendi'];
  // Com 28 dias ou mais, a data nova não muda os treinos: as ações são as que resolvem (P-100).
  if (prazo && !parada) acoes.push('mudarData');
  return {
    titulo: tituloDoAjuste(motivos, dia),
    texto: volta && temPendentes ? `${texto} ${CORREU_E_NAO_MARCOU}` : texto,
    acoes,
    volta,
  };
}

export const PLANO_PRONTO = { titulo: 'Seu plano está pronto', acao: 'Ver o plano inteiro' };

/** "14 semanas, até domingo, 28 mar 2027." */
export function textoDoPlanoPronto(
  semanas: number,
  dataDoObjetivo: DataISO | null,
  hoje: DataISO,
): string {
  return dataDoObjetivo === null
    ? `As próximas 4${NBSP}semanas já estão no Plano.`
    : `${contar(semanas, 'semana')}, até ${dataCompleta(dataDoObjetivo, hoje)}.`;
}
