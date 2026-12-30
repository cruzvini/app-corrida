// API pública do motor de regras (ADR 0245). Resumo em
// docs/entregas/001-meu-plano-no-celular/4a-motor.md e, do que veio depois, no 4a-motor.md de cada entrega.
export type * from './tipos';

// Setup
export {
  completarRespostas,
  lerDistancia,
  limitesDaData,
  limitesDoInicio,
  mudarRespostas,
  paraEditar,
  primeiroLongao,
  sugerirMeta,
  sugerirPrazo,
  validarResposta,
  validarSetup,
} from './setup';
export { parteDeLeveSemTeto } from './partida';
export { recuperacaoDoPlano, recuperacaoInicial } from './recuperacao';
export { avisosDoSetup } from './riscos';
export { ATIVIDADES, GRUPOS, LIMITES, NIVEIS } from './parametros';

// Geração: as peças que um provedor local junta, e a porta de entrada de qualquer proposta
export { estruturarPlano } from './estrutura';
export { detalharSemana } from './semana';
export { montarPlano } from './plano';

// Estado e dia a dia
export {
  abrirODia,
  desfazer,
  desmarcar,
  dispensarAviso,
  estadoInicial,
  guardarRascunho,
  iniciarPlano,
  marcarFeito,
  marcarNaoFeito,
  pausaDeHoje,
  planoConcluido,
  recusaDeDesfazer,
  VERSAO_DO_ESTADO,
  voltarParaOPlano,
} from './estado';
export { lerEstado } from './leitura';

// Registro do treino
export { oQueRegistrar, registroDoTreino, salvarRegistro, tamanhoDoComentario } from './registro';

// Replanejar
export { opcoesDeDia } from './opcoesDeDia';
export { aplicar, prever } from './replanejar';
export { recusaDaSemanaMaisLeve } from './semanaMaisLeve';
export { ritmoMudaOLongao } from './simular';

// Mudar o plano
export {
  aceitarAlternativa,
  classificarMudanca,
  dataNaEdicao,
  editarRespostas,
  efeitoDaEdicao,
  inicioDoPlanoNovo,
  limitesNaEdicao,
  limitesParaMudarAData,
  metaAoSair,
  pedidoDeRitmo,
  respostasParaMudar,
} from './edicao';

// Blocos
export { acabaModerado } from './blocos';
export { semZona } from './atualizacao';
export { leveFicaSemPace } from './pace';

// Apple Watch
export { exportarTreino, prepararParaORelogio } from './workout';

// Consultas
export * from './consultas';
export { faixaDoHoje } from './faixa';

// Datas
export {
  dataValida,
  diaDaSemana,
  diasDe,
  diasEntre,
  domingoDe,
  segundaDe,
  somarDias,
} from './datas';

export const NOME_DO_PACOTE = '@app-corrida/rules-engine';

/** Fumaça do import sem build (ADR 0134). Sai quando o app usar o motor de verdade. */
export function identificar(): string {
  return NOME_DO_PACOTE;
}
