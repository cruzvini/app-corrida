// A tela única de "Mudar o plano" (ADR 0261): cada resposta numa linha que se toca inteira, o que
// mudou com o valor de antes riscado e, embaixo, se o plano continua ou recomeça.
import { useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import {
  Botao,
  FolhaDeData,
  LinhaDeMudanca,
  ListaComDivisorias,
  Margem,
  NavegacaoDoTopo,
  RodapeDoEfeito,
  Tela,
  Texto,
  type Acao,
} from '../../componentes';
import {
  montarMudarOPlano,
  montarObjetivo,
  useAcoes,
  useRetrato,
  type Assunto,
  type Edicao,
  type EfeitoNaTela,
} from '../../estado';
import { espaco } from '../../tema';
import { ASSUNTOS, MUDAR_O_PLANO } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { FolhaDeMudanca, useFolhaDeMudanca } from '../folhas/FolhaDeMudanca';
import type { Moldura } from '../setup/tipos';

type Props = {
  edicao: Edicao;
  efeito: EfeitoNaTela;
  aviso: ReactNode;
  botao: { readonly rotulo: string; readonly ocupado: boolean };
  voltar: Acao;
  aoAbrir: (assunto: Assunto, comecarEm?: Moldura['comecarEm']) => void;
  aoVer: () => void;
  /** Data ou semana mais leve, confirmadas na própria folha. */
  aoConcluir: () => void;
};

export function TelaUnica({
  edicao,
  efeito,
  aviso,
  botao,
  voltar,
  aoAbrir,
  aoVer,
  aoConcluir,
}: Props) {
  const { estado, contexto } = useRetrato();
  const { editar } = useAcoes();
  const folha = useFolhaDeMudanca({ aoConcluir });
  const [folhaDaData, setFolhaDaData] = useState(false);
  const tela = montarMudarOPlano(estado, contexto, edicao);
  if (!tela) return null;
  const { tipo, linha } = efeito;
  const { data } = montarObjetivo(estado, contexto, edicao, null);
  // Sozinha, a data tem a prévia e a confirmação na folha dela. Com outra mudança, entra na edição.
  const sozinha = !edicao.mudou && !edicao.recomecar;
  return (
    <>
      <Tela
        testID="tela-mudar-plano"
        topo={
          <>
            <NavegacaoDoTopo voltar={voltar} />
            <AvisoDeErro />
          </>
        }
        rodape={
          tipo !== 'nada' && (
            <RodapeDoEfeito tipo={tipo} efeito={linha}>
              {aviso}
              {tipo === 'falta' ? (
                <Botao
                  testID="escolher-a-distancia"
                  rotulo={MUDAR_O_PLANO.escolherDistancia}
                  aoTocar={() => aoAbrir('objetivo', { campo: 'distanciaKm', cobrar: false })}
                />
              ) : (
                tipo !== 'voltou' && <Botao testID="ver-o-que-muda" {...botao} aoTocar={aoVer} />
              )}
            </RodapeDoEfeito>
          )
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
        <ListaComDivisorias fioEmCima>
          {tela.linhas.map(({ assunto, ...resto }) => (
            <LinhaDeMudanca
              key={assunto}
              testID={`resposta-${assunto}`}
              {...resto}
              aoTocar={() => {
                if (assunto !== 'data') aoAbrir(assunto);
                else if (sozinha) folha.abrir({ tipo: 'mudarData' });
                else setFolhaDaData(true);
              }}
            />
          ))}
        </ListaComDivisorias>
        <Margem style={estilos.soEstaSemana}>
          <Texto estilo="secao" cabecalho>
            {MUDAR_O_PLANO.soEstaSemana}
          </Texto>
        </Margem>
        <ListaComDivisorias fioEmCima>
          <LinhaDeMudanca
            testID="semana-mais-leve"
            valor={tela.semanaMaisLeve.nome}
            nota={tela.semanaMaisLeve.nota}
            inativa={tela.semanaMaisLeve.inativa}
            aoTocar={() => folha.abrir({ tipo: 'semanaMaisLeve', comVoltar: true })}
          />
        </ListaComDivisorias>
        <Margem style={estilos.nota}>
          <Texto estilo="apoio" cor="textoSecundario">
            {MUDAR_O_PLANO.umTreinoSo}
          </Texto>
        </Margem>
      </Tela>
      <FolhaDeMudanca {...folha.props} />
      {data && (
        <FolhaDeData
          aberta={folhaDaData}
          aoFechar={() => setFolhaDaData(false)}
          rotulo={ASSUNTOS.data}
          nota={MUDAR_O_PLANO.juntoComOResto}
          valor={data.valor}
          minima={data.limites.min}
          maxima={data.limites.max}
          aoEscolher={(dataDoObjetivo) => editar({ dataDoObjetivo })}
        />
      )}
    </>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: espaco[1], marginBottom: espaco[3], gap: 2 },
  soEstaSemana: { marginTop: espaco[5], marginBottom: espaco[2] },
  nota: { marginTop: 14, marginBottom: espaco[4] },
});
