// "Mudar o plano" (RN-78 a RN-81, ADR 0261): uma tela com tudo o que dá para mudar, a resposta que a
// pessoa tocou e a prévia, que é o único botão que muda o plano. Voltar guarda; sair com algo mudado
// pergunta.
import type { Previa, RespostasParciais } from '@app-corrida/rules-engine';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';

import { anunciar, NavegacaoDoTopo, Tela, Margem, Texto } from '../../componentes';
import {
  assuntoDoCampo,
  metaQueFica,
  montarEfeito,
  mudouOTempo,
  notaDoTempo,
  planoTerminou,
  useAcoes,
  useRetrato,
  type Assunto,
  type Edicao,
} from '../../estado';
import { espaco } from '../../tema';
import {
  ASSUNTOS,
  BOTOES,
  lerOrigem,
  MUDAR_O_PLANO,
  nomeDaOrigem,
  RESUMO,
  textoDaRecusa,
} from '../../textos';
import { useNavegar } from '../navegacao';
import { PassoDoSetup } from '../setup/PassoDoSetup';
import { useDemora } from '../setup/ResumoDoSetup';
import type { TempoPelaMetade } from '../setup/tempoRecente';
import type { Moldura } from '../setup/tipos';
import { BlocoDoAviso, type Aviso } from './avisos';
import { useConfirmarPrevia, useEdicaoEmCurso } from './edicao';
import { chaveDaPrevia, OQueMuda } from './OQueMuda';
import { TelaObjetivo } from './TelaObjetivo';
import { TelaUnica } from './TelaUnica';
import { useSaida } from './useSaida';

type Props = {
  /** A tela do tempo recente começa por ele, e voltar dela é sair. */
  entrada?: 'tempo';
};

export function TelaMudarPlano({ entrada }: Props) {
  const edicao = useEdicaoEmCurso();
  const { estado, contexto } = useRetrato();
  const { irParaOHoje } = useNavegar();
  // O dia virou e o plano terminou, ou o endereço veio direto: o Hoje diz isso e tem o botão certo.
  const terminou = planoTerminou(estado, contexto);
  useEffect(() => {
    if (terminou) irParaOHoje();
  }, [terminou, irParaOHoje]);
  return edicao && !terminou && <MudarPlano edicao={edicao} entrada={entrada ?? null} />;
}

/** Por onde a pessoa entrou, sem passar pela tela única. Dali, voltar é sair. */
type Entrada = 'tempo' | 'corrida' | 'previa' | null;

interface Aberto {
  readonly assunto: Assunto;
  /** O campo em que abrir; com `cobrar`, mostrando o que falta. */
  readonly comecarEm: Moldura['comecarEm'];
}

const NOME_NO_VOLTAR: Readonly<Record<Assunto, string>> = {
  objetivo: ASSUNTOS.objetivo,
  datas: ASSUNTOS.datas,
  tempo: ASSUNTOS.tempo,
  semana: BOTOES.voltar,
  corrida: ASSUNTOS.corrida,
};

function MudarPlano({ edicao, entrada: dada }: { edicao: Edicao; entrada: Entrada }) {
  const origem = lerOrigem(useLocalSearchParams<{ origem?: string }>().origem);
  const { estado, contexto, montando } = useRetrato();
  const { editar, trocarEdicao, preverEdicao, assentarMeta, reporMeta, temOQueDescartar } =
    useAcoes();
  const { irParaOHoje, voltar } = useNavegar();
  const { hoje } = contexto;
  const { respostas, mudou } = edicao;

  // "Recomeçar do meu ponto de hoje" vai direto à prévia; "Corri e não marquei", à corrida (UX-47).
  const [entrada, setEntrada] = useState<Entrada>(
    () => dada ?? (edicao.semMarcar ? 'corrida' : edicao.recomecar ? 'previa' : null),
  );
  const [aberto, setAberto] = useState<Aberto | null>(() =>
    entrada === 'tempo'
      ? { assunto: 'tempo', comecarEm: null }
      : entrada === 'corrida'
        ? { assunto: 'corrida', comecarEm: { campo: 'corridaMaisLongaKm', cobrar: false } }
        : null,
  );
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  /** Tocou em "Ver o que muda" sem nada mudado. */
  const [semMudanca, setSemMudanca] = useState(false);
  /** Antes de "Tirar o tempo": voltar da prévia o devolve ao campo. */
  const [antesDeTirar, setAntesDeTirar] = useState<RespostasParciais | null>(null);
  const [digitos, setDigitos] = useState<TempoPelaMetade['valor']>(null);
  const demorou = useDemora(montando);

  const semRecados = () => {
    setAviso(null);
    setSemMudanca(false);
  };
  const abrir = (assunto: Assunto, comecarEm: Moldura['comecarEm'] = null) => {
    semRecados();
    setPrevia(null);
    // O mesmo assunto continua sendo o da entrada; outro já é passeio pela tela única.
    if (assunto !== entrada) setEntrada(null);
    setAberto({ assunto, comecarEm });
  };
  const irParaATelaUnica = () => {
    semRecados();
    setEntrada(null);
    setAntesDeTirar(null);
    setPrevia(null);
    setAberto(null);
  };

  const { perguntar, dialogo, liberar } = useSaida({
    temPassos: previa !== null ? entrada !== 'previa' : aberto !== null && entrada === null,
    mudou,
    temOQueDescartar,
    voltarUmPasso: () => {
      semRecados();
      if (previa) {
        if (antesDeTirar) trocarEdicao(antesDeTirar);
        setAntesDeTirar(null);
        setPrevia(null);
      } else {
        reporMeta();
        setAberto(null);
      }
    },
    sair: voltar,
  });

  const verOQueMuda = async (): Promise<void> => {
    semRecados();
    assentarMeta();
    const prevista = await preverEdicao();
    if (prevista.ok) {
      Keyboard.dismiss();
      setPrevia(prevista.valor);
      return;
    }
    const { erro } = prevista;
    switch (erro.tipo) {
      case 'repetido':
        return;
      case 'respostas': {
        // Uma resposta falta ou deixou de valer: abre a dela, com o que há de errado à vista.
        const { campo } = erro.erros[0]!;
        abrir(assuntoDoCampo(campo, estado, hoje), { campo, cobrar: true });
        return;
      }
      case 'falha':
        anunciar(MUDAR_O_PLANO.naoMontou.titulo);
        if (entrada === 'previa') setEntrada(null);
        setPrevia(null);
        setAviso({ tipo: 'falha' });
        return;
      case 'recusa': {
        const texto = textoDaRecusa(erro.motivo);
        anunciar(texto);
        // Com o teclado aberto, a linha acima do botão some, e o toque ficaria sem resposta.
        Keyboard.dismiss();
        setPrevia(null);
        if (erro.motivo === 'nadaMudou') setSemMudanca(true);
        else setAviso({ tipo: 'recado', texto });
      }
    }
  };

  const { salvando, confirmar } = useConfirmarPrevia({
    refazer: verOQueMuda,
    avisar: setAviso,
    // Quem veio de um treino volta a ele, que já mudou.
    sair: () => liberar(dada === 'tempo' && !origem ? voltar : irParaOHoje),
  });

  const vaiDireto = useRef(entrada === 'previa');
  useEffect(() => {
    if (vaiDireto.current) void verOQueMuda();
    vaiDireto.current = false;
    // Uma vez, ao abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const daOrigem = nomeDaOrigem(origem);
  const voltarPara = (nome: string) => ({ rotulo: nome, aoTocar: perguntar });

  if (previa) {
    return (
      <>
        <OQueMuda
          key={chaveDaPrevia(previa)}
          previa={previa}
          aviso={aviso}
          salvando={salvando}
          voltar={voltarPara(
            aberto
              ? NOME_NO_VOLTAR[aberto.assunto]
              : entrada === 'previa'
                ? daOrigem
                : MUDAR_O_PLANO.titulo,
          )}
          aoConfirmar={() => void confirmar(previa)}
          aoMudarOutra={irParaATelaUnica}
          aoVerOpcoes={(assunto) => abrir(assunto)}
        />
        {dialogo}
      </>
    );
  }

  if (entrada === 'previa') {
    return (
      <>
        <Tela testID="montando" topo={<NavegacaoDoTopo voltar={voltarPara(daOrigem)} />}>
          <Margem style={{ marginTop: espaco[1] }}>
            {demorou && <Texto estilo="titulo">{RESUMO.montando}</Texto>}
          </Margem>
        </Tela>
        {dialogo}
      </>
    );
  }

  const doEstado = montarEfeito(estado, contexto, edicao);
  const efeito = semMudanca
    ? ({ tipo: 'voltou', linha: MUDAR_O_PLANO.nadaMuda } as const)
    : doEstado;
  const rotuloDoBotao = demorou
    ? RESUMO.montando
    : aviso?.tipo === 'falha'
      ? BOTOES.tentarDeNovo
      : MUDAR_O_PLANO.verOQueMuda;

  if (!aberto) {
    return (
      <>
        <TelaUnica
          edicao={edicao}
          efeito={efeito}
          aviso={<BlocoDoAviso aviso={aviso} />}
          botao={{ rotulo: rotuloDoBotao, ocupado: montando }}
          voltar={voltarPara(daOrigem)}
          aoAbrir={abrir}
          aoVer={() => void verOQueMuda()}
          aoConcluir={() => liberar(irParaOHoje)}
        />
        {dialogo}
      </>
    );
  }

  const { assunto, comecarEm } = aberto;
  const props = {
    respostas,
    hoje,
    mudar: (mudanca: RespostasParciais) => {
      semRecados();
      editar(mudanca);
    },
    trocar: (novas: RespostasParciais) => {
      semRecados();
      setDigitos(null);
      trocarEdicao(novas);
    },
    seguir: () => void verOQueMuda(),
    moldura: {
      contagem: null,
      voltar: voltarPara(entrada === null ? MUDAR_O_PLANO.titulo : daOrigem),
      botao: rotuloDoBotao,
      ocupado: montando,
      primeiroPlano: false,
      semMarcar: entrada === 'corrida',
      efeito,
      comecarEm,
      aviso: <BlocoDoAviso aviso={aviso} />,
      notaDoTempo: notaDoTempo(estado, contexto),
      metaDoPlano: metaQueFica(estado, respostas, contexto),
      semRiscoDoTempo: !mudouOTempo(estado, respostas, contexto),
      tempoPelaMetade: { valor: digitos, guardar: setDigitos },
      assentarMeta,
      tirarTempo: () => {
        setAntesDeTirar(respostas);
        setDigitos(null);
        editar({ tempoRecente: undefined, metaSegundos: undefined });
        void verOQueMuda();
      },
    } satisfies Moldura,
  };
  const chave = `${assunto}-${comecarEm?.cobrar ?? false}`;
  return (
    <>
      {assunto === 'objetivo' ? (
        <TelaObjetivo key={chave} edicao={edicao} {...props} />
      ) : (
        <PassoDoSetup key={chave} passo={assunto} {...props} />
      )}
      {dialogo}
    </>
  );
}
