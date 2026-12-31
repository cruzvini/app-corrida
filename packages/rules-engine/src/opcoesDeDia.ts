// Lista de dias de "Fazer em outro dia" (RN-44).
import { diasDe, domingoDe, maiorData, menorData, segundaDe, somarDias } from './datas';
import { REPLANEJAR } from './parametros';
import { planoAtivo } from './simulacao';
import { conferir, riscosNovos, simular } from './simular';
import { ativo, resumoDe, treinosDoPlano } from './treinos';
import type { Contexto, Descricao, Estado, OpcaoDeDia, Treino, TreinoNoDia } from './tipos';

const ACAO: Readonly<Partial<Record<Descricao['tipo'], OpcaoDeDia['acao']>>> = {
  mover: 'livre',
  trocar: 'troca',
  encaixar: 'noLugarDe',
};

function noDiaDe({ situacao, ...treino }: Treino): TreinoNoDia {
  return { ...resumoDe(treino), situacao };
}

/** Os dias de "Fazer em outro dia", com o que acontece em cada um. Vazio se o treino não muda. */
export function opcoesDeDia(estado: Estado, treinoId: string, { hoje }: Contexto): OpcaoDeDia[] {
  const vigente = planoAtivo(estado, hoje);
  if (!vigente.ok) return [];
  const plano = vigente.valor;
  const treinos = treinosDoPlano(plano);
  const treino = treinos.find(({ id }) => id === treinoId);
  if (!treino || treino.situacao !== 'previsto' || treino.tipo === 'objetivo') return [];

  const detalhadas = plano.semanas.filter((semana) => semana.treinos !== null);
  const ultimo = menorData(
    somarDias(treino.data, REPLANEJAR.diasParaMover),
    domingoDe(detalhadas.at(-1)!.inicio),
  );
  return diasDe(maiorData(hoje, plano.respostas.inicio), ultimo)
    .filter((data) => data !== treino.data)
    .map((data): OpcaoDeDia => {
      const resposta = simular(estado, { tipo: 'mover', treinoId, para: data }, hoje);
      const conferida = resposta.ok ? conferir(estado, resposta.valor, hoje) : resposta;
      const comum = {
        data,
        semanaQueVem: segundaDe(data) > segundaDe(hoje),
        noDia: treinos.filter((outro) => outro.data === data && ativo(outro)).map(noDiaDe),
      };
      if (!conferida.ok) {
        return {
          ...comum,
          acao: 'indisponivel',
          com: null,
          recusa: conferida.erro,
          mexeEmOutros: false,
          riscos: [],
        };
      }
      const { descricao, ajustes } = conferida.valor;
      return {
        ...comum,
        acao: ACAO[descricao.tipo]!,
        com:
          descricao.tipo === 'trocar'
            ? descricao.com
            : descricao.tipo === 'encaixar'
              ? descricao.noLugarDe
              : null,
        recusa: null,
        mexeEmOutros: ajustes.length > 0,
        riscos: riscosNovos(estado, conferida.valor, hoje).filter(
          ({ codigo }) => codigo === 'RK-7',
        ),
      };
    });
}
