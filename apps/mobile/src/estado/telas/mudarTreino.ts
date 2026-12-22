// As folhas de "Mudar treino" (2-ux.md, "Mudar treino"). Opção que não vale agora fica na lista,
// apagada e com o motivo (UX-07).
import {
  limitesParaMudarAData,
  opcoesDeDia,
  prever,
  recusaDaSemanaMaisLeve,
  semanaDoDia,
  type Contexto,
  type DataISO,
  type Estado,
  type OpcaoDeDia,
  type Previa,
} from '@app-corrida/rules-engine';

import * as textos from '../../textos';
import { acharTreino } from './consultas';

export type OpcaoDeMudar =
  'fazerHoje' | 'outroDia' | 'naoVouFazer' | 'semanaMaisLeve' | 'mudarData' | 'outrasRespostas';

export interface LinhaDeOpcao {
  readonly opcao: OpcaoDeMudar;
  readonly nome: string;
  readonly apoio: string;
  /** Sem toque: o apoio diz o motivo. */
  readonly inativa: boolean;
}

export interface FolhaDeOpcoes {
  readonly titulo: string;
  readonly subtitulo: string | null;
  readonly opcoes: readonly LinhaDeOpcao[];
  readonly nota: string | null;
}

function caminhaNaSemana({ plano }: Estado, hoje: DataISO): boolean {
  return plano !== null && (semanaDoDia(plano, hoje)?.etapa ?? null) !== null;
}

function opcaoDaSemanaMaisLeve(estado: Estado, hoje: DataISO): LinhaDeOpcao {
  const recusa = recusaDaSemanaMaisLeve(estado, hoje);
  return {
    opcao: 'semanaMaisLeve',
    nome: 'Deixar a semana mais leve',
    apoio: recusa
      ? textos.textoDaRecusa(recusa)
      : caminhaNaSemana(estado, hoje)
        ? 'As corridas até domingo voltam uma etapa.'
        : 'As corridas até domingo ficam 30% menores.',
    inativa: recusa !== null,
  };
}

/** "Mudar treino", no Hoje e no detalhe. Nula se o treino não muda mais. */
export function montarMudarTreino(
  estado: Estado,
  contexto: Contexto,
  id: string,
): FolhaDeOpcoes | null {
  const { hoje } = contexto;
  const achado = acharTreino(estado, id);
  if (!achado || achado.plano !== estado.plano || achado.treino.situacao !== 'previsto')
    return null;
  const { treino } = achado;
  const folha = {
    titulo: 'Mudar treino',
    subtitulo: `${textos.nomeDoTreino(treino)}, ${textos.diaEmFrase(treino.data, hoje)}`,
    nota: null,
  };
  if (treino.tipo === 'objetivo') {
    const mudarData: LinhaDeOpcao = {
      opcao: 'mudarData',
      nome: 'Mudar a data do objetivo',
      apoio: 'O plano é refeito até a data nova.',
      inativa: false,
    };
    return { ...folha, opcoes: [mudarData] };
  }

  const opcoes: LinhaDeOpcao[] = [];
  if (treino.data > hoje && hoje >= achado.plano.respostas.inicio) {
    const previa = prever(estado, { tipo: 'mover', treinoId: id, para: hoje }, contexto);
    opcoes.push({
      opcao: 'fazerHoje',
      nome: 'Fazer hoje',
      apoio: previa.ok
        ? textos.apoioDeFazerHoje(previa.valor.descricao, treino.data, hoje)
        : textos.recusaDeFazerHoje(previa.erro, treino),
      inativa: !previa.ok,
    });
  }
  opcoes.push({
    opcao: 'outroDia',
    nome: 'Fazer em outro dia',
    apoio: 'Você escolhe o dia e vê o que muda.',
    inativa: false,
  });
  if (treino.data >= hoje) {
    opcoes.push({
      opcao: 'naoVouFazer',
      nome: 'Não vou fazer',
      apoio: 'Não precisa compensar depois.',
      inativa: false,
    });
  }
  const naSemana = semanaDoDia(estado.plano, hoje) === semanaDoDia(estado.plano, treino.data);
  if (textos.ehCorrida(treino.tipo) && naSemana && treino.data >= hoje) {
    opcoes.push(opcaoDaSemanaMaisLeve(estado, hoje));
  }
  return { ...folha, opcoes };
}

/** O botão "Mudar o plano" da aba Plano. */
export function montarMudarPlano(estado: Estado, { hoje }: Contexto): FolhaDeOpcoes | null {
  if (!estado.plano) return null;
  const opcoes: LinhaDeOpcao[] = [
    opcaoDaSemanaMaisLeve(estado, hoje),
    {
      opcao: 'outrasRespostas',
      nome: 'Mudar outras respostas',
      apoio: 'Objetivo, nível, corridas por semana e atividades.',
      inativa: false,
    },
  ];
  if (estado.plano.respostas.dataDoObjetivo !== null) {
    opcoes.unshift({
      opcao: 'mudarData',
      nome: 'Mudar a data do objetivo',
      apoio: textos.SEMANA_ATUAL_NAO_MUDA,
      inativa: false,
    });
  }
  return {
    titulo: 'Mudar o plano',
    subtitulo: null,
    opcoes,
    nota: 'Para mudar um treino só, toque nele e em Mudar treino.',
  };
}

/** Para o seletor de "Mudar a data": a data de agora e até onde ela pode ir. Nula sem data. */
export function montarMudarData({ plano }: Estado, { hoje }: Contexto) {
  const data = plano?.respostas.dataDoObjetivo;
  if (!plano || !data) return null;
  const { min, max } = limitesParaMudarAData(plano, hoje);
  return {
    data,
    min,
    max,
    escrever: (nova: DataISO) => textos.maiuscula(textos.dataCompleta(nova, hoje)),
  };
}

// --- Fazer em outro dia --------------------------------------------------------------------------

export interface LinhaDeDia {
  readonly data: DataISO;
  readonly dia: { readonly nome: string; readonly numero: number };
  readonly nome: string;
  /** "Mexe em outros treinos". */
  readonly apoio: string | null;
  readonly inativa: boolean;
  readonly rotuloDeAcessibilidade: string;
}

export interface GrupoDeDias {
  readonly titulo: 'Esta semana' | 'Semana que vem';
  readonly dias: readonly LinhaDeDia[];
}

export function montarDias(estado: Estado, contexto: Contexto, id: string): GrupoDeDias[] {
  const treino = acharTreino(estado, id)?.treino;
  if (!treino) return [];
  const { hoje } = contexto;
  const linha = (opcao: OpcaoDeDia): LinhaDeDia => {
    const nome = textos.textoDaOpcaoDeDia(opcao, treino);
    const apoio = opcao.recusa === null && opcao.mexeEmOutros ? textos.MEXE_EM_OUTROS : null;
    const dia = textos.maiuscula(textos.dataCompleta(opcao.data, hoje));
    return {
      data: opcao.data,
      dia: {
        nome: textos.maiuscula(textos.diaCurto(opcao.data)),
        numero: textos.numeroDoDia(opcao.data),
      },
      nome,
      apoio,
      inativa: opcao.recusa !== null,
      rotuloDeAcessibilidade: textos.falar([dia, nome, apoio].filter(Boolean).join('. ')),
    };
  };
  const opcoes = opcoesDeDia(estado, id, contexto);
  const grupo = (titulo: GrupoDeDias['titulo'], queVem: boolean): GrupoDeDias => ({
    titulo,
    dias: opcoes.filter(({ semanaQueVem }) => semanaQueVem === queVem).map(linha),
  });
  return [grupo('Esta semana', false), grupo('Semana que vem', true)].filter(
    ({ dias }) => dias.length > 0,
  );
}

// --- Não vou fazer -------------------------------------------------------------------------------

/**
 * "Não vou fazer" e o "Não fiz" de um pendente. Se o treino puxado ainda cabe na semana, `encaixar`
 * é a prévia de passá-lo para o lugar de um leve (RN-43); senão, é nula.
 */
export interface FolhaDeNaoFazer {
  readonly titulo: string;
  readonly texto: string;
  readonly encaixar: Previa | null;
  /** "Passar para sexta" ou "Tirar este treino". */
  readonly botao: string;
  /** "Seguir sem esse treino" ou "Cancelar". */
  readonly outroBotao: string;
}

export function montarNaoVouFazer(
  estado: Estado,
  contexto: Contexto,
  id: string,
): FolhaDeNaoFazer | null {
  const treino = acharTreino(estado, id)?.treino;
  if (!treino) return null;
  const { hoje } = contexto;
  const encaixe = prever(estado, { tipo: 'tirar', treinoId: id, encaixar: true }, contexto);
  if (encaixe.ok && encaixe.valor.descricao.tipo === 'encaixar') {
    const { para, noLugarDe } = encaixe.valor.descricao;
    return {
      titulo: `Dá para encaixar ${textos.noDia(para, hoje)}`,
      texto: `${textos.nomeDoTreino(treino)} entra no lugar de ${textos.treinoNaFrase(noLugarDe)}. Nenhuma corrida cresce para compensar.`,
      encaixar: encaixe.valor,
      botao: textos.botaoDaMudanca(encaixe.valor.descricao, hoje),
      outroBotao: 'Seguir sem esse treino',
    };
  }
  return {
    titulo: `Tirar ${textos.treinoNaFrase(treino)} de ${textos.diaEmFrase(treino.data, hoje)}?`,
    texto: 'Tudo bem. Nenhum outro treino muda, e não precisa compensar.',
    encaixar: null,
    botao: 'Tirar este treino',
    outroBotao: 'Cancelar',
  };
}

/** Título e texto da folha "Semana mais leve"; os dias vêm da prévia. */
export function textoDaSemanaMaisLeve(
  estado: Estado,
  { hoje }: Contexto,
): { readonly titulo: string; readonly texto: string } {
  return {
    titulo: 'Deixar a semana mais leve?',
    texto: caminhaNaSemana(estado, hoje)
      ? 'De hoje a domingo, você volta uma etapa. Os dias não mudam.'
      : 'De hoje a domingo, as corridas ficam 30% menores e sem treino forte. Os dias não mudam.',
  };
}
