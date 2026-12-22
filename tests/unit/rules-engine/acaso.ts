// Uma pessoa imprevisível: abre o app quando quer, marca, desmarca, move, tira, alivia, muda a data
// e o plano, e desfaz. Depois de cada passo, o estado é conferido contra as regras.
import { isDeepStrictEqual } from 'node:util';

import {
  abrirODia,
  aplicar,
  classificarMudanca,
  completarRespostas,
  dataValida,
  desfazer,
  desmarcar,
  diasEntre,
  lerEstado,
  limitesParaMudarAData,
  marcarFeito,
  marcarNaoFeito,
  momentoDoPlano,
  mudarRespostas,
  opcoesDeDia,
  prever,
  recusaDeDesfazer,
  respostasParaMudar,
  riscosEmVigor,
  somarDias,
  voltarParaOPlano,
  type DataISO,
  type Estado,
  type Pedido,
  type RespostasParciais,
  type Treino,
} from '@app-corrida/rules-engine';

import { em, planoDe, type Sorteio } from './apoio';
import { ehCorrida, problemasDoTreino, sortearRespostas } from './invariantes';

const treinosDe = (estado: Estado): Treino[] =>
  [...estado.anteriores, ...(estado.plano ? [estado.plano] : [])].flatMap(({ semanas }) =>
    semanas.flatMap(({ treinos }) => treinos ?? []),
  );

const PERNA = ['inferiores', 'ciclismo', 'funcional', 'esporteComBola'];
const LEVES = ['leve', 'corridaECaminhada'];
const puxado = (treino: Treino) => ehCorrida(treino) && !LEVES.includes(treino.tipo);

/** O que nenhum estado pode ter, por mais que se mexa nele. */
export function problemasDoEstado(estado: Estado, hoje: DataISO): string[] {
  const erros: string[] = [];
  const { plano } = estado;
  if (!plano) return erros;
  const { inicio, dataDoObjetivo } = plano.respostas;
  const doPlano = plano.semanas.flatMap(({ treinos }) => treinos ?? []);
  const ativos = treinosDe(estado).filter(({ situacao }) => situacao !== 'naoFeito');
  const ids = treinosDe(estado).map(({ id }) => id);
  if (new Set(ids).size !== ids.length) erros.push('id repetido');

  for (const data of new Set(ativos.map((treino) => treino.data))) {
    const noDia = ativos.filter((treino) => treino.data === data);
    if (noDia.filter(ehCorrida).length > 1) erros.push(`3: duas corridas em ${data}`);
    if (noDia.length > 2) erros.push(`3: dia cheio em ${data}`);
    if (new Set(noDia.map(({ tipo }) => tipo)).size < noDia.length) erros.push(`3: repetido`);
  }
  for (const { data, tipo } of doPlano) {
    if (data < inicio || (dataDoObjetivo && data > dataDoObjetivo)) erros.push(`2: fora ${data}`);
    if (tipo === 'objetivo' && data !== dataDoObjetivo) erros.push(`2: objetivo em ${data}`);
  }
  const daUltima = plano.semanas.at(-1)!;
  if (dataDoObjetivo && daUltima.treinos) {
    if (!daUltima.treinos.some(({ tipo }) => tipo === 'objetivo')) erros.push('2: sem objetivo');
  }
  erros.push(...doPlano.flatMap(problemasDoTreino));

  // Item 4: puxado seguido e perna na véspera só com aviso.
  const riscos = riscosEmVigor(plano, hoje);
  const comRK6 = riscos.some(({ codigo }) => codigo === 'RK-6');
  const futuros = doPlano.filter(({ situacao }) => situacao !== 'naoFeito');
  for (const treino of futuros.filter((t) => puxado(t) && t.data >= hoje)) {
    const vespera = futuros.filter(({ data }) => data === somarDias(treino.data, -1));
    const avisado = (motivo: string, dia: DataISO) =>
      riscos.some((r) =>
        r.motivo === 'puxadosSeguidos' && motivo === r.motivo
          ? r.dias[0] === dia
          : r.motivo === 'pernaNaVespera' && motivo === r.motivo && r.data === dia,
      );
    const dia = somarDias(treino.data, -1);
    if (vespera.some(puxado) && !avisado('puxadosSeguidos', dia)) erros.push(`4: seguidos ${dia}`);
    if (vespera.some(({ tipo }) => PERNA.includes(tipo)) && !comRK6) {
      if (!avisado('pernaNaVespera', dia)) erros.push(`4: perna na véspera ${dia}`);
    }
  }
  return erros;
}

function mudouOPassado(antes: Estado, depois: Estado, hoje: DataISO, livre?: string): string[] {
  const agora = new Map(treinosDe(depois).map((treino) => [treino.id, treino]));
  return treinosDe(antes)
    .filter(({ data, situacao, id }) => (data < hoje || situacao === 'feito') && id !== livre)
    .filter((treino) => !isDeepStrictEqual(agora.get(treino.id), treino))
    .map(({ id, data }) => `7: mexeu em ${id}, de ${data}`);
}

export interface Resumo {
  readonly erros: string[];
  readonly acoes: Map<string, number>;
}

/** Vive `passos` ações e para no primeiro problema, com a história para reproduzir. */
export function viverAoAcaso(s: Sorteio, inicial: Estado, comeco: DataISO, passos: number): Resumo {
  let estado = inicial;
  let hoje = comeco;
  const historia: string[] = [];
  const acoes = new Map<string, number>();
  const falhar = (erros: string[]): Resumo => ({
    erros: erros.map((erro) => `${erro} | hoje ${hoje} | ${historia.slice(-6).join(' > ')}`),
    acoes,
  });

  const trocar = (nome: string, novo: Estado, livre?: string): string[] => {
    historia.push(`${hoje.slice(5)} ${nome}`);
    acoes.set(nome.split(' ')[0]!, (acoes.get(nome.split(' ')[0]!) ?? 0) + 1);
    const erros = [
      ...mudouOPassado(estado, novo, hoje, livre),
      ...problemasDoEstado(novo, hoje),
      ...(abrirODia(novo, em(hoje, '20:00')) === novo ? [] : ['abrir de novo mudou algo']),
    ];
    // Gravar e ler custa caro: uma vez a cada 4 passos basta.
    if (historia.length % 4 === 0) {
      const lido = lerEstado(JSON.stringify(novo));
      if (!lido.ok) erros.push(`não leu: ${lido.erro}`);
      else if (abrirODia(lido.valor, em(hoje, '21:00')) !== lido.valor) {
        erros.push('abrir depois de ler mudou algo');
      }
    }
    estado = novo;
    return erros;
  };

  const pedir = (pedido: Pedido): string[] => {
    const antes = JSON.stringify(estado);
    const previa = prever(estado, pedido, em(hoje));
    if (JSON.stringify(estado) !== antes) return ['prever mudou o estado'];
    if (!previa.ok) {
      return previa.erro === 'incoerente' ? [`incoerente em ${pedido.tipo}`] : [];
    }
    const novo = aplicar(estado, previa.valor, em(hoje));
    if (!novo.ok) return [`não aplicou ${pedido.tipo}: ${novo.erro}`];
    // CA-28: desfazer logo depois devolve o mesmo plano.
    const volta = desfazer(novo.valor, em(hoje));
    if (!volta.ok) return [`não desfez ${pedido.tipo}: ${volta.erro}`];
    if (!isDeepStrictEqual(volta.valor.plano, estado.plano)) {
      return [`desfazer ${pedido.tipo} não voltou ao que era`];
    }
    const id = 'treinoId' in pedido ? pedido.treinoId : undefined;
    return trocar(`${pedido.tipo} ${id ?? ''}`, novo.valor, id);
  };

  const umTreino = (serve: (treino: Treino) => boolean): Treino | null => {
    const lista = treinosDe(estado).filter(serve);
    return lista.length > 0 ? s.um(lista) : null;
  };

  const agir = (): string[] => {
    const acao = s.inteiro(1, 100);
    if (acao <= 30) {
      hoje = somarDias(hoje, s.chance(0.08) ? s.inteiro(5, 40) : s.inteiro(1, 3));
      return trocar('abrir', abrirODia(estado, em(hoje)));
    }
    if (acao <= 58) {
      const recente = ({ data }: Treino) => data <= hoje && diasEntre(data, hoje) <= 12;
      const treino = umTreino(recente);
      if (!treino) return [];
      const marcar = s.chance(0.7) ? marcarFeito : s.chance(0.7) ? marcarNaoFeito : desmarcar;
      const novo = marcar(estado, treino.id, em(hoje));
      return novo.ok ? trocar(marcar.name, novo.valor, treino.id) : [];
    }
    if (acao <= 74) {
      const treino = umTreino(
        ({ situacao, data }) => situacao === 'previsto' && data >= somarDias(hoje, -7),
      );
      const dias = treino ? opcoesDeDia(estado, treino.id, em(hoje)) : [];
      const livres = dias.filter(({ acao: tipo }) => tipo !== 'indisponivel');
      return livres.length > 0
        ? pedir({ tipo: 'mover', treinoId: treino!.id, para: s.um(livres).data })
        : [];
    }
    if (acao <= 84) {
      const treino = umTreino(
        ({ situacao, data }) => situacao === 'previsto' && data >= somarDias(hoje, -5),
      );
      return treino ? pedir({ tipo: 'tirar', treinoId: treino.id, encaixar: s.chance(0.6) }) : [];
    }
    if (acao <= 88) return pedir({ tipo: 'semanaMaisLeve' });
    if (acao <= 91) {
      const { min, max } = limitesParaMudarAData(estado.plano!, hoje);
      const folga = Math.max(0, Math.min(diasEntre(min, max), s.chance(0.5) ? 14 : 200));
      return pedir({ tipo: 'mudarData', data: somarDias(min, s.inteiro(0, folga)) });
    }
    if (acao <= 94) return planoNovo();
    if (acao <= 97) {
      if (recusaDeDesfazer(estado, hoje) !== null) return [];
      const livre = estado.mudancas[0]!.naoFeito ?? undefined;
      const novo = desfazer(estado, em(hoje));
      return novo.ok ? trocar('desfazer', novo.valor, livre) : [];
    }
    const tirado = umTreino(({ situacao, data }) => situacao === 'naoFeito' && data >= hoje);
    const novo = tirado && voltarParaOPlano(estado, tirado.id, em(hoje));
    return novo?.ok ? trocar('voltar', novo.valor, tirado!.id) : [];
  };

  const planoNovo = (): string[] => {
    const atuais = respostasParaMudar(estado, hoje)!;
    if (classificarMudanca(estado, atuais, hoje) !== 'nada') return ['classificou sem mudança'];
    const outras = sortearRespostas(s, hoje);
    const campo = s.um(['corridasPorSemana', 'idade', 'atividades'] as const);
    const mudanca: RespostasParciais = s.chance(0.6)
      ? { [campo]: outras[campo] }
      : { ...outras, inicio: atuais.inicio! };
    const completas = completarRespostas(mudarRespostas(atuais, mudanca), hoje);
    if (!completas.ok) return [];
    return pedir({ tipo: 'planoNovo', plano: planoDe(completas.valor) });
  };

  for (let i = 0; i < passos; i++) {
    if (momentoDoPlano(estado, hoje) === 'concluido') break;
    if (!dataValida(hoje)) break;
    const erros = agir();
    if (erros.length > 0) return falhar(erros);
  }
  return { erros: [], acoes };
}
