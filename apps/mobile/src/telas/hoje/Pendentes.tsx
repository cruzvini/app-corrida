// "Você fez este treino?": os dias que passaram sem resposta (RN-37). A linha respondida fica até a
// pessoa sair da tela, para dar para trocar.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao, LinhaComAcoes, Link, Margem, Texto } from '../../componentes';
import type { Pendente, Pendentes } from '../../estado';
import { espaco, medidas } from '../../tema';
import { HOJE, NOME_DA_SITUACAO, verMais } from '../../textos';

const NO_COMECO = 3;

type Props = {
  pendentes: Pendentes;
  aoAbrir: (id: string) => void;
  aoFazer: (id: string) => void;
  aoNaoFazer: (id: string) => void;
};

export function TreinosSemResposta({ pendentes: { titulo, linhas }, ...acoes }: Props) {
  const [todos, setTodos] = useState(false);
  const visiveis = todos ? linhas : linhas.slice(0, NO_COMECO);
  const escondidos = linhas.length - visiveis.length;
  return (
    <View style={estilos.grupo} testID="pendentes">
      <Margem>
        <Texto estilo="tipo" cabecalho>
          {titulo}
        </Texto>
      </Margem>
      {visiveis.map((linha) => (
        <Linha key={linha.id} {...linha} {...acoes} />
      ))}
      {escondidos > 0 && (
        <Margem>
          <Link rotulo={verMais(escondidos)} aoTocar={() => setTodos(true)} testID="ver-mais" />
        </Margem>
      )}
    </View>
  );
}

function Linha({
  id,
  texto,
  resposta,
  rotuloDeFiz,
  rotuloDeNaoFiz,
  aoAbrir,
  aoFazer,
  aoNaoFazer,
}: Pendente & Omit<Props, 'pendentes'>) {
  const testID = `pendente-${id}`;
  return (
    <LinhaComAcoes nome={texto} leve aoTocar={() => aoAbrir(id)} testID={testID}>
      {resposta === null ? (
        <View style={estilos.respostas}>
          {/* O mesmo peso: a resposta honesta não pode ser a mais escondida. */}
          <Botao
            rotulo={HOJE.fiz}
            rotuloDeAcessibilidade={rotuloDeFiz}
            variante="secundario"
            tamanho="compacto"
            aoTocar={() => aoFazer(id)}
            testID={`${testID}-fiz`}
          />
          <Botao
            rotulo={HOJE.naoFiz}
            rotuloDeAcessibilidade={rotuloDeNaoFiz}
            variante="secundario"
            tamanho="compacto"
            aoTocar={() => aoNaoFazer(id)}
            testID={`${testID}-nao-fiz`}
          />
        </View>
      ) : (
        <View style={estilos.respondido}>
          <Texto estilo="apoioForte">{NOME_DA_SITUACAO[resposta]}</Texto>
          <Link
            rotulo={HOJE.trocar}
            rotuloDeAcessibilidade={`${HOJE.trocar}. ${resposta === 'feito' ? rotuloDeNaoFiz : rotuloDeFiz}`}
            aoTocar={() => (resposta === 'feito' ? aoNaoFazer(id) : aoFazer(id))}
            testID={`${testID}-trocar`}
          />
        </View>
      )}
    </LinhaComAcoes>
  );
}

const estilos = StyleSheet.create({
  grupo: { paddingTop: espaco[5] },
  respostas: { flexDirection: 'row', gap: espaco[2] },
  respondido: { flexDirection: 'row', alignItems: 'center', gap: medidas.lista.vao },
});
