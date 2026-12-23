// Aviso num bloco neutro, o único agrupamento com fundo do app (ADR 0244).
//
// - Mudança feita: só texto e o link "Desfazer".
// - Volta, longão menor, plano pronto: título, texto e links.
// - Risco: título em âmbar com ícone e botões. Avisa e não impede, então não parece erro.
//
// No topo, o texto e o ícone ficam brancos, e o link, sublinhado.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { espaco, medidas, raio, useTheme, type NomeDaCor } from '../tema';
import { Botao, GrupoDeLinks, Link } from './Botao';
import { Icone } from './Icone';
import { ContextoDaSuperficie, ehNoTopo, useSuperficie } from './superficie';
import { Texto } from './Texto';
import type { Acao } from './tipos';

type Props = {
  titulo?: string;
  texto?: string;
  /** Links ou, no risco, botões com as alternativas. */
  acoes?: readonly Acao[];
  risco?: boolean;
  /** Linhas no lugar do texto, como os pontos de atenção do resumo. */
  children?: ReactNode;
  testID?: string;
};

export function BlocoDeAviso({
  titulo,
  texto,
  acoes = [],
  risco = false,
  children,
  testID,
}: Props) {
  const { cores } = useTheme();
  const superficie = useSuperficie();
  const noTopo = ehNoTopo(superficie);
  const fundo: NomeDaCor = noTopo
    ? 'superficieNoTopo'
    : superficie === 'folha'
      ? 'superficieNaFolha'
      : 'superficie';
  return (
    <ContextoDaSuperficie value={noTopo ? 'avisoNoTopo' : 'aviso'}>
      <View testID={testID} style={[estilos.bloco, { backgroundColor: cores[fundo] }]}>
        {titulo && (
          <View style={estilos.titulo}>
            {risco && <Icone nome="aviso" tamanho={medidas.aviso.icone} cor="risco" />}
            <Texto
              estilo="textoForte"
              cor={risco ? 'risco' : 'texto'}
              cabecalho
              style={estilos.textoDoTitulo}
            >
              {titulo}
            </Texto>
          </View>
        )}
        {texto && <Texto estilo={titulo ? 'apoio' : 'texto'}>{texto}</Texto>}
        {children}
        {acoes.length > 0 &&
          (risco ? (
            <View style={estilos.botoes}>
              {acoes.map((acao) => (
                <Botao key={acao.rotulo} {...acao} variante="secundario" tamanho="compacto" />
              ))}
            </View>
          ) : (
            <GrupoDeLinks noAviso>
              {acoes.map((acao) => (
                <Link key={acao.rotulo} {...acao} />
              ))}
            </GrupoDeLinks>
          ))}
      </View>
    </ContextoDaSuperficie>
  );
}

const estilos = StyleSheet.create({
  bloco: {
    borderRadius: raio.bloco,
    paddingVertical: medidas.aviso.respiro,
    paddingHorizontal: medidas.aviso.recuo,
  },
  titulo: { flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: espaco[1] },
  textoDoTitulo: { flexShrink: 1 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco[2], marginTop: espaco[3] },
});
