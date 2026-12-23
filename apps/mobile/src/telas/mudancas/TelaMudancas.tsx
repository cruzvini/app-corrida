// O registro do que mudou no plano, do mais novo ao mais antigo, com o antes e o depois (RN-49).
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AntesEDepois,
  BlocoDeAviso,
  Botao,
  LinhaDeLista,
  ListaComDivisorias,
  Margem,
  NavegacaoDoTopo,
  Tela,
  Texto,
} from '../../componentes';
import { montarMudancas, useTela, type MudancaDaLista } from '../../estado';
import { espaco } from '../../tema';
import { BOTOES, lerOrigem, nomeDaOrigem, PLANO, SEM_MUDANCAS } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { LinhasDoPlano } from '../comum/LinhasDoPlano';
import { useDesfazer } from '../comum/useDesfazer';
import { useNavegar } from '../navegacao';

export function TelaMudancas() {
  const { origem, mudanca } = useLocalSearchParams<{ origem?: string; mudanca?: string }>();
  const { voltar } = useNavegar();
  const { mudancas, nota } = useTela(montarMudancas);
  const [recado, setRecado] = useState<string | null>(null);
  const { pedir, dialogo } = useDesfazer(setRecado);
  /** A mais recente já vem aberta, ou a que trouxe a pessoa aqui. */
  const [aberta, setAberta] = useState(mudanca ?? mudancas[0]?.id ?? null);

  return (
    <>
      <Tela
        testID="tela-mudancas"
        topo={
          <>
            <NavegacaoDoTopo
              voltar={{ rotulo: nomeDaOrigem(lerOrigem(origem)), aoTocar: voltar }}
            />
            <AvisoDeErro />
          </>
        }
      >
        <Margem style={estilos.titulo}>
          <Texto estilo="titulo" cabecalho>
            {PLANO.mudancas}
          </Texto>
          {recado && <BlocoDeAviso texto={recado} testID="recado" />}
        </Margem>
        {mudancas.length === 0 ? (
          <Margem style={estilos.vazia} testID="sem-mudancas">
            <Texto estilo="tipo">{SEM_MUDANCAS.titulo}</Texto>
            <Texto>{SEM_MUDANCAS.texto}</Texto>
          </Margem>
        ) : (
          <ListaComDivisorias>
            {mudancas.map((umaMudanca) => (
              <Mudanca
                key={umaMudanca.id}
                mudanca={umaMudanca}
                aberta={umaMudanca.id === aberta}
                aoTocar={() => setAberta(umaMudanca.id === aberta ? null : umaMudanca.id)}
                aoDesfazer={pedir}
              />
            ))}
          </ListaComDivisorias>
        )}
        {nota && (
          <Margem style={estilos.nota}>
            <Texto estilo="legenda" cor="textoSecundario">
              {nota}
            </Texto>
          </Margem>
        )}
      </Tela>
      {dialogo}
    </>
  );
}

type Props = {
  mudanca: MudancaDaLista;
  aberta: boolean;
  aoTocar: () => void;
  aoDesfazer: () => void;
};

function Mudanca({ mudanca, aberta, aoTocar, aoDesfazer }: Props) {
  const { id, frase, autoria, motivo, dias, linhasDoPlano, desfeita, recusa } = mudanca;
  return (
    <View testID={`mudanca-${id}`}>
      <LinhaDeLista
        nome={frase}
        apoio={[autoria, desfeita].filter(Boolean).join('. ')}
        seta={aberta ? 'recolher' : 'abrir'}
        aoTocar={aoTocar}
        testID={`mudanca-${id}-abrir`}
      />
      {aberta && (
        <View style={estilos.detalhe}>
          {motivo.length > 0 && (
            <Margem style={estilos.motivo}>
              {motivo.map((frase) => (
                <Texto key={frase}>{frase}</Texto>
              ))}
            </Margem>
          )}
          <LinhasDoPlano linhas={linhasDoPlano} />
          {dias.length > 0 && <AntesEDepois dias={dias} />}
          {(mudanca.podeDesfazer || recusa) && (
            <Margem style={estilos.desfazer}>
              {mudanca.podeDesfazer ? (
                <Botao
                  rotulo={BOTOES.desfazer}
                  variante="secundario"
                  tamanho="compacto"
                  testID="desfazer"
                  aoTocar={aoDesfazer}
                />
              ) : (
                <Texto estilo="apoio" cor="textoSecundario">
                  {recusa}
                </Texto>
              )}
            </Margem>
          )}
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: 6, marginBottom: espaco[3], gap: espaco[3] },
  vazia: { marginTop: espaco[3], gap: espaco[1] },
  detalhe: { paddingBottom: espaco[4] },
  motivo: { marginBottom: espaco[2], gap: espaco[1] },
  desfazer: { marginTop: espaco[3] },
  nota: { marginTop: espaco[5] },
});
