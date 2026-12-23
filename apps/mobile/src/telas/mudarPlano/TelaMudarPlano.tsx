// "Mudar o plano": as respostas preenchidas, o que muda e a confirmação (RN-46). Nada vale até
// confirmar, e sair descarta.
import type { Previa } from '@app-corrida/rules-engine';
import { useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  anunciar,
  BlocoDeAviso,
  Botao,
  Margem,
  NavegacaoDoTopo,
  Rodape,
  Tela,
  Texto,
  vibrar,
} from '../../componentes';
import {
  montarConfirmacao,
  montarPrevia,
  montarRespostasDoPlano,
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
  O_DIA_VIROU,
  RESUMO,
  textoDaRecusa,
} from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { DialogoDoApp } from '../comum/DialogoDoApp';
import { LinhasDoPlano } from '../comum/LinhasDoPlano';
import { ConteudoDaPrevia } from '../folhas/ConteudoDaPrevia';
import { useNavegar } from '../navegacao';
import { LinhasDoResumo } from '../setup/LinhasDoResumo';
import { PassoDoSetup, type PassoDePerguntas } from '../setup/PassoDoSetup';
import { useDemora } from '../setup/ResumoDoSetup';
import { usePercurso } from '../setup/usePercurso';

export function TelaMudarPlano() {
  const { edicao } = useRetrato();
  const { comecarEdicao, descartarEdicao } = useAcoes();
  // Confirmar encerra a edição antes de a tela sair: até lá, ela continua desenhada.
  const [ultima, setUltima] = useState(edicao);
  if (edicao && edicao !== ultima) setUltima(edicao);
  // Aberta direto pelo endereço, na web, ninguém começou a edição.
  const falta = ultima === null;
  useEffect(() => {
    if (falta) comecarEdicao();
  }, [falta, comecarEdicao]);
  useEffect(() => descartarEdicao, [descartarEdicao]);
  return ultima && <MudarPlano edicao={ultima} />;
}

function MudarPlano({ edicao }: { edicao: Edicao }) {
  const { origem } = useLocalSearchParams<{ origem?: string }>();
  const { estado, contexto, montando } = useRetrato();
  const { editar, trocarEdicao, preverEdicao, aplicar, lerRetrato } = useAcoes();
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

  const confirmar = async (escolhida: Previa) => {
    const resposta = aplicar(escolhida);
    if (resposta.ok) {
      vibrar.sucesso();
      const agora = lerRetrato();
      const confirmacao = montarConfirmacao(agora.estado, agora.contexto, resposta.valor);
      if (confirmacao) anunciar(confirmacao.texto);
      liberar(irParaOHoje);
    } else if (resposta.erro === 'previaVencida') {
      await verOQueMuda();
      setAviso({ texto: O_DIA_VIROU });
    } else if (resposta.erro !== 'repetido') {
      setAviso({ texto: textoDaRecusa(resposta.erro) });
    }
  };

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

/** A falha tem título e texto; os outros avisos são uma frase. */
type Aviso = { readonly falha: true } | { readonly falha?: false; readonly texto: string };

function BlocoDoAviso({ aviso }: { aviso: Aviso | null }) {
  if (!aviso) return null;
  return aviso.falha ? (
    <BlocoDeAviso {...FALHA_AO_MONTAR} testID="falha-ao-montar" />
  ) : (
    <BlocoDeAviso texto={aviso.texto} testID="recado" />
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

type PropsDaPrevia = {
  previa: Previa;
  aviso: Aviso | null;
  aoVoltar: () => void;
  aoConfirmar: () => void;
};

function OQueMuda({ previa, aviso, aoVoltar, aoConfirmar }: PropsDaPrevia) {
  const { estado } = useRetrato();
  const folha = useMemo(() => montarPrevia(estado, previa), [estado, previa]);
  return (
    <Tela
      testID="tela-o-que-muda"
      topo={<NavegacaoDoTopo voltar={{ rotulo: BOTOES.voltar, aoTocar: aoVoltar }} />}
      rodape={
        <Rodape>
          <BlocoDoAviso aviso={aviso} />
          <Botao rotulo={folha.botao} testID="confirmar" aoTocar={aoConfirmar} />
          <Botao rotulo={BOTOES.cancelar} variante="secundario" aoTocar={aoVoltar} />
        </Rodape>
      }
    >
      <Margem style={estilos.titulo}>
        <Texto estilo="titulo" cabecalho>
          {MUDAR_O_PLANO.oQueMuda}
        </Texto>
        {folha.apoio && (
          <Texto estilo="apoio" cor="textoSecundario">
            {folha.apoio}
          </Texto>
        )}
        {folha.recuperacao && (
          <Texto estilo="apoio" cor="textoSecundario">
            {folha.recuperacao}
          </Texto>
        )}
      </Margem>
      <LinhasDoPlano linhas={folha.linhasDoPlano} />
      <ConteudoDaPrevia folha={folha} />
    </Tela>
  );
}

/**
 * Sair pelo voltar da tela, pelo gesto do iPhone ou pelo botão do Android: primeiro volta um passo;
 * depois, se algo mudou, pergunta antes de descartar.
 */
function useSaida({
  temPassos,
  mudou,
  voltarUmPasso,
  sair,
}: {
  temPassos: boolean;
  mudou: boolean;
  voltarUmPasso: () => void;
  sair: () => void;
}) {
  const [aberto, setAberto] = useState(false);
  /** O que fazer depois que a tela deixar de segurar a saída. */
  const [depois, setDepois] = useState<{ readonly ir: () => void } | null>(null);
  usePreventRemove(depois === null && (temPassos || mudou), () => {
    if (temPassos) voltarUmPasso();
    else setAberto(true);
  });
  useEffect(() => depois?.ir(), [depois]);
  return {
    perguntar: () => {
      if (temPassos) voltarUmPasso();
      else if (mudou) setAberto(true);
      else sair();
    },
    liberar: (ir: () => void) => setDepois({ ir }),
    dialogo: (
      <DialogoDoApp
        qual="descartar"
        aberto={aberto}
        aoCancelar={() => setAberto(false)}
        aoConfirmar={() => {
          setAberto(false);
          setDepois({ ir: sair });
        }}
      />
    ),
  };
}

const estilos = StyleSheet.create({
  titulo: { marginTop: 6, marginBottom: espaco[3], gap: 6 },
});
