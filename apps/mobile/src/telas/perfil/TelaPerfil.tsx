// O Perfil: o que o plano sabe da pessoa, onde isso fica e como apagar (RN-50 a RN-52).
import { StyleSheet, View } from 'react-native';

import {
  Botao,
  LinhaDeDado,
  Link,
  ListaComDivisorias,
  Margem,
  Tela,
  Texto,
} from '../../componentes';
import { montarPerfil, useAcoes, useTela } from '../../estado';
import { ehIPhone } from '../../plataforma';
import { espaco } from '../../tema';
import { BOTOES, PERFIL } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { useApagarTudo } from '../comum/useApagarTudo';
import { useNavegar } from '../navegacao';

export function TelaPerfil() {
  const tela = useTela(montarPerfil);
  const { comecarEdicao, comecarPlanoNovo } = useAcoes();
  const { abrirMudarOPlano, abrirTempoRecente } = useNavegar();
  const { pedir, dialogo } = useApagarTudo();
  if (!tela) return null;
  const { acao, ...tempoRecente } = tela.tempoRecente;
  return (
    <>
      <Tela testID="tela-perfil" topo={<AvisoDeErro />}>
        <Margem style={estilos.titulo}>
          <Texto estilo="titulo" cabecalho>
            {PERFIL.titulo}
          </Texto>
          <Texto estilo="secao" cabecalho>
            {PERFIL.dados}
          </Texto>
        </Margem>
        <ListaComDivisorias>
          {tela.dados.map((dado) => (
            <LinhaDeDado key={dado.rotulo} {...dado} />
          ))}
          <LinhaDeDado
            testID="perfil-tempo-recente"
            {...tempoRecente}
            acao={
              acao
                ? {
                    ...acao,
                    aoTocar: () => {
                      comecarEdicao();
                      abrirTempoRecente('perfil');
                    },
                  }
                : undefined
            }
          />
        </ListaComDivisorias>
        <Margem style={estilos.mudar}>
          <Botao
            rotulo={tela.botao}
            variante="secundario"
            tamanho="compacto"
            testID="perfil-mudar-o-plano"
            aoTocar={() => {
              if (tela.concluido) return comecarPlanoNovo('objetivo');
              comecarEdicao();
              abrirMudarOPlano('perfil');
            }}
          />
        </Margem>
        <Margem style={estilos.nesteCelular}>
          <Texto estilo="secao" cabecalho>
            {PERFIL.nesteCelular}
          </Texto>
          <Texto>{ehIPhone() ? PERFIL.ondeFicamNoIPhone : PERFIL.ondeFicam}</Texto>
          <Link rotulo={BOTOES.apagarTudo} aoTocar={pedir} testID="apagar-tudo" />
        </Margem>
        <View style={estilos.sobra} />
        <Margem style={estilos.aviso}>
          <Texto estilo="apoio" cor="textoSecundario">
            {PERFIL.aviso}
          </Texto>
        </Margem>
      </Tela>
      {dialogo}
    </>
  );
}

const estilos = StyleSheet.create({
  titulo: { paddingTop: 18, gap: espaco[6] },
  mudar: { marginTop: 14 },
  nesteCelular: { marginTop: espaco[7], gap: 6 },
  sobra: { flex: 1 },
  aviso: { marginTop: espaco[7] },
});
