// Aviso num bloco neutro, o único agrupamento com fundo do app (ADR 0244).
//
// - Mudança feita: só texto e o link "Desfazer".
// - Volta, longão menor, plano pronto: título, texto e links.
// - Risco: título com ícone numa faixa amarela de borda a borda, e botões (ADR 0264).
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
          <View style={risco ? [estilos.faixa, { backgroundColor: cores.alerta }] : estilos.titulo}>
            {risco && <Icone nome="aviso" tamanho={medidas.aviso.icone} cor="sobreAlerta" />}
            <Texto
              estilo="textoForte"
              cor={risco ? 'sobreAlerta' : 'texto'}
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
    overflow: 'hidden',
    paddingVertical: medidas.aviso.respiro,
    paddingHorizontal: medidas.aviso.recuo,
  },
  titulo: { marginBottom: espaco[1] },
  faixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.aviso.vaoDaFaixa,
    marginTop: -medidas.aviso.respiro,
    marginHorizontal: -medidas.aviso.recuo,
    marginBottom: medidas.aviso.respiroDaFaixa,
    paddingVertical: medidas.aviso.respiroDaFaixa,
    paddingHorizontal: medidas.aviso.recuo,
  },
  textoDoTitulo: { flexShrink: 1 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco[2], marginTop: espaco[3] },
});
