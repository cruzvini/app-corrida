// Os avisos do Hoje: o que o plano ajustou sozinho e por quê (2-ux.md, "Avisos"; RN-39 e RN-40).
import type { DataISO, MotivoDoAjuste } from '@app-corrida/rules-engine';

import { dataCompleta, dataCurta, diaEmFrase } from './datas';
import { contar, distancia, NBSP, numero } from './formatos';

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

/** O prazo curto nunca vem sozinho nem dá o título. */
function principais(motivos: readonly MotivoDoAjuste[]): MotivoDoAjuste[] {
  return motivos.filter(({ tipo }) => tipo !== 'prazoCurto');
}

function titulo(motivo: MotivoDoAjuste, dia: (data: DataISO) => string): string {
  switch (motivo.tipo) {
    case 'paradaLonga':
      return `Faz ${contar(motivo.dias, 'dia')} desde a sua última corrida`;
    case 'voltaAosPoucos':
      return 'Semana para voltar aos poucos';
    case 'longaoMenor':
      return `O longão de ${dia(motivo.data)} ficou menor`;
    case 'etapaRepetida':
      return 'Esta semana repete a anterior';
    case 'prazoCurto':
      return 'O prazo ficou curto';
  }
}

/** O título do primeiro motivo. É também a frase do registro. */
export function tituloDoAjuste(
  motivos: readonly MotivoDoAjuste[],
  dia: (data: DataISO) => string,
): string {
  const [primeiro] = [...principais(motivos), ...motivos];
  return primeiro ? titulo(primeiro, dia) : 'O plano se ajustou';
}

function frase(motivo: MotivoDoAjuste, hoje: DataISO, comCaminhada: boolean): string {
  switch (motivo.tipo) {
    case 'paradaLonga': {
      const treinos = comCaminhada ? 'de corrida e caminhada' : `leves, de 3${NBSP}km`;
      return `O plano antigo ficou puxado para voltar direto. Até você recomeçar, os treinos são ${treinos}.`;
    }
    case 'voltaAosPoucos': {
      const dias = `Faz ${contar(motivo.dias, 'dia')} desde a sua última corrida.`;
      return motivo.longaoKm === null
        ? `${dias} Os treinos fortes desta semana viraram leves.`
        : `${dias} Os treinos fortes viraram leves, e o longão ficou em ${distancia(motivo.longaoKm)}.`;
    }
    case 'longaoMenor':
      return `Passou de ${numero(motivo.deKm)} para ${distancia(motivo.paraKm)}. A sua maior corrida das últimas 4${NBSP}semanas foi de ${distancia(motivo.maiorCorridaKm)}, e um salto grande aumenta o risco de lesão.`;
    case 'etapaRepetida':
      return `Você fez ${motivo.feitas} de${NBSP}${contar(motivo.total, 'treino')}. Repetir ajuda mais do que pular uma etapa.`;
    case 'prazoCurto':
      return `Com isso, o prazo até ${dataCurta(motivo.data, hoje)} ficou curto.`;
  }
}

const CORREU_E_NAO_MARCOU = 'Correu e não marcou? Responda abaixo, e a conta é refeita.';

/** Só as frases, para o registro em "Mudanças no plano". */
export function textoDoAjuste(
  motivos: readonly MotivoDoAjuste[],
  hoje: DataISO,
  comCaminhada = false,
): string {
  const noFim = motivos.filter(({ tipo }) => tipo === 'prazoCurto');
  return [...principais(motivos), ...noFim]
    .map((motivo) => frase(motivo, hoje, comCaminhada))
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
  const texto = textoDoAjuste(motivos, hoje, comCaminhada);
  const acoes: AcaoDoAviso[] = parada
    ? ['recomecar', 'corriENaoMarquei']
    : ['verAntesEDepois', 'entendi'];
  if (prazo) acoes.push('mudarData');
  return {
    titulo: tituloDoAjuste(motivos, (data) => diaEmFrase(data, hoje)),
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
