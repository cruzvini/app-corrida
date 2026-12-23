// O estado do app fora do React: o que está na tela, as ações da pessoa e a gravação.
//
// - A tela muda na hora, e a gravação vem depois. Se ela falhar, a tela volta ao último estado que
//   está no disco, e `erro` diz que não salvou.
// - Cada ação confere antes que dia é: um toque à 0h00 já vale no dia novo.
// - O mesmo toque duas vezes seguidas conta uma vez.
import type {
  Contexto,
  ErroDeResposta,
  Estado,
  MotivoDeRecusa,
  Pedido,
  Plano,
  Previa,
  Registro,
  Respostas,
  RespostasParciais,
  Resultado,
} from '@app-corrida/rules-engine';

import type { FalhaAoGerar } from '@app-corrida/ai-provider';

import type { Compartilhamento } from '../compartilhamento';
import type { Repositorio } from '../dados';
import { TOQUE_DUPLO_MS } from '../toqueDuplo';
import type { Motor } from './motor';
import { contextoDe, type Relogio } from './relogio';
import { respostasDoSetup } from './telas/setup';

export interface Dependencias {
  readonly motor: Motor;
  /** Pede a proposta ao provedor e confere no motor (RN-13). */
  readonly gerarPlano: (
    respostas: Respostas,
    contexto: Contexto,
  ) => Promise<Resultado<Plano, FalhaAoGerar>>;
  readonly repositorio: Repositorio;
  readonly relogio: Relogio;
  /** A folha de compartilhar do iPhone. Nulo onde ela não existe: Android e web (RN-75). */
  readonly compartilhamento: Compartilhamento | null;
}

/** "Mudar o plano": as respostas em edição. Não vão para o disco: sair descarta. */
export interface Edicao {
  readonly respostas: RespostasParciais;
  /** Depois de uma parada longa: refaz o plano mesmo sem mudar resposta. */
  readonly recomecar: boolean;
  /**
   * "Corri e não marquei" sem treinos para marcar: começa pela corrida mais longa, em branco (P-84).
   */
  readonly semMarcar: boolean;
  readonly mudou: boolean;
  /** Mudou em algum momento: de volta ao que era, a tela diz que nada muda (UX-46). */
  readonly mexeu: boolean;
  /** A última distância válida: só outra troca a meta, e não o que passa pelo campo (P-340). */
  readonly distanciaDaMeta?: number | undefined;
  /** Enquanto a pessoa digita a meta: como estava antes. É o que volta se ela sair no meio (P-345). */
  readonly metaDeAntes?: MetaDeAntes | null;
}

interface MetaDeAntes extends Pick<RespostasParciais, 'metaSegundos' | 'metaSugerida'> {
  readonly mexeu: boolean;
}

export interface Retrato {
  /** `abrindo` até ler o disco; `falhou` se não deu para ler. */
  readonly carga: 'abrindo' | 'pronto' | 'falhou';
  readonly estado: Estado;
  readonly contexto: Contexto;
  /** O que mostrar no topo: "Não consegui salvar. Tente de novo." */
  readonly erro: 'gravacao' | null;
  /** O plano está sendo montado: o botão não aceita outro toque. */
  readonly montando: boolean;
  /** A mudança que a pessoa acabou de fazer, para "Pronto. … Desfazer". */
  readonly confirmacao: string | null;
  /** Pendentes respondidos nesta visita ao Hoje: continuam na lista, com "Desmarcar". */
  readonly respondidos: readonly string[];
  readonly edicao: Edicao | null;
  /**
   * "Apagar tudo" levou o plano, mas não a cópia de um treino compartilhado. Vale até sair do primeiro
   * passo do setup, e só na memória: a próxima abertura tenta de novo, sem dizer nada (RN-76).
   */
  readonly copiaFicou: boolean;
}

/** `repetido`: segundo toque seguido, ignorado. Não é erro, e a tela não mostra nada. */
export type Resposta<T = null> = Resultado<T, MotivoDeRecusa | 'repetido'>;

export type FalhaAoMontar =
  | { readonly tipo: 'respostas'; readonly erros: readonly ErroDeResposta[] }
  /** O plano não saiu, ou saiu incoerente (RN-13). As respostas continuam lá. */
  | { readonly tipo: 'falha' }
  | { readonly tipo: 'repetido' };

/** `recusa` com `nadaMudou` é "O plano já está assim. Nada muda." */
export type FalhaAoPrever =
  FalhaAoMontar | { readonly tipo: 'recusa'; readonly motivo: MotivoDeRecusa };

/** `gravacao`: não salvou, e o plano é o de antes. */
export type FalhaAoConfirmar = MotivoDeRecusa | 'gravacao' | 'repetido';

/** `falha`: não deu para preparar a cópia ou abrir a folha. `repetido`: outro toque em curso. */
export type FalhaAoCompartilhar = 'falha' | 'repetido';

const sim = <T>(valor: T) => ({ ok: true, valor }) as const;
const nao = <E>(erro: E) => ({ ok: false, erro }) as const;

export type Loja = ReturnType<typeof criarLoja>;
export type Acoes = Loja['acoes'];

export function criarLoja({
  motor,
  gerarPlano,
  repositorio,
  relogio,
  compartilhamento,
}: Dependencias) {
  let retrato: Retrato = {
    carga: 'abrindo',
    estado: motor.estadoInicial(),
    contexto: contextoDe(relogio.agora()),
    erro: null,
    montando: false,
    confirmacao: null,
    respondidos: [],
    edicao: null,
    copiaFicou: false,
  };
  /** O que está no disco: é para onde a tela volta se uma gravação falhar. */
  let salvo = retrato.estado;
  /** Algo que a pessoa fez ainda não chegou ao disco. */
  let faltaSalvar = false;
  /** Sobe ao apagar tudo e ao reler: resposta de antes disso não mexe mais no estado. */
  let geracao = 0;
  let apagando = false;
  let compartilhando = false;
  let confirmando = false;
  let ultimoToque: { readonly alvo: string } | null = null;
  const ouvintes = new Set<() => void>();

  const ativo = () => retrato.carga === 'pronto' && !apagando;

  function mostrar(mudanca: Partial<Retrato>): void {
    retrato = { ...retrato, ...mudanca };
    for (const ouvir of ouvintes) ouvir();
  }

  // --- Gravação ----------------------------------------------------------------------------------

  async function gravar(estado: Estado): Promise<void> {
    // Enquanto apaga, nada entra na fila do disco: sairia depois do apagar, e o plano voltaria (P-91).
    if (apagando) return;
    const daGeracao = geracao;
    const resultado = await repositorio.gravar(estado);
    if (daGeracao !== geracao) return;
    const ehODaTela = retrato.estado === estado;
    if (resultado.ok) {
      salvo = estado;
      if (ehODaTela) faltaSalvar = false;
      return;
    }
    // Se já há outro estado na tela, ele contém este, e a gravação dele é que decide. E a virada do
    // dia, sozinha, não precisa voltar atrás: ela se refaz igual na próxima vez.
    if (!ehODaTela || !faltaSalvar) return;
    faltaSalvar = false;
    mostrar({
      estado: motor.abrirODia(salvo, retrato.contexto),
      erro: 'gravacao',
      confirmacao: null,
      respondidos: [],
    });
  }

  function mudar(estado: Estado, resto: Partial<Retrato> = {}): void {
    if (estado === retrato.estado) {
      if (Object.keys(resto).length > 0) mostrar(resto);
      return;
    }
    faltaSalvar = true;
    mostrar({ erro: null, ...resto, estado });
    void gravar(estado);
  }

  /**
   * Para quem só sai da tela se salvou: grava, e só então mostra. Se falhar, nada muda, e é a própria
   * tela que diz. O erro nunca leva o que a pessoa escreveu (RN-86).
   */
  async function gravarEMostrar<E>(
    operacao: (estado: Estado, contexto: Contexto) => Resultado<Estado, E>,
    depois: (novo: Estado) => Partial<Retrato> = () => ({}),
  ): Promise<Resultado<Estado, E | 'gravacao' | 'repetido'>> {
    if (!ativo()) return nao('repetido');
    const daGeracao = geracao;
    const contexto = conferirODia();
    const antes = retrato.estado;
    const resultado = operacao(antes, contexto);
    if (!resultado.ok || resultado.valor === antes) return resultado;
    const novo = resultado.valor;
    const gravado = await repositorio.gravar(novo);
    if (daGeracao !== geracao) return nao('repetido');
    if (!gravado.ok) return nao('gravacao');
    salvo = novo;
    if (retrato.estado === antes) {
      faltaSalvar = false;
      mostrar({ erro: null, ...depois(novo), estado: novo });
      return resultado;
    }
    // O dia virou, ou uma gravação anterior voltou atrás, enquanto esta corria.
    const refeito = operacao(retrato.estado, retrato.contexto);
    const estado = refeito.ok ? refeito.valor : motor.abrirODia(novo, retrato.contexto);
    mudar(estado, depois(estado));
    return sim(estado);
  }

  /** O segundo toque, com a gravação do primeiro ainda em curso, não confirma de novo. */
  async function confirmarUmaVez(
    ...pedido: Parameters<typeof gravarEMostrar<MotivoDeRecusa>>
  ): Promise<Resultado<Estado, FalhaAoConfirmar>> {
    if (confirmando) return nao('repetido');
    confirmando = true;
    const resposta = await gravarEMostrar(...pedido);
    confirmando = false;
    return resposta;
  }

  // --- O dia -------------------------------------------------------------------------------------

  /** Confere o relógio. Se o dia virou, o plano vira junto (RN-34 e RN-39). */
  function conferirODia(): Contexto {
    const contexto = contextoDe(relogio.agora());
    if (contexto.hoje === retrato.contexto.hoje) return contexto;
    if (!ativo()) {
      mostrar({ contexto });
      return contexto;
    }
    const estado = motor.abrirODia(retrato.estado, contexto);
    const mudou = estado !== retrato.estado;
    mostrar({
      contexto,
      estado,
      confirmacao: null,
      respondidos: [],
      edicao: retrato.edicao && comODiaNovo(retrato.edicao, estado, contexto.hoje),
    });
    if (mudou) void gravar(estado);
    return contexto;
  }

  /**
   * Um arquivo estragado pode passar na leitura e derrubar a conta do dia. Nulo leva à tela de falha,
   * que deixa apagar: sem ela, o app ficaria preso na abertura (RN-69).
   */
  function abrirODiaOuNada(estado: Estado, contexto: Contexto): Estado | null {
    try {
      return motor.abrirODia(estado, contexto);
    } catch {
      return null;
    }
  }

  /** O plano novo começa hoje: se o dia virou durante a edição, o começo e o histórico viram. */
  function comODiaNovo(edicao: Edicao, estado: Estado, hoje: string): Edicao {
    const deHoje = motor.respostasParaMudar(estado, hoje);
    const comecou = estado.plano !== null && hoje >= estado.plano.respostas.inicio;
    if (!deHoje || !comecou) return edicao;
    const { inicio, historico } = deHoje;
    const respostas = motor.editarRespostas(
      estado,
      edicao.respostas,
      { ...(inicio ? { inicio } : null), ...(historico ? { historico } : null) },
      hoje,
      edicao,
    );
    return { ...edicao, respostas };
  }

  function mostrarEdicao(edicao: Edicao, respostas: RespostasParciais): void {
    const { estado, contexto } = retrato;
    const { hoje } = contexto;
    const mudou = motor.classificarMudanca(estado, respostas, hoje) !== 'nada';
    const vale = motor.validarResposta('distanciaKm', respostas, hoje) === null;
    const distanciaDaMeta = (vale ? respostas.distanciaKm : undefined) ?? edicao.distanciaDaMeta;
    mostrar({
      edicao: { ...edicao, respostas, mudou, mexeu: edicao.mexeu || mudou, distanciaDaMeta },
    });
  }

  /** A edição como fica se a pessoa sair da tela agora: meta apagada ou incompleta não conta. */
  function semMetaIncompleta(edicao: Edicao): Edicao {
    const { metaDeAntes, respostas } = edicao;
    if (!metaDeAntes) return edicao;
    const { estado, contexto } = retrato;
    const inteiras = motor.metaAoSair(estado, respostas, metaDeAntes, contexto.hoje, edicao);
    const { mexeu } = inteiras === respostas ? edicao : metaDeAntes;
    return { ...edicao, respostas: inteiras, mexeu, metaDeAntes: null };
  }

  function repetido(alvo: string): boolean {
    if (ultimoToque?.alvo === alvo) return true;
    const toque = { alvo };
    ultimoToque = toque;
    setTimeout(() => {
      if (ultimoToque === toque) ultimoToque = null;
    }, TOQUE_DUPLO_MS);
    return false;
  }

  /** O caminho de toda ação: relógio, toque duplo, motor, tela e disco. */
  function agir<T = null>(
    alvo: string,
    operacao: (estado: Estado, contexto: Contexto) => Resultado<Estado, MotivoDeRecusa>,
    depois: (novo: Estado, antes: Estado) => { resto?: Partial<Retrato>; valor: T },
  ): Resposta<T> {
    if (!ativo() || repetido(alvo)) return nao('repetido');
    const contexto = conferirODia();
    const antes = retrato.estado;
    const resultado = operacao(antes, contexto);
    if (!resultado.ok) return resultado;
    const { resto = {}, valor } = depois(resultado.valor, antes);
    mudar(resultado.valor, resto);
    return sim(valor);
  }

  function comRespondido(id: string): readonly string[] {
    const { respondidos } = retrato;
    return respondidos.includes(id) ? respondidos : [...respondidos, id];
  }

  /** O que a tela mostra depois de confirmar uma prévia. */
  function depoisDeAplicar({ pedido }: Previa, novo: Estado): Partial<Retrato> {
    const respondeu = pedido.tipo === 'tirar' || pedido.tipo === 'mover';
    const doPlano =
      pedido.tipo === 'planoNovo' || pedido.tipo === 'mudarData' || pedido.tipo === 'mudarRitmo';
    return {
      confirmacao: novo.mudancas[0]!.id,
      respondidos: respondeu ? comRespondido(pedido.treinoId) : retrato.respondidos,
      ...(doPlano ? { edicao: null } : null),
    };
  }

  const foiDesfeita = (novo: Estado, antes: Estado) =>
    antes.mudancas[0]?.desfeitaEm === null && novo.mudancas[0]?.desfeitaEm != null;

  // --- Montar ------------------------------------------------------------------------------------

  async function montar(respostas: RespostasParciais): Promise<Resultado<Plano, FalhaAoMontar>> {
    const contexto = conferirODia();
    const completas = motor.completarRespostas(respostas, contexto.hoje);
    if (!completas.ok) return nao({ tipo: 'respostas', erros: completas.erro });
    // O motivo da falha fica para quem lê o código: para a pessoa, é "Não consegui montar o plano".
    const plano = await gerarPlano(completas.valor, contexto).catch(() => null);
    return plano?.ok ? plano : nao({ tipo: 'falha' });
  }

  /** Uma montagem por vez. O que terminar depois de apagar tudo não vale mais. */
  async function semRepetir<T, E>(
    tarefa: () => Promise<Resultado<T, E>>,
  ): Promise<Resultado<T, E | { readonly tipo: 'repetido' }>> {
    if (!ativo() || retrato.montando) return nao({ tipo: 'repetido' });
    const daGeracao = geracao;
    mostrar({ montando: true });
    const resultado = await tarefa();
    if (daGeracao !== geracao) return nao({ tipo: 'repetido' });
    mostrar({ montando: false });
    return resultado;
  }

  function prever(pedido: Pedido): Resultado<Previa, MotivoDeRecusa> {
    const contexto = conferirODia();
    return motor.prever(retrato.estado, pedido, contexto);
  }

  // --- Ações -------------------------------------------------------------------------------------

  const acoes = {
    /** O estado de agora, logo depois de uma ação e antes de a tela se redesenhar. */
    lerRetrato: (): Retrato => retrato,

    /** Lê o disco. Serve também a "Tentar de novo". */
    async abrir(): Promise<void> {
      if (apagando) return;
      const daGeracao = ++geracao;
      // O app pode ter fechado antes de a cópia do último treino compartilhado sair (RN-76).
      compartilhamento?.limpar();
      // O motivo de uma falha não vai para log: pode trazer dado do plano.
      const lido = await repositorio.ler().catch(() => nao('leitura' as const));
      if (daGeracao !== geracao) return;
      const contexto = contextoDe(relogio.agora());
      const guardado = lido.ok ? (lido.valor ?? motor.estadoInicial()) : null;
      const estado = guardado && abrirODiaOuNada(guardado, contexto);
      if (!guardado || !estado) {
        mostrar({ carga: 'falhou', contexto });
        return;
      }
      salvo = guardado;
      mostrar({ carga: 'pronto', contexto, estado, erro: null });
      if (estado !== guardado) void gravar(estado);
    },

    /** O dia pode ter virado: meia-noite com o app aberto ou volta do segundo plano. */
    conferirODia(): void {
      conferirODia();
    },

    // Setup

    /** Guarda uma resposta. A cada mudança, para fechar o app não perder nada (RN-01). */
    responder(mudanca: RespostasParciais): void {
      if (!ativo()) return;
      const { estado } = retrato;
      const { hoje } = contextoDe(relogio.agora());
      const respostas = motor.mudarRespostas(respostasDoSetup(estado, hoje), mudanca);
      mudar(motor.guardarRascunho(estado, { respostas, passo: estado.rascunho?.passo ?? null }));
    },

    /** Aplica a alternativa de um aviso de risco, que traz as respostas inteiras (RN-33). */
    trocarRespostas(respostas: RespostasParciais): void {
      if (!ativo()) return;
      const { estado } = retrato;
      mudar(motor.guardarRascunho(estado, { respostas, passo: estado.rascunho?.passo ?? null }));
    },

    /** Guarda o passo em que a pessoa está, para reabrir nele. */
    irParaOPasso(passo: string): void {
      if (!ativo()) return;
      const { estado } = retrato;
      if (estado.rascunho?.passo === passo) return;
      const respostas = estado.rascunho?.respostas ?? {};
      mudar(motor.guardarRascunho(estado, { respostas, passo }), { copiaFicou: false });
    },

    /** Depois do plano concluído: abre o setup com as respostas preenchidas (RN-41). */
    comecarPlanoNovo(passo: string): void {
      if (!ativo()) return;
      const { hoje } = conferirODia();
      const respostas = motor.respostasParaMudar(retrato.estado, hoje) ?? {};
      mudar(motor.guardarRascunho(retrato.estado, { respostas, passo }));
    },

    /** "Fechar" no primeiro passo do plano novo. */
    descartarRascunho(): void {
      if (!ativo() || retrato.estado.rascunho === null) return;
      mudar(motor.guardarRascunho(retrato.estado, null));
    },

    /** "Montar meu plano" (RN-13). Se falhar, as respostas continuam no rascunho. */
    async montarPlano(): Promise<Resultado<null, FalhaAoMontar>> {
      return semRepetir(async () => {
        const daGeracao = geracao;
        const { hoje } = conferirODia();
        const montado = await montar(respostasDoSetup(retrato.estado, hoje));
        if (!montado.ok) return montado;
        if (daGeracao === geracao) {
          const iniciado = motor.iniciarPlano(retrato.estado, montado.valor);
          mudar(motor.abrirODia(iniciado, retrato.contexto), {
            confirmacao: null,
            respondidos: [],
          });
        }
        return sim(null);
      });
    },

    // Marcar

    /** `desfez`: marcar desfez junto a mudança que o "não feito" tinha causado (RN-47). */
    marcarFeito(id: string): Resposta<{ desfez: boolean }> {
      return agir(
        `treino:${id}`,
        (estado, contexto) => motor.marcarFeito(estado, id, contexto),
        (novo, antes) => ({
          resto: { respondidos: comRespondido(id) },
          valor: { desfez: foiDesfeita(novo, antes) },
        }),
      );
    },

    desmarcar(id: string): Resposta {
      return agir(
        `treino:${id}`,
        (estado, contexto) => motor.desmarcar(estado, id, contexto),
        () => ({
          resto: { respondidos: retrato.respondidos.filter((outro) => outro !== id) },
          valor: null,
        }),
      );
    },

    /** "Não fiz", num dia que passou. O toque já é a confirmação (RN-42.2). */
    marcarNaoFeito(id: string): Resposta {
      return agir(
        `treino:${id}`,
        (estado, contexto) => motor.marcarNaoFeito(estado, id, contexto),
        () => ({ resto: { respondidos: comRespondido(id) }, valor: null }),
      );
    },

    /** Devolve um treino tirado de hoje em diante (P-04). */
    voltarParaOPlano(id: string): Resposta {
      return agir(
        `treino:${id}`,
        (estado, contexto) => motor.voltarParaOPlano(estado, id, contexto),
        () => ({ resto: { confirmacao: null }, valor: null }),
      );
    },

    /**
     * "Tirar este treino" e "Seguir sem esse treino". De hoje em diante, a mudança fica registrada, e
     * o valor é o id dela; num dia que passou, é só a marcação, e o valor é nulo. Também só responde
     * depois de gravar.
     */
    async naoFazer(id: string): Promise<Resultado<string | null, FalhaAoConfirmar>> {
      const tirar = prever({ tipo: 'tirar', treinoId: id, encaixar: false });
      if (tirar.ok) return acoes.aplicar(tirar.valor);
      const salva = await confirmarUmaVez(
        (estado, contexto) => motor.marcarNaoFeito(estado, id, contexto),
        () => ({ respondidos: comRespondido(id) }),
      );
      return salva.ok ? sim(null) : salva;
    },

    // Registrar

    /** Só o que mudou. Falso: não salvou, e a folha fica aberta com o texto (RN-84). */
    async salvarRegistro(id: string, registro: Partial<Registro>): Promise<boolean> {
      const resposta = await gravarEMostrar((estado, contexto) =>
        motor.salvarRegistro(estado, id, registro, contexto),
      );
      return resposta.ok;
    },

    // Mudar

    /** O antes e o depois. Não muda nem grava nada. */
    prever,

    /**
     * Confirma uma prévia, e só responde depois de gravar: a tela ou a folha só fecha se salvou (P-341).
     * `previaVencida`: o dia virou ou o plano mudou; a tela prevê de novo e mostra outra vez. O valor é
     * o id da mudança.
     */
    async aplicar(previa: Previa): Promise<Resultado<string, FalhaAoConfirmar>> {
      const salva = await confirmarUmaVez(
        (estado, contexto) => motor.aplicar(estado, previa, contexto),
        (novo) => depoisDeAplicar(previa, novo),
      );
      return salva.ok ? sim(salva.valor.mudancas[0]!.id) : salva;
    },

    /** Depois da confirmação do diálogo (RN-47). */
    desfazer(): Resposta {
      return agir('mudanca', motor.desfazer, () => ({
        resto: { confirmacao: null },
        valor: null,
      }));
    },

    // Mudar o plano (RN-46)

    comecarEdicao({
      recomecar = false,
      semMarcar = false,
    }: { recomecar?: boolean; semMarcar?: boolean } = {}): void {
      if (!ativo()) return;
      const { hoje } = conferirODia();
      const deAgora = motor.respostasParaMudar(retrato.estado, hoje);
      if (!deAgora) return;
      const como = { recomecar: recomecar || semMarcar };
      const semAMaisLonga = semMarcar ? { corridaMaisLongaKm: undefined } : {};
      const { estado } = retrato;
      const respostas = motor.editarRespostas(estado, deAgora, semAMaisLonga, hoje, como);
      const { distanciaKm: distanciaDaMeta } = respostas;
      mostrar({
        edicao: { respostas, ...como, semMarcar, mudou: false, mexeu: false, distanciaDaMeta },
      });
    },

    editar(mudanca: RespostasParciais): void {
      const { edicao, estado, contexto } = retrato;
      if (!edicao) return;
      const { hoje } = contexto;
      const { metaSegundos, metaSugerida } = edicao.respostas;
      const digitou = mudanca.metaSegundos !== undefined;
      const metaDeAntes = digitou
        ? (edicao.metaDeAntes ?? {
            ...(metaSegundos === undefined ? null : { metaSegundos }),
            ...(metaSugerida ? { metaSugerida } : null),
            mexeu: edicao.mexeu,
          })
        : 'metaSegundos' in mudanca
          ? null
          : (edicao.metaDeAntes ?? null);
      mostrarEdicao(
        { ...edicao, metaDeAntes },
        motor.editarRespostas(estado, edicao.respostas, mudanca, hoje, edicao),
      );
      // Outra distância leva a meta junto, digitada ou não.
      const nova = retrato.edicao!;
      if (nova.metaDeAntes && nova.distanciaDaMeta !== edicao.distanciaDaMeta) {
        mostrar({ edicao: { ...nova, metaDeAntes: null } });
      }
    },

    /** Saiu do campo da meta: a que ela digitou inteira passa a ser a última válida. */
    assentarMeta(): void {
      const { edicao } = retrato;
      if (!edicao?.metaDeAntes) return;
      if (semMetaIncompleta(edicao).respostas !== edicao.respostas) return;
      mostrar({ edicao: { ...edicao, metaDeAntes: null } });
    },

    /** Saiu da tela com a meta apagada ou incompleta: volta a última válida (RN-78). */
    reporMeta(): void {
      const { edicao } = retrato;
      if (!edicao?.metaDeAntes) return;
      const inteira = semMetaIncompleta(edicao);
      mostrarEdicao(inteira, inteira.respostas);
    },

    /** Há o que descartar? Uma meta apagada ou incompleta não é mudança. */
    temOQueDescartar(): boolean {
      const { edicao, estado, contexto } = retrato;
      if (!edicao) return false;
      const { respostas } = semMetaIncompleta(edicao);
      return motor.classificarMudanca(estado, respostas, contexto.hoje) !== 'nada';
    },

    /** As respostas inteiras de uma alternativa de risco. */
    trocarEdicao(respostas: RespostasParciais): void {
      const { edicao, estado, contexto } = retrato;
      if (!edicao) return;
      const { hoje } = contexto;
      mostrarEdicao(
        { ...edicao, metaDeAntes: null },
        motor.aceitarAlternativa(estado, edicao.respostas, respostas, hoje, edicao),
      );
    },

    descartarEdicao(): void {
      if (retrato.edicao) mostrar({ edicao: null });
    },

    /** "Ver o que muda": data, tempo recente e meta mantêm o plano; outra resposta monta um novo. */
    async preverEdicao(): Promise<Resultado<Previa, FalhaAoPrever>> {
      const recusar = (resposta: Resultado<Previa, MotivoDeRecusa>) =>
        resposta.ok ? resposta : nao({ tipo: 'recusa', motivo: resposta.erro } as const);
      return semRepetir(async (): Promise<Resultado<Previa, FalhaAoPrever>> => {
        const { hoje } = conferirODia();
        const { edicao, estado } = retrato;
        if (!edicao) return recusar(nao('nadaMudou'));
        const { respostas } = edicao;
        // A mesma conta da linha acima do botão: a prévia não pode dizer outra coisa (UX-43).
        const efeito = motor.efeitoDaEdicao(estado, respostas, hoje, edicao);
        if (efeito.tipo === 'nada') return recusar(nao('nadaMudou'));
        if (efeito.tipo === 'incompleta') return nao({ tipo: 'respostas', erros: efeito.erros });
        if (efeito.tipo === 'recomeca') {
          const montado = await montar(respostas);
          return montado.ok
            ? recusar(prever({ tipo: 'planoNovo', plano: montado.valor }))
            : montado;
        }
        const soAData = motor.classificarMudanca(estado, respostas, hoje) === 'data';
        return recusar(
          prever(
            soAData
              ? { tipo: 'mudarData', data: efeito.depois.dataDoObjetivo! }
              : motor.pedidoDeRitmo(respostas),
          ),
        );
      });
    },

    // Apple Watch

    /**
     * Cria a cópia do treino e abre a folha do iPhone. O app não sabe se a pessoa compartilhou ou
     * cancelou, e não guarda nada disso (RN-74). A cópia sai sozinha, pouco depois (RN-76).
     */
    async compartilharTreino(id: string): Promise<Resultado<null, FalhaAoCompartilhar>> {
      if (!compartilhamento || !ativo() || compartilhando) return nao('repetido');
      const contexto = conferirODia();
      compartilhando = true;
      try {
        const arquivo = motor.exportarTreino(
          retrato.estado,
          id,
          contexto,
          compartilhamento.novoIdentificador(),
        );
        if (!arquivo.ok) return nao('falha');
        await compartilhamento.abrirFolha(arquivo.valor);
        return sim(null);
      } catch {
        // O motivo fica de fora: pode trazer o nome do arquivo.
        return nao('falha');
      } finally {
        compartilhando = false;
      }
    },

    // Avisos e sistema

    /** "Entendi": o aviso não volta. */
    dispensarAviso(aviso: string): void {
      if (!ativo()) return;
      mudar(motor.dispensarAviso(retrato.estado, aviso));
    },

    /** Ao sair do Hoje ou do detalhe: some a confirmação e a lista do que foi respondido. */
    sairDaTela(): void {
      if (retrato.confirmacao === null && retrato.respondidos.length === 0) return;
      mostrar({ confirmacao: null, respondidos: [] });
    },

    dispensarErro(): void {
      if (retrato.erro) mostrar({ erro: null });
    },

    /**
     * Apaga do aparelho e só então da tela (RN-51). Funciona também quando a leitura falhou. Tenta
     * sempre os dois, a cópia de um treino compartilhado e o plano, e um não segura o outro (P-251).
     */
    async apagarTudo(): Promise<Resultado<null, 'gravacao'>> {
      if (apagando) return nao('gravacao');
      apagando = true;
      // Leitura e montagem em curso deixam de valer agora, e não depois de apagar (P-91).
      geracao++;
      const semCopias = compartilhamento?.limpar() ?? true;
      const apagado = await repositorio.apagar();
      apagando = false;
      if (!apagado.ok) {
        mostrar({ erro: 'gravacao', montando: false });
        // O apagar pode ter tirado uma gravação da fila, e a resposta dela já não conta.
        if (ativo()) void gravar(retrato.estado);
        return apagado;
      }
      faltaSalvar = false;
      salvo = motor.estadoInicial();
      mostrar({
        carga: 'pronto',
        estado: salvo,
        contexto: contextoDe(relogio.agora()),
        erro: null,
        montando: false,
        confirmacao: null,
        respondidos: [],
        edicao: null,
        copiaFicou: !semCopias,
      });
      return sim(null);
    },
  };

  return {
    acoes,
    relogio,
    retrato: () => retrato,
    ouvir(ouvinte: () => void): () => void {
      ouvintes.add(ouvinte);
      return () => void ouvintes.delete(ouvinte);
    },
  };
}
