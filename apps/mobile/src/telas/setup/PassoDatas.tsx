// S4. Quando começa e até quando vai. Em "Mudar o plano" de um plano em curso, só até quando.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Atalhos, Botao, FolhaDeData, GrupoDeLinks, Link, Margem, Texto } from '../../componentes';
import { errosDoPasso, montarDatas, type PassoDasDatas } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_DATAS, PASSO_TEMPO } from '../../textos';
import { Campo, useCampos, type Campos } from './campos';
import { MolduraDoPasso } from './MolduraDoPasso';
import { RiscosDoPasso } from './RiscosDoPasso';
import type { PropsDoPasso } from './tipos';

export function PassoDatas(props: PropsDoPasso) {
  const { respostas, hoje, moldura, mudar, seguir } = props;
  const campos = useCampos(errosDoPasso('datas', respostas, hoje));
  const datas = montarDatas(respostas, hoje);
  const { botoes, outraData, inicio, limitesDoInicio, nota, final } = datas;
  const [folha, setFolha] = useState<'inicio' | 'final' | null>(null);
  const fechar = () => setFolha(null);
  const tituloDoFinal = final?.sugestao ? PASSO_DATAS.ateQuando : PASSO_DATAS.dataDoObjetivo;

  return (
    <>
      <MolduraDoPasso
        nome="datas"
        moldura={moldura}
        campos={campos}
        aoSeguir={seguir}
        titulo={moldura.semInicio ? tituloDoFinal : PASSO_DATAS.titulo}
      >
        <Margem>
          {!moldura.semInicio && (
            <>
              <Campo nome="inicio" campos={campos} comMensagem>
                <Atalhos
                  testID="inicio"
                  rotulo={PASSO_DATAS.inicio}
                  formato="datas"
                  opcoes={[
                    ...botoes.map(({ data, titulo, apoio }) => ({
                      valor: data,
                      rotulo: titulo,
                      apoio,
                    })),
                    ...(outraData ? [{ valor: inicio, rotulo: outraData }] : []),
                  ]}
                  valor={inicio}
                  aoEscolher={(data) => mudar({ inicio: data })}
                />
              </Campo>
              <GrupoDeLinks>
                <Link
                  rotulo={PASSO_DATAS.outraData}
                  testID="outro-inicio"
                  aoTocar={() => setFolha('inicio')}
                />
              </GrupoDeLinks>
              {nota && (
                <Texto estilo="apoio" cor="textoSecundario">
                  {nota}
                </Texto>
              )}
            </>
          )}
          {final && (
            <DataFinal
              final={final}
              campos={campos}
              titulo={moldura.semInicio ? null : tituloDoFinal}
              aoAbrir={() => setFolha('final')}
              aoVoltarASugestao={() => mudar({ dataDoObjetivo: undefined })}
            />
          )}
          <RiscosDoPasso passo="datas" {...props} />
        </Margem>
      </MolduraDoPasso>
      <FolhaDeData
        aberta={folha === 'inicio'}
        aoFechar={fechar}
        rotulo={PASSO_DATAS.inicio}
        valor={inicio}
        minima={limitesDoInicio.min}
        maxima={limitesDoInicio.max}
        aoEscolher={(data) => mudar({ inicio: data })}
      />
      {final && (
        <FolhaDeData
          aberta={folha === 'final'}
          aoFechar={fechar}
          rotulo={PASSO_DATAS.dataDoObjetivo}
          valor={final.data ?? final.limites.min}
          minima={final.limites.min}
          maxima={final.limites.max}
          aoEscolher={(data) => mudar({ dataDoObjetivo: data })}
        />
      )}
    </>
  );
}

type PropsDoFinal = {
  final: NonNullable<PassoDasDatas['final']>;
  campos: Campos;
  /** Nulo quando já é o título da tela. */
  titulo: string | null;
  aoAbrir: () => void;
  aoVoltarASugestao: () => void;
};

function DataFinal({ final, campos, titulo, aoAbrir, aoVoltarASugestao }: PropsDoFinal) {
  const { escrita, sugestao } = final;
  return (
    <View style={titulo ? estilos.final : null}>
      {titulo && (
        <Texto estilo="secao" cabecalho>
          {titulo}
        </Texto>
      )}
      <Campo nome="dataDoObjetivo" campos={campos} comMensagem>
        {escrita ? (
          <View style={estilos.data}>
            <Texto estilo="data">{escrita}</Texto>
          </View>
        ) : (
          <>
            <Texto estilo="apoio" cor="textoSecundario">
              {PASSO_DATAS.ajuda}
            </Texto>
            <View style={estilos.escolher}>
              <Botao
                rotulo={PASSO_DATAS.escolherData}
                variante="secundario"
                tamanho="compacto"
                testID="escolher-data"
                aoTocar={aoAbrir}
              />
            </View>
          </>
        )}
        {escrita && sugestao?.emUso && (
          <View style={estilos.motivo}>
            <Texto estilo="apoio" cor="textoSecundario">
              {sugestao.motivo}
            </Texto>
          </View>
        )}
      </Campo>
      {escrita && (
        <GrupoDeLinks>
          <Link rotulo={PASSO_DATAS.escolherOutra} testID="escolher-data" aoTocar={aoAbrir} />
          {sugestao && !sugestao.emUso && (
            <Link
              rotulo={PASSO_TEMPO.voltarASugestao}
              testID="voltar-a-sugestao"
              aoTocar={aoVoltarASugestao}
            />
          )}
        </GrupoDeLinks>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  final: { marginTop: espaco[6] },
  data: { marginTop: espaco[1] },
  motivo: { marginTop: espaco[1] },
  escolher: { marginTop: espaco[3] },
});
