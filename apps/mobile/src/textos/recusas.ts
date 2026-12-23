// Por que uma opção não vale agora (UX-07: ela aparece, apagada e com o motivo) e os dias de
// "Fazer em outro dia" (2-ux.md, "Mudar treino").
import type {
  DataISO,
  Descricao,
  MotivoDeRecusa,
  OpcaoDeDia,
  ResumoDoTreino,
} from '@app-corrida/rules-engine';

import { diaEmFrase } from './datas';
import { lista } from './formatos';
import { tipoNaFrase, treinoNaFrase } from './treinos';

/** Motivo como frase completa. Os que o texto de UX não prevê são raros e nunca ficam mudos. */
const RECUSA: Readonly<Record<MotivoDeRecusa, string>> = {
  semPlano: 'Você ainda não tem um plano.',
  planoConcluido: 'O plano já terminou.',
  treinoNaoExiste: 'Este treino não está mais no plano.',
  treinoFuturo: 'Dá para marcar como feito no dia.',
  treinoNaoMuda: 'Este treino não muda mais.',
  foraDoPrazo: 'Longe demais do dia original.',
  mesmoDia: 'O treino já é neste dia.',
  temPuxado: 'Já tem treino puxado.',
  temDuasAtividades: 'Já tem duas atividades.',
  temMesmaAtividade: 'Já tem essa atividade.',
  soNoLugarDeLeve: 'Só no lugar de um leve.',
  jaTreinou: 'Já tem corrida feita.',
  corridaComentada: 'Já tem corrida com comentário.',
  pertoDoObjetivo: 'Perto demais do objetivo.',
  semanaDeVolta: 'Semana para voltar aos poucos.',
  semanaJaMaisLeve: 'Esta semana já está mais leve.',
  semCorridaAteDomingo: 'Não falta nenhuma corrida até domingo.',
  semanaDoObjetivo: 'Não vale na semana do objetivo.',
  jaNoMinimo: 'As corridas que faltam já são curtas.',
  antesDoInicio: 'O plano ainda não começou.',
  dataInvalida: 'Escolha outra data.',
  tempoInvalido: 'Confira a distância e o tempo.',
  nadaMudou: 'O plano já está assim. Nada muda.',
  lugarOcupado: 'O lugar deste treino já foi ocupado.',
  semMudanca: 'Nenhuma mudança para desfazer.',
  treinoAfetadoMarcado: 'Não dá mais para desfazer: um treino afetado já foi marcado.',
  treinoAfetadoComentado: 'Não dá mais para desfazer: um treino afetado já tem comentário.',
  diaAfetadoPassou: 'Não dá mais para desfazer: um dia afetado já passou.',
  paradaLonga: 'Não dá mais para desfazer: faz muitos dias desde a sua última corrida.',
  previaVencida: 'O dia virou. Confira antes de confirmar.',
  incoerente: 'Não consegui fazer esta mudança. Tente outra.',
};

export function textoDaRecusa(motivo: MotivoDeRecusa): string {
  return RECUSA[motivo];
}

const semPonto = (texto: string) => texto.replace(/\.$/, '');

/** "Fazer hoje" que não vale: "Hoje já tem duas atividades." */
export function recusaDeFazerHoje(
  motivo: MotivoDeRecusa,
  treino: Pick<ResumoDoTreino, 'tipo'>,
): string {
  if (motivo === 'temMesmaAtividade') return `Hoje já tem ${tipoNaFrase(treino.tipo)}.`;
  const texto = textoDaRecusa(motivo);
  return texto.startsWith('Já tem') ? `Hoje já tem${texto.slice('Já tem'.length)}` : texto;
}

/** "Vem de sexta para hoje." ou "Troca com leve 5 km de hoje." */
export function apoioDeFazerHoje(
  descricao: Descricao,
  dataDoTreino: DataISO,
  hoje: DataISO,
): string {
  if (descricao.tipo === 'trocar') return `Troca com ${treinoNaFrase(descricao.com)} de hoje.`;
  if (descricao.tipo === 'encaixar') {
    return `Entra no lugar de ${treinoNaFrase(descricao.noLugarDe)} de hoje.`;
  }
  return `Vem de ${diaEmFrase(dataDoTreino, hoje)} para hoje.`;
}

/** O que acontece se o treino for para este dia: "Livre", "Tem superiores", "Troca com…". */
export function textoDaOpcaoDeDia(opcao: OpcaoDeDia, treino: Pick<ResumoDoTreino, 'tipo'>): string {
  if (opcao.recusa === 'temMesmaAtividade') return `Já tem ${tipoNaFrase(treino.tipo)}`;
  if (opcao.recusa !== null) return semPonto(textoDaRecusa(opcao.recusa));
  if (opcao.com !== null) {
    const como = opcao.acao === 'noLugarDe' ? 'Entra no lugar de' : 'Troca com';
    return `${como} ${treinoNaFrase(opcao.com)}`;
  }
  return opcao.noDia.length > 0
    ? `Tem ${lista(opcao.noDia.map(({ tipo }) => tipoNaFrase(tipo)))}`
    : 'Livre';
}

export const MEXE_EM_OUTROS = 'Mexe em outros treinos';
