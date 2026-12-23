// "Mudar o plano": as respostas preenchidas, o que muda e a confirmação (RN-46). Nada vale até
// confirmar, e sair descarta.
import type { Previa } from '@app-corrida/rules-engine';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import { anunciar, Botao, Margem, NavegacaoDoTopo, Rodape, Tela, Texto } from '../../componentes';
import {
  montarRespostasDoPlano,
  metaQueFica,
  mudouOTempo,
  notaDoTempo,
  passoDoCampo,
  useAcoes,
  useRetrato,
  type Edicao,
} from '../../estado';
import { espaco } from '../../tema';
import {
  BOTOES,
  FALHA_AO_MONTAR,
  MUDAR_O_PLANO,
  lerOrigem,
  nomeDaOrigem,
  RESUMO,
  textoDaRecusa,
} from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { useNavegar } from '../navegacao';
import { LinhasDoResumo } from '../setup/LinhasDoResumo';
import { PassoDoSetup, type PassoDePerguntas } from '../setup/PassoDoSetup';
import { useDemora } from '../setup/ResumoDoSetup';
import { usePercurso } from '../setup/usePercurso';
import { useConfirmarPrevia, useEdicaoEmCurso } from './edicao';
import { BlocoDoAviso, chaveDaPrevia, OQueMuda, type Aviso } from './OQueMuda';
import { useSaida } from './useSaida';

export function TelaMudarPlano() {
  const edicao = useEdicaoEmCurso();
  return edicao && <MudarPlano edicao={edicao} />;
}

function MudarPlano({ edicao }: { edicao: Edicao }) {
  const { origem } = useLocalSearchParams<{ origem?: string }>();
  const { estado, contexto, montando } = useRetrato();
  const { editar, trocarEdicao, preverEdicao } = useAcoes();
  const { irParaOHoje, voltar } = useNavegar();
  const { hoje } = contexto;
  const { respostas, mudou } = edicao;

  const [previa, setPrevia] = useState<Previa | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const percurso = usePercurso({
    respostas,
    hoje,
    trocar: trocarEdicao,
    aoMudar: () => setAviso(null),
    entrada: edicao.semMarcar ? 'corrida' : null,
  });
  const { perguntar, dialogo, liberar } = useSaida({
    temPassos: previa !== null || (percurso.passo !== null && !percurso.naEntrada),
    // Na entrada de "Corri e não marquei", nada foi salvo: voltar sai sem perguntar.
    mudou: mudou && !percurso.naEntrada,
    voltarUmPasso: () => (previa ? setPrevia(null) : percurso.voltar()),
    sair: voltar,
  });

  const verOQueMuda = async () => {
    setAviso(null);
    const prevista = await preverEdicao();
    if (prevista.ok) {
      setPrevia(prevista.valor);
      return;
    }
    const { erro } = prevista;
    if (erro.tipo === 'repetido') return;
    if (erro.tipo === 'respostas') {
      // Uma resposta deixou de valer, como a data que passou: abre o passo dela.
      percurso.editar(passoDoCampo(erro.erros[0]!.campo));
      return;
    }
    const texto = erro.tipo === 'falha' ? FALHA_AO_MONTAR.titulo : textoDaRecusa(erro.motivo);
    anunciar(texto);
    setAviso(erro.tipo === 'falha' ? { falha: true } : { texto });
  };

  const confirmar = useConfirmarPrevia({
    refazer: verOQueMuda,
    avisar: (texto) => setAviso({ texto }),
    sair: () => liberar(irParaOHoje),
  });

  const voltarPara = { rotulo: BOTOES.voltar, aoTocar: perguntar };
  if (percurso.passo && percurso.passo !== 'resumo') {
    const passo: PassoDePerguntas = percurso.passo;
    return (
      <>
        <PassoDoSetup
          key={passo}
          passo={passo}
          respostas={respostas}
          hoje={hoje}
          mudar={editar}
          trocar={trocarEdicao}
          seguir={percurso.seguir}
          moldura={{
            contagem: null,
            voltar: voltarPara,
            botao: BOTOES.salvar,
            primeiroPlano: false,
            semInicio: hoje >= estado.plano!.respostas.inicio,
            semMarcar: percurso.naEntrada,
            // Passar para "Melhorar o tempo" traz para cá sem a pessoa pedir.
            precisaDeSaida: percurso.emSeguida,
            notaDoTempo: notaDoTempo(estado, contexto),
            metaDoPlano: metaQueFica(estado, respostas, contexto),
            semRiscoDoTempo: !mudouOTempo(estado, respostas, contexto),
          }}
        />
        {dialogo}
      </>
    );
  }
  return (
    <>
      {previa ? (
        <OQueMuda
          key={chaveDaPrevia(previa)}
          previa={previa}
          aviso={aviso}
          aoVoltar={perguntar}
          aoConfirmar={() => void confirmar(previa)}
        />
      ) : (
        <Respostas
          edicao={edicao}
          aviso={aviso}
          montando={montando}
          voltarPara={nomeDaOrigem(lerOrigem(origem))}
          aoVoltar={perguntar}
          aoEditar={percurso.editar}
          aoVer={() => void verOQueMuda()}
        />
      )}
      {dialogo}
    </>
  );
}

type PropsDasRespostas = {
  edicao: Edicao;
  aviso: Aviso | null;
  montando: boolean;
  voltarPara: string;
  aoVoltar: () => void;
  aoEditar: Parameters<typeof LinhasDoResumo>[0]['aoEditar'];
  aoVer: () => void;
};

function Respostas({
  edicao: { respostas, mudou, recomecar },
  aviso,
  montando,
  voltarPara,
  aoVoltar,
  aoEditar,
  aoVer,
}: PropsDasRespostas) {
  const { estado, contexto } = useRetrato();
  const demorou = useDemora(montando);
  const resumo = useMemo(
    () => montarRespostasDoPlano(estado, contexto, respostas, mudou || recomecar),
    [estado, contexto, respostas, mudou, recomecar],
  );
  return (
    <Tela
      testID="tela-mudar-plano"
      topo={
        <>
          <NavegacaoDoTopo voltar={{ rotulo: voltarPara, aoTocar: aoVoltar }} />
          <AvisoDeErro />
        </>
      }
      rodape={
        <Rodape>
          <BlocoDoAviso aviso={aviso} />
          <Botao
            testID="ver-o-que-muda"
            rotulo={
              demorou
                ? RESUMO.montando
                : aviso?.falha
                  ? FALHA_AO_MONTAR.botao
                  : MUDAR_O_PLANO.verOQueMuda
            }
            ocupado={montando}
            aoTocar={aoVer}
          />
        </Rodape>
      }
    >
      <Margem style={estilos.titulo}>
        <Texto estilo="titulo" cabecalho>
          {MUDAR_O_PLANO.titulo}
        </Texto>
        <Texto estilo="apoio" cor="textoSecundario">
          {MUDAR_O_PLANO.apoio}
        </Texto>
      </Margem>
      {resumo && <LinhasDoResumo resumo={resumo} aoEditar={aoEditar} />}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: 6, marginBottom: espaco[3], gap: 6 },
});
