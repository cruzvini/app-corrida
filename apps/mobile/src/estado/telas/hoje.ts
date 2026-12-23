// O que o Hoje mostra, na ordem da tela (2-ux.md, "Hoje"). A tela só desenha: cada parte vem
// pronta, com o texto e o rótulo do leitor de tela, ou nula quando não há o que dizer.
import {
  ajusteDaSemana,
  balancoDoPlano,
  diasComTreinos,
  momentoDoPlano,
  pausaDeHoje,
  pendentesRecentes,
  proximoTreino,
  rotuloDaSemana,
  situacaoDoTreino,
  somarDias,
  volumeDaSemana,
  voltarParaOPlano,
  type Contexto,
  type DataISO,
  type Estado,
  type MotivoDoAjuste,
  type Treino,
} from '@app-corrida/rules-engine';

import type {
  Atividade,
  MedidaCurta,
  NomeNaFaixa,
  SituacaoComMarca,
  Trecho,
} from '../../componentes/tipos';
import * as textos from '../../textos';
import {
  acharTreino,
  caminhaNaSemana,
  contaDaSemanaDoDia,
  diasDesdeAUltimaCorrida,
  emOrdemDeTela,
  FAIXA_DA_PAUSA,
} from './consultas';
import { atividadeDoTreino, marcaDoDia, trechosDoTreino } from './desenho';

/** Um treino para onde a pessoa pode ir: o próximo ou o primeiro. */
export interface AtalhoDeTreino {
  readonly id: string;
  /** "Próximo treino: amanhã, longão 11 km" ou "Primeiro treino: leve 5 km": o título diz o dia. */
  readonly texto: string;
  readonly rotuloDeAcessibilidade: string;
}

export interface CardDoTreino {
  readonly tipo: 'treino';
  readonly id: string;
  readonly situacao: 'previsto' | 'feito' | 'naoFeito';
  /** "Intervalado" ou, no dia do objetivo, "É hoje:". */
  readonly titulo: string;
  /** Sem ela no objetivo, porque quebraria a frase (P-115). O toque abre o detalhe do mesmo jeito. */
  readonly comSeta: boolean;
  /** Nula em outra atividade: o título fica no lugar do número. */
  readonly medida: textos.MedidaDoTreino | null;
  /** "cerca de 50 min", só enquanto previsto. */
  readonly apoio: string | null;
  /** Vazios em outra atividade. */
  readonly trechos: readonly Trecho[];
  readonly blocos: readonly textos.LinhaNoHoje[];
  /** "Era longão 12 km." */
  readonly nota: string | null;
  /** Dia do objetivo, no lugar dos blocos: a meta ou o ritmo, o esforço e o conselho. */
  readonly objetivo: readonly string[] | null;
  /** Feito: "Na semana: …". Não feito: "Tudo bem. O próximo é …". */
  readonly texto: string | null;
  /** Feito: "Próximo treino: …". */
  readonly proximo: string | null;
  /** Não feito: mostra "Voltar para o plano" (P-04). */
  readonly podeVoltar: boolean;
  readonly rotuloDeAcessibilidade: string;
  readonly rotuloDeMudar: string;
}

export interface Descanso {
  readonly tipo: 'descanso';
  readonly titulo: 'Dia de descanso';
  readonly proximo: AtalhoDeTreino | null;
}

export interface AntesDoInicio {
  readonly tipo: 'antesDoInicio';
  /** "Seu plano começa" e, maior, "segunda, 4 jan" (P-113). */
  readonly sobre: string;
  readonly titulo: string;
  readonly primeiro: AtalhoDeTreino | null;
}

export interface Concluido {
  readonly tipo: 'concluido';
  readonly titulo: 'Plano concluído';
  readonly texto: string;
  /** Volume de cada semana, para a silhueta do plano inteiro. */
  readonly previsto: readonly number[];
  readonly feito: readonly number[];
}

export interface OutraAtividade {
  readonly id: string;
  readonly nome: string;
  readonly atividade: Atividade | null;
  readonly situacao: 'previsto' | 'feito' | 'naoFeito';
  /** "Marcar superiores como feito". */
  readonly rotuloDeMarcar: string;
}

export interface AvisoDaSemana extends textos.AvisoDoAjuste {
  /** Para `dispensarAviso`, no "Entendi". */
  readonly chave: string;
  /** Para abrir em "Mudanças no plano". Nulo se a pausa não mudou nenhum treino. */
  readonly mudancaId: string | null;
}

export interface Pendente {
  readonly id: string;
  /** "Ontem, leve 5 km". */
  readonly texto: string;
  /** Já respondido nesta visita: "Feito" ou "Não feito", com "Trocar". */
  readonly resposta: 'feito' | 'naoFeito' | null;
  readonly rotuloDeFiz: string;
  readonly rotuloDeNaoFiz: string;
}

export interface Pendentes {
  readonly titulo: string;
  readonly linhas: readonly Pendente[];
}

export interface DiaDaTela {
  readonly chave: DataISO;
  /** "Qua" ou "Hoje". */
  readonly dia: string;
  readonly numero: number;
  readonly hoje: boolean;
  /** A da corrida. Nula em outra atividade, no descanso e antes do início. */
  readonly medida: MedidaCurta | null;
  /** A corrida primeiro. Vazio antes do início do plano. */
  readonly nomes: readonly NomeNaFaixa[];
  readonly marca: SituacaoComMarca | undefined;
  readonly rotuloDeAcessibilidade: string;
  /** Um abre o detalhe; dois abrem a folha do dia; nenhum não é tocável. */
  readonly treinos: readonly string[];
}

export interface TelaHoje {
  /** "Terça, 22 dez". */
  readonly data: string;
  /** "Semana 3 de 10, fase de base", "Faltam 3 dias" ou nulo no plano concluído. */
  readonly rotulo: string | null;
  /** Volta depois de parar: no topo, acima do treino. */
  readonly volta: AvisoDaSemana | null;
  readonly principal: CardDoTreino | Descanso | AntesDoInicio | Concluido;
  readonly outras: readonly OutraAtividade[];
  /** O plano mudou sozinho por outro motivo: abaixo do treino. */
  readonly mudou: AvisoDaSemana | null;
  readonly pendentes: Pendentes | null;
  /** Nula no plano concluído. */
  readonly faixa: readonly DiaDaTela[] | null;
  readonly planoPronto: {
    readonly titulo: string;
    readonly texto: string;
    readonly chave: string;
  } | null;
}

function atalho(treino: Treino | null, dizer: (treino: Treino) => string): AtalhoDeTreino | null {
  if (!treino) return null;
  const texto = dizer(treino);
  return {
    id: treino.id,
    texto,
    rotuloDeAcessibilidade: textos.falar(`${texto}. Abre o detalhe`),
  };
}

function textoDoTreino(estado: Estado, treino: Treino, hoje: DataISO): string | null {
  if (treino.situacao === 'naoFeito') {
    return textos.textoDoNaoFeito(proximoTreino(estado, hoje), hoje);
  }
  if (treino.situacao !== 'feito' || !textos.ehCorrida(treino.tipo)) return null;
  return treino.tipo === 'objetivo'
    ? textos.chegouAoObjetivo(treino.distanciaKm ?? 0)
    : textos.semanaNoFeito(contaDaSemanaDoDia(estado, hoje));
}

/** O treino de hoje, em qualquer situação. */
export function cardDoTreino(estado: Estado, treino: Treino, contexto: Contexto): CardDoTreino {
  const { hoje } = contexto;
  const { situacao } = treino;
  const ehObjetivo = treino.tipo === 'objetivo';
  const previsto = situacao === 'previsto';
  const proximo = proximoTreino(estado, hoje);
  // Os blocos continuam no feito: ficam na tela até a linha encher, e só então dão lugar ao campo.
  const comBlocos = situacao !== 'naoFeito';
  const objetivo =
    ehObjetivo && comBlocos
      ? [
          textos.metaDoDia(acharTreino(estado, treino.id)!.plano.respostas) ??
            textos.ritmoDoDia(treino),
          textos.esforcoDoDia(treino),
          textos.CONSELHO_DO_OBJETIVO,
        ].filter((linha) => linha !== null)
      : null;
  const texto = textoDoTreino(estado, treino, hoje);
  const falado = previsto
    ? objetivo
      ? textos.falar(textos.juntar([`É hoje: ${textos.medidaEmTexto(treino)}`, ...objetivo]))
      : textos.treinoInteiroFalado(treino)
    : `${textos.treinoFalado(treino)}, ${textos.NOME_DA_SITUACAO[situacao].toLocaleLowerCase('pt-BR')}`;
  return {
    tipo: 'treino',
    id: treino.id,
    situacao,
    titulo: ehObjetivo && previsto ? 'É hoje:' : textos.NOME_DO_TIPO[treino.tipo],
    comSeta: !ehObjetivo,
    medida: textos.medidaDoTreino(treino),
    apoio: previsto && !ehObjetivo ? textos.apoioDaMedida(treino) : null,
    trechos: trechosDoTreino(treino),
    blocos: comBlocos && !ehObjetivo ? textos.linhasNoHoje(treino) : [],
    nota: textos.notaDoQueEra(treino),
    objetivo,
    texto,
    proximo:
      situacao === 'feito' && !ehObjetivo && proximo ? textos.proximoTreino(proximo, hoje) : null,
    podeVoltar: situacao === 'naoFeito' && voltarParaOPlano(estado, treino.id, contexto).ok,
    rotuloDeAcessibilidade: `${textos.maiuscula(falado)}. Abre o detalhe`,
    rotuloDeMudar: textos.mudarTreinoFalado(treino, hoje),
  };
}

function concluido(estado: Estado): Concluido {
  const { semanas, respostas } = estado.plano!;
  const volumes = semanas.map(volumeDaSemana);
  return {
    tipo: 'concluido',
    titulo: 'Plano concluído',
    texto: textos.resumoDoConcluido(
      balancoDoPlano(estado.plano!),
      respostas.distanciaKm ?? 0,
      semanas.some(({ etapa }) => etapa !== null),
    ),
    previsto: volumes.map(({ previstoKm }) => previstoKm),
    feito: volumes.map(({ feitoKm }) => feitoKm),
  };
}

// --- Avisos --------------------------------------------------------------------------------------

/**
 * O que explica a semana de hoje. O aviso de pausa conta os dias até hoje e some depois da primeira
 * corrida: "faz 9 dias desde a sua última corrida" deixaria de ser verdade.
 */
function motivosDeHoje(
  estado: Estado,
  hoje: DataISO,
  daMudanca: readonly MotivoDoAjuste[],
): MotivoDoAjuste[] {
  const dias = diasDesdeAUltimaCorrida(estado, hoje) ?? 0;
  const motivos = daMudanca.flatMap((motivo): MotivoDoAjuste[] => {
    if (motivo.tipo !== 'voltaAosPoucos' && motivo.tipo !== 'paradaLonga') return [motivo];
    return dias >= motivo.dias ? [{ ...motivo, dias }] : [];
  });
  const parou = pausaDeHoje(estado, hoje).faixa === FAIXA_DA_PAUSA.parada;
  const jaDiz = daMudanca.some(({ tipo }) => tipo === 'paradaLonga');
  // A pausa continua na semana seguinte, sem mudar mais nada no plano.
  return parou && !jaDiz && dias > 0 ? [{ tipo: 'paradaLonga', dias }, ...motivos] : motivos;
}

export function avisoDaSemana(
  estado: Estado,
  hoje: DataISO,
  temPendentes: boolean,
): AvisoDaSemana | null {
  if (!estado.plano || momentoDoPlano(estado, hoje) !== 'emAndamento') return null;
  const mudanca = ajusteDaSemana(estado, hoje);
  const { descricao } = mudanca ?? {};
  const daMudanca = descricao?.tipo === 'ajusteDaSemana' ? descricao.motivos : [];
  const motivos = motivosDeHoje(estado, hoje, daMudanca);
  if (motivos.length === 0) return null;
  const chave = mudanca ? `${mudanca.id}@${mudanca.quando}` : 'parada';
  const comCaminhada = caminhaNaSemana(estado, hoje);
  const aviso = textos.avisoDoAjuste(motivos, hoje, { comCaminhada, temPendentes });
  const dispensavel = aviso.acoes.includes('entendi');
  if (dispensavel && estado.dispensados.includes(chave)) return null;
  return { ...aviso, chave, mudancaId: mudanca?.id ?? null };
}

function planoPronto(estado: Estado, hoje: DataISO): TelaHoje['planoPronto'] {
  const plano = estado.plano!;
  const chave = `planoPronto:${plano.id}`;
  const comecou = plano.semanas.some(({ treinos }) =>
    treinos?.some(({ situacao }) => situacao !== 'previsto'),
  );
  // Só o primeiro plano: depois de "Mudar o plano", a confirmação da mudança já diz isso.
  const primeiro = estado.mudancas[0]?.descricao.tipo !== 'planoNovo';
  const deHoje = plano.criadoEm.slice(0, 10) === hoje;
  if (!deHoje || comecou || !primeiro || estado.dispensados.includes(chave)) return null;
  return {
    titulo: textos.PLANO_PRONTO.titulo,
    texto: textos.textoDoPlanoPronto(plano.semanas.length, plano.respostas.dataDoObjetivo, hoje),
    chave,
  };
}

/** Para `dispensarAviso` ao abrir o Plano. */
export function chaveDoPlanoPronto({ plano }: Estado): string | null {
  return plano && `planoPronto:${plano.id}`;
}

// --- Pendentes -----------------------------------------------------------------------------------

function pendentesDaTela(
  estado: Estado,
  hoje: DataISO,
  respondidos: readonly string[],
): Pendentes | null {
  const abertos = pendentesRecentes(estado, hoje);
  const jaRespondidos = respondidos.flatMap((id) => {
    const treino = acharTreino(estado, id)?.treino;
    const mostra = treino && treino.data < hoje && treino.situacao !== 'previsto';
    return mostra ? [treino] : [];
  });
  const soOObjetivo = momentoDoPlano(estado, hoje) === 'concluido';
  const todos = [...abertos, ...jaRespondidos]
    .filter(({ tipo }) => !soOObjetivo || tipo === 'objetivo')
    // A linha respondida não pode mudar de lugar embaixo do dedo.
    .sort((a, b) => b.data.localeCompare(a.data) || a.id.localeCompare(b.id));
  if (todos.length === 0) return null;
  return {
    titulo: textos.tituloDosPendentes(todos.length),
    linhas: todos.map((treino) => ({
      id: treino.id,
      texto: textos.treinoComDia(treino, hoje),
      resposta: treino.situacao === 'previsto' ? null : treino.situacao,
      rotuloDeFiz: textos.respostaFalada('Fiz', treino, hoje),
      rotuloDeNaoFiz: textos.respostaFalada('Não fiz', treino, hoje),
    })),
  };
}

// --- Faixa ---------------------------------------------------------------------------------------

const DIAS_DE_CADA_LADO = 3;

/** O dia fica fora de qualquer plano, ou numa semana que passou inteira com o app fechado. */
function semPlano({ plano, anteriores }: Estado, data: DataISO): boolean {
  return [...anteriores, ...(plano ? [plano] : [])].every(({ semanas }) =>
    semanas.every(({ inicio, fim, treinos }) => data < inicio || data > fim || treinos === null),
  );
}

export function diaDaTela(
  estado: Estado,
  { data, treinos }: { data: DataISO; treinos: readonly Treino[] },
  hoje: DataISO,
): DiaDaTela {
  // A corrida vem primeiro, mesmo não feita: a medida em cima dos nomes é dela.
  const emOrdem = [...treinos].sort(
    (a, b) => Number(textos.ehCorrida(b.tipo)) - Number(textos.ehCorrida(a.tipo)),
  );
  const [principal] = emOrdem;
  const vazio = !principal && semPlano(estado, data);
  const porComecar = estado.plano !== null && data < primeiroInicio(estado);
  return {
    chave: data,
    dia: data === hoje ? 'Hoje' : textos.maiuscula(textos.diaCurto(data)),
    numero: textos.numeroDoDia(data),
    hoje: data === hoje,
    medida: principal ? textos.medidaDoTreino(principal) : null,
    nomes: principal
      ? emOrdem.map(({ tipo }) => textos.NOME_NA_FAIXA[tipo])
      : vazio
        ? []
        : [textos.NOME_NA_FAIXA.descanso],
    marca: marcaDoDia(treinos, hoje),
    rotuloDeAcessibilidade: textos.diaFalado(
      data,
      emOrdem.map((treino) => ({ treino, situacao: situacaoDoTreino(treino, hoje) })),
      hoje,
      vazio ? (porComecar ? textos.PLANO_POR_COMECAR : 'Sem plano') : 'Descanso',
    ),
    treinos: treinos.map(({ id }) => id),
  };
}

const primeiroInicio = ({ plano, anteriores }: Estado): DataISO =>
  (anteriores[0] ?? plano!).respostas.inicio;

// --- A tela --------------------------------------------------------------------------------------

/** Nula sem plano: a tela é o setup. */
export function montarHoje(
  estado: Estado,
  contexto: Contexto,
  respondidos: readonly string[] = [],
): TelaHoje | null {
  const { plano } = estado;
  if (!plano) return null;
  const { hoje } = contexto;
  const momento = momentoDoPlano(estado, hoje);
  const dias = diasComTreinos(
    estado,
    somarDias(hoje, -DIAS_DE_CADA_LADO),
    somarDias(hoje, DIAS_DE_CADA_LADO),
  );
  const deHoje = emOrdemDeTela(dias[DIAS_DE_CADA_LADO]!.treinos);
  const [primeiro, ...outros] = deHoje;
  const pendentes = pendentesDaTela(estado, hoje, respondidos);
  const temAbertos = pendentes?.linhas.some(({ resposta }) => resposta === null) ?? false;
  const aviso = avisoDaSemana(estado, hoje, temAbertos);

  let principal: TelaHoje['principal'];
  let rotulo: string | null = null;
  const daSemana = rotuloDaSemana(plano, hoje);
  if (momento === 'concluido') {
    principal = concluido(estado);
  } else if (primeiro) {
    principal = cardDoTreino(estado, primeiro, contexto);
    rotulo = daSemana && momento === 'emAndamento' ? textos.rotuloEmTexto(daSemana) : null;
  } else if (momento === 'antesDoInicio') {
    principal = {
      tipo: 'antesDoInicio',
      sobre: textos.SEU_PLANO_COMECA,
      titulo: textos.dataCompleta(plano.respostas.inicio, hoje),
      primeiro: atalho(proximoTreino(estado, hoje), textos.primeiroTreino),
    };
    rotulo = textos.faltam(hoje, plano.respostas.inicio);
  } else {
    principal = {
      tipo: 'descanso',
      titulo: 'Dia de descanso',
      proximo: atalho(proximoTreino(estado, hoje), (treino) => textos.proximoTreino(treino, hoje)),
    };
    rotulo = daSemana && textos.rotuloEmTexto(daSemana);
  }

  return {
    data: textos.maiuscula(textos.dataCompleta(hoje, hoje)),
    rotulo,
    volta: aviso?.volta ? aviso : null,
    principal,
    outras:
      momento === 'concluido'
        ? []
        : outros.map((treino) => ({
            id: treino.id,
            nome: textos.nomeDoTreino(treino),
            atividade: atividadeDoTreino(treino),
            situacao: treino.situacao,
            rotuloDeMarcar: textos.marcarComoFeitoFalado(treino),
          })),
    mudou: aviso && !aviso.volta ? aviso : null,
    pendentes,
    faixa: momento === 'concluido' ? null : dias.map((dia) => diaDaTela(estado, dia, hoje)),
    planoPronto: planoPronto(estado, hoje),
  };
}
