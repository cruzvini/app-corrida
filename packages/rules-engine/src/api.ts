// Contrato público do motor, escrito antes do comportamento para as telas poderem começar.
// Sai quando as funções existirem: cada uma leva a própria documentação.
import type {
  AvisoDeRisco,
  CampoDoSetup,
  Contexto,
  DataISO,
  ErroDeResposta,
  Estado,
  MetaSugerida,
  MotivoDeRecusa,
  Mudanca,
  OpcaoDeDia,
  Pedido,
  Plano,
  PrazoSugerido,
  Previa,
  Rascunho,
  Respostas,
  RespostasParciais,
  Resultado,
  Risco,
  Semana,
  Situacao,
  Treino,
} from './tipos';

export interface ApiDoMotor {
  // Setup
  validarResposta(
    campo: CampoDoSetup,
    respostas: RespostasParciais,
    hoje: DataISO,
  ): ErroDeResposta | null;
  validarSetup(respostas: RespostasParciais, hoje: DataISO): readonly ErroDeResposta[];
  /** Descarta a sugestão que a mudança invalida (RN-12). */
  mudarRespostas(respostas: RespostasParciais, mudanca: RespostasParciais): RespostasParciais;
  /** Preenche data e meta sugeridas. */
  completarRespostas(
    respostas: RespostasParciais,
    hoje: DataISO,
  ): Resultado<Respostas, readonly ErroDeResposta[]>;
  sugerirPrazo(respostas: RespostasParciais, hoje: DataISO): PrazoSugerido | null;
  sugerirMeta(respostas: RespostasParciais, hoje: DataISO): MetaSugerida | null;
  /** Só os riscos que as respostas já dadas permitem calcular. */
  avisosDoSetup(respostas: RespostasParciais, hoje: DataISO): readonly AvisoDeRisco[];

  // Plano
  /** Valida a proposta do provedor (RN-31) e devolve o plano. */
  montarPlano(
    respostas: Respostas,
    proposta: unknown,
    contexto: Contexto,
  ): Resultado<Plano, 'formato' | 'incoerente'>;

  // Estado
  estadoInicial(): Estado;
  guardarRascunho(estado: Estado, rascunho: Rascunho | null): Estado;
  iniciarPlano(estado: Estado, plano: Plano): Estado;
  /** Vira o dia e a semana. Devolve o mesmo objeto quando nada muda. */
  abrirODia(estado: Estado, contexto: Contexto): Estado;
  lerEstado(json: unknown): Resultado<Estado, 'json' | 'versao' | 'formato'>;

  // Marcar
  marcarFeito(estado: Estado, id: string, ctx: Contexto): Resultado<Estado, MotivoDeRecusa>;
  desmarcar(estado: Estado, id: string, ctx: Contexto): Resultado<Estado, MotivoDeRecusa>;
  marcarNaoFeito(estado: Estado, id: string, ctx: Contexto): Resultado<Estado, MotivoDeRecusa>;
  voltarParaOPlano(estado: Estado, id: string, ctx: Contexto): Resultado<Estado, MotivoDeRecusa>;

  // Replanejar: prever, mostrar, aplicar
  prever(estado: Estado, pedido: Pedido, contexto: Contexto): Resultado<Previa, MotivoDeRecusa>;
  aplicar(estado: Estado, previa: Previa, contexto: Contexto): Resultado<Estado, MotivoDeRecusa>;
  opcoesDeDia(estado: Estado, treinoId: string, contexto: Contexto): readonly OpcaoDeDia[];
  recusaDaSemanaMaisLeve(estado: Estado, hoje: DataISO): MotivoDeRecusa | null;
  recusaDeDesfazer(estado: Estado, hoje: DataISO): MotivoDeRecusa | null;
  desfazer(estado: Estado, contexto: Contexto): Resultado<Estado, MotivoDeRecusa>;
  respostasParaMudar(estado: Estado, hoje: DataISO): RespostasParciais | null;

  // Consultas
  situacaoDoTreino(treino: Treino, hoje: DataISO): Situacao;
  treinosDoDia(estado: Estado, data: DataISO): readonly Treino[];
  pendentesRecentes(estado: Estado, hoje: DataISO): readonly Treino[];
  proximoTreino(estado: Estado, hoje: DataISO): Treino | null;
  semanaDoDia(plano: Plano, data: DataISO): Semana | null;
  planoConcluido(plano: Plano, hoje: DataISO): boolean;
  riscosDaSemana(estado: Estado, hoje: DataISO): readonly Risco[];
  ultimoAjuste(estado: Estado, hoje: DataISO): Mudanca | null;
}
