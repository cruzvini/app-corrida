// A prévia do plano inteiro (ADR 0261): o título diz se ele continua ou recomeça, e embaixo vem o que a
// pessoa trocou, o que isso causa, o que não muda, os riscos e os dias. É o único lugar que confirma.
import type { Previa } from '@app-corrida/rules-engine';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  BlocoDeAviso,
  Botao,
  focarNoLeitor,
  LinhaDeMudanca,
  ListaComDivisorias,
  Margem,
  NavegacaoDoTopo,
  Rodape,
  Tela,
  Texto,
  TituloComFoco,
  type Acao,
  type AlvoDeFoco,
} from '../../componentes';
import { montarPreviaDoPlano, useRetrato, type Assunto } from '../../estado';
import { ehIPhone } from '../../plataforma';
import { espaco } from '../../tema';
import { MUDAR_O_PLANO, RESUMO, verOpcoesFalado } from '../../textos';
import { DiasQueMudam } from '../comum/DiasQueMudam';
import { BlocoDoAviso, type Aviso } from './avisos';

type Props = {
  previa: Previa;
  aviso: Aviso | null;
  salvando: boolean;
  voltar: Acao;
  aoConfirmar: () => void;
  /** Volta à tela única, com tudo guardado. */
  aoMudarOutra: () => void;
  /** Abre a resposta que resolve o risco. */
  aoVerOpcoes: (assunto: Assunto) => void;
};

/** Para `key`: prévia de outro dia ou de outro plano é outra tela. */
export const chaveDaPrevia = ({ hoje, revisao }: Previa) => `${hoje}-${revisao}`;

export function OQueMuda({
  previa,
  aviso,
  salvando,
  voltar,
  aoConfirmar,
  aoMudarOutra,
  aoVerOpcoes,
}: Props) {
  const { estado } = useRetrato();
  // Confirmar muda o plano antes de a tela sair: o texto fica o da prévia.
  const [tela] = useState(() => montarPreviaDoPlano(estado, previa));
  const titulo = useRef<AlvoDeFoco>(null);
  useEffect(() => focarNoLeitor(titulo), []);
  if (!tela) return null;
  return (
    <Tela
      testID="tela-o-que-muda"
      topo={<NavegacaoDoTopo voltar={voltar} />}
      rodape={
        <Rodape>
          <BlocoDoAviso aviso={aviso} />
          <Botao rotulo={tela.botao} testID="confirmar" ocupado={salvando} aoTocar={aoConfirmar} />
          <Botao
            rotulo={MUDAR_O_PLANO.outraCoisa}
            variante="secundario"
            testID="mudar-outra-coisa"
            aoTocar={aoMudarOutra}
          />
        </Rodape>
      }
    >
      <Margem style={estilos.titulo}>
        <TituloComFoco ref={titulo} estilo="titulo">
          {tela.titulo}
        </TituloComFoco>
        {tela.apoio.map((texto) => (
          <Texto key={texto} estilo="apoio" cor="textoSecundario">
            {texto}
          </Texto>
        ))}
      </Margem>
      <ListaComDivisorias fioEmCima>
        {tela.linhas.map(({ rotulo, ...linha }) => (
          <LinhaDeMudanca key={rotulo} testID={`previa-${rotulo}`} rotulo={rotulo} {...linha} />
        ))}
        {tela.naoMuda && (
          <Margem style={estilos.naoMuda}>
            <Texto estilo="apoio" cor="textoSecundario" testID="nao-muda">
              {tela.naoMuda}
            </Texto>
          </Margem>
        )}
      </ListaComDivisorias>
      {tela.riscos.map(({ titulo: risco, frase, assunto }) => (
        <Margem key={risco} style={estilos.risco}>
          <BlocoDeAviso
            risco
            testID="risco-da-previa"
            titulo={risco}
            texto={frase}
            acoes={[
              {
                rotulo: RESUMO.verOpcoes,
                rotuloDeAcessibilidade: verOpcoesFalado(risco),
                aoTocar: () => aoVerOpcoes(assunto),
              },
            ]}
          />
        </Margem>
      ))}
      <DiasQueMudam grupos={tela.dias} />
      {tela.copiaNoRelogio && ehIPhone() && (
        <Margem style={estilos.nota}>
          <Texto estilo="apoio" cor="textoSecundario">
            {tela.copiaNoRelogio}
          </Texto>
        </Margem>
      )}
      <View style={estilos.fim} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: espaco[1], marginBottom: 14, gap: 6 },
  naoMuda: { paddingVertical: espaco[3] },
  risco: { marginTop: espaco[3] },
  nota: { marginTop: espaco[4] },
  fim: { height: espaco[3] },
});
