// S3. Corridas por semana e outras atividades.
import type { TipoDeAtividade } from '@app-corrida/rules-engine';
import { StyleSheet, View } from 'react-native';

import { Atalhos, Botao, Contador, Margem, Texto } from '../../componentes';
import {
  comAtividade,
  CORRIDAS_POSSIVEIS,
  errosDoPasso,
  montarSemana,
  type ContadorDaSemana,
} from '../../estado';
import { espaco } from '../../tema';
import { adicionarFalado, corridasFaladas, PASSO_SEMANA } from '../../textos';
import { Campo, useCampos } from './campos';
import { MolduraDoPasso } from './MolduraDoPasso';
import { RiscosDoPasso } from './RiscosDoPasso';
import type { PropsDoPasso } from './tipos';

export function PassoSemana(props: PropsDoPasso) {
  const { respostas, hoje, moldura, mudar, seguir } = props;
  const campos = useCampos(errosDoPasso('semana', respostas, hoje));
  const { botoes, musculacao, outras, nota } = montarSemana(respostas);

  const contador = ({ tipo, nome, valor, maximo }: ContadorDaSemana) => (
    <Contador
      key={tipo}
      testID={`vezes-${tipo}`}
      rotulo={nome}
      valor={valor}
      maximo={maximo}
      aoMudar={(vezes) => mudar({ atividades: com(tipo, vezes) })}
    />
  );
  const com = (tipo: TipoDeAtividade, vezes: number) =>
    comAtividade(respostas.atividades, tipo, vezes);

  return (
    <MolduraDoPasso
      nome="semana"
      moldura={moldura}
      campos={campos}
      aoSeguir={seguir}
      titulo={PASSO_SEMANA.titulo}
    >
      <Margem>
        <Campo nome="corridasPorSemana" campos={campos} comMensagem>
          <Atalhos
            testID="corridas"
            rotulo={PASSO_SEMANA.corridas}
            formato="numeros"
            opcoes={CORRIDAS_POSSIVEIS.map((quantas) => ({
              valor: quantas,
              rotulo: String(quantas),
              rotuloDeAcessibilidade: corridasFaladas(quantas),
            }))}
            valor={respostas.corridasPorSemana ?? null}
            aoEscolher={(corridasPorSemana) => mudar({ corridasPorSemana })}
          />
        </Campo>
        <View style={estilos.apoioDasCorridas}>
          <Texto estilo="apoio" cor="textoSecundario">
            {PASSO_SEMANA.apoio}
          </Texto>
        </View>
        <View style={estilos.secao}>
          <Texto estilo="secao" cabecalho>
            {PASSO_SEMANA.outras}
          </Texto>
          <Texto estilo="apoio" cor="textoSecundario">
            {PASSO_SEMANA.apoioDasOutras}
          </Texto>
        </View>
        {botoes.length > 0 && (
          <View style={estilos.botoes}>
            {botoes.map(({ rotulo, atividades }) => (
              <Botao
                key={rotulo}
                rotulo={rotulo}
                rotuloDeAcessibilidade={adicionarFalado(rotulo)}
                icone="mais"
                variante="secundario"
                tamanho="compacto"
                aoTocar={() => mudar({ atividades })}
              />
            ))}
          </View>
        )}
        <Campo nome="atividades" campos={campos} comMensagem>
          {musculacao.length > 0 && (
            <View style={estilos.grupo}>
              <Texto estilo="textoForte">{PASSO_SEMANA.musculacao}</Texto>
              {musculacao.map(contador)}
              <Texto estilo="legenda" cor="textoSecundario">
                {PASSO_SEMANA.ajudaDaMusculacao}
              </Texto>
            </View>
          )}
          {outras.length > 0 && <View style={estilos.grupo}>{outras.map(contador)}</View>}
        </Campo>
        {nota && (
          <View style={estilos.nota}>
            <Texto estilo="apoio" cor="textoSecundario">
              {nota}
            </Texto>
          </View>
        )}
        <RiscosDoPasso passo="semana" {...props} />
      </Margem>
    </MolduraDoPasso>
  );
}

const estilos = StyleSheet.create({
  apoioDasCorridas: { marginTop: espaco[3] },
  secao: { marginTop: espaco[6], gap: espaco[1] },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco[2], marginTop: espaco[4] },
  grupo: { marginTop: espaco[4] },
  nota: { marginTop: espaco[4] },
});
