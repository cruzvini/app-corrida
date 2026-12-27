// O detalhe de um treino (2-ux.md, "Detalhe do treino").
import {
  diasDe,
  planoConcluido,
  prepararParaORelogio,
  prever,
  rotuloDaSemana,
  situacaoDoTreino,
  somarDias,
  voltarParaOPlano,
  type Contexto,
  type Estado,
  type Treino,
} from '@app-corrida/rules-engine';

import type { Atividade, Situacao, Trecho } from '../../componentes/tipos';
import * as textos from '../../textos';
import { acharTreino } from './consultas';
import { atividadeDoTreino, situacaoNaTela, trechosDoTreino } from './desenho';
import { podeDesmarcar, registroDaTela, type RegistroDaTela } from './registro';

/** Os botões do rodapé, na ordem. O primeiro é o principal. */
export type AcaoDoDetalhe =
  'marcar' | 'mudar' | 'fiz' | 'naoFiz' | 'outroDia' | 'desmarcar' | 'voltarParaOPlano';

export const TEXTO_DO_BOTAO: Readonly<Record<AcaoDoDetalhe, string>> = {
  marcar: 'Marcar como feito',
  mudar: 'Mudar treino',
  fiz: 'Fiz',
  naoFiz: 'Não fiz',
  outroDia: 'Fazer em outro dia',
  desmarcar: 'Desmarcar',
  voltarParaOPlano: 'Voltar para o plano',
};

export interface TelaDetalhe {
  readonly id: string;
  /** "Intervalado". */
  readonly titulo: string;
  /** "Intervalado, sem resposta": no leitor de tela, a situação vem com o nome (RN-111). */
  readonly rotuloDoTitulo: string;
  /** "Quarta, 6 jan. Semana 3 de 10, fase de base". */
  readonly subtitulo: string;
  readonly situacao: Situacao;
  readonly apoioDaSituacao: string | null;
  readonly medida: textos.MedidaDoTreino | null;
  readonly apoio: string | null;
  /** O que a linha desenha em outra atividade (ADR 0265). Nula em corrida. */
  readonly atividade: Atividade | null;
  /** "Como foi?". Nulo onde a seção não existe: previsto ou sem resposta, sem comentário. */
  readonly registro: RegistroDaTela | null;
  /** Vazios em outra atividade. */
  readonly trechos: readonly Trecho[];
  readonly blocos: readonly textos.LinhaNoDetalhe[];
  /** Embaixo dos blocos. Nula em treino sem zona, de antes da entrega 002. */
  readonly zona: string | null;
  /** "Adicionar pace aos treinos": corrida que ainda vem, sem tempo recente informado. */
  readonly ofereceOPace: boolean;
  /** Nulo em corrida com os blocos de antes da entrega 002: a seção não existe. */
  readonly comoFazer: string | null;
  /** A seção "Apple Watch". Nula se o treino não dá para levar; esconder fora do iPhone é da tela. */
  readonly relogio: textos.TextoDoRelogio | null;
  /** "Veio de quarta. Era limiar 8 km." com "Ver mudança". */
  readonly nota: { readonly texto: string; readonly mudancaId: string | null } | null;
  readonly acoes: readonly AcaoDoDetalhe[];
  readonly rotuloDeMudar: string;
}

const DIAS_PARA_ENCAIXAR = 7;

/** Há algum dia daqui em diante que aceite o treino? Para no primeiro, sem montar a lista toda. */
function aindaCabe(estado: Estado, treinoId: string, contexto: Contexto): boolean {
  const { hoje } = contexto;
  for (const para of diasDe(hoje, somarDias(hoje, DIAS_PARA_ENCAIXAR))) {
    const previa = prever(estado, { tipo: 'mover', treinoId, para }, contexto);
    if (previa.ok) return true;
    if (previa.erro === 'foraDoPrazo' || previa.erro === 'planoConcluido') return false;
  }
  return false;
}

function acoesDo(
  estado: Estado,
  treino: Treino,
  contexto: Contexto,
  doPlanoAtual: boolean,
): AcaoDoDetalhe[] {
  const { hoje } = contexto;
  switch (situacaoDoTreino(treino, hoje)) {
    case 'feito':
      return ['desmarcar'];
    case 'pendente':
      return doPlanoAtual && aindaCabe(estado, treino.id, contexto)
        ? ['fiz', 'naoFiz', 'outroDia']
        : ['fiz', 'naoFiz'];
    case 'naoFeito': {
      const acoes: AcaoDoDetalhe[] = treino.data <= hoje ? ['marcar'] : [];
      if (podeDesmarcar(treino, hoje)) return [...acoes, 'desmarcar'];
      return voltarParaOPlano(estado, treino.id, contexto).ok
        ? [...acoes, 'voltarParaOPlano']
        : acoes;
    }
    case 'previsto': {
      const acoes: AcaoDoDetalhe[] = treino.data === hoje ? ['marcar'] : [];
      return doPlanoAtual ? [...acoes, 'mudar'] : acoes;
    }
  }
}

function notaDo(estado: Estado, treino: Treino, hoje: string): TelaDetalhe['nota'] {
  const texto = [textos.notaDeOnde(treino, hoje), textos.notaDoQueEra(treino)]
    .filter(Boolean)
    .join(' ');
  if (!texto) return null;
  const mudanca = estado.mudancas.find(
    ({ treinos, naoFeito, desfeitaEm }) =>
      desfeitaEm === null && (treinos.includes(treino.id) || naoFeito === treino.id),
  );
  return { texto, mudancaId: mudanca?.id ?? null };
}

function relogioDo(
  estado: Estado,
  treino: Treino,
  contexto: Contexto,
): textos.TextoDoRelogio | null {
  const pronto = prepararParaORelogio(estado, treino.id, contexto);
  if (!pronto.ok) return null;
  // Treino que só mudou de dia não tem a nota "Era": a cópia antiga ainda serve (UX-27).
  return textos.textoDoRelogio(treino, pronto.valor.alertas, textos.notaDoQueEra(treino) !== null);
}

/** Nula se o treino não existe mais: outra mudança o tirou, e a tela deve voltar. */
export function montarDetalhe(estado: Estado, contexto: Contexto, id: string): TelaDetalhe | null {
  const achado = acharTreino(estado, id);
  if (!achado) return null;
  const { treino, plano } = achado;
  const { hoje } = contexto;
  const situacao = situacaoDoTreino(treino, hoje);
  const semana = rotuloDaSemana(plano, treino.data);
  const mudaPlano = plano === estado.plano && !planoConcluido(plano, hoje);
  const ehObjetivoFeito = treino.tipo === 'objetivo' && situacao === 'feito';
  const titulo = textos.NOME_DO_TIPO[treino.tipo];
  return {
    id,
    titulo,
    rotuloDoTitulo: `${titulo}, ${textos.NOME_DA_SITUACAO[situacao].toLocaleLowerCase('pt-BR')}`,
    subtitulo: textos.juntar([
      textos.maiuscula(textos.dataCompleta(treino.data, hoje)),
      // No trecho de um plano que já foi trocado, "semana 3 de 10" não quer dizer mais nada.
      plano === estado.plano && semana && textos.rotuloEmTexto(semana),
    ]),
    situacao: situacaoNaTela(treino, hoje),
    apoioDaSituacao: ehObjetivoFeito
      ? textos.chegouAoObjetivo(treino.distanciaKm ?? 0)
      : textos.apoioDaSituacao(situacao, treino.data > hoje),
    medida: textos.medidaDoTreino(treino),
    apoio: textos.apoioDaMedida(treino),
    atividade: atividadeDoTreino(treino),
    registro: registroDaTela(estado, treino, hoje),
    trechos: trechosDoTreino(treino),
    blocos: textos.linhasNoDetalhe(treino),
    zona: textos.explicacaoDaZona(treino),
    ofereceOPace:
      mudaPlano &&
      situacao === 'previsto' &&
      textos.ehCorrida(treino.tipo) &&
      treino.tipo !== 'corridaECaminhada' &&
      plano.respostas.tempoRecente === null,
    comoFazer: textos.comoFazer(treino),
    relogio: relogioDo(estado, treino, contexto),
    nota: notaDo(estado, treino, hoje),
    acoes: acoesDo(estado, treino, contexto, mudaPlano),
    rotuloDeMudar: textos.mudarTreinoFalado(treino, hoje),
  };
}
