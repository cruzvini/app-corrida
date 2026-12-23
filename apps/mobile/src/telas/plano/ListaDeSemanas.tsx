// O plano inteiro por fase. Semana que passou abre no lugar, com os dias; futura só diz o volume.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LinhaDeLista, ListaComDivisorias, Margem, Texto } from '../../componentes';
import type { GrupoDeSemanas, SemanaDaLista, TelaPlano } from '../../estado';
import { espaco } from '../../tema';
import { LinhasDeDia } from '../comum/LinhasDeDia';

type Props = { aoAbrir: (id: string) => void };

function Semanas({ semanas, aoAbrir }: { semanas: readonly SemanaDaLista[] } & Props) {
  return (
    <ListaComDivisorias>
      {semanas.map((semana) => (
        <UmaSemana key={semana.chave} semana={semana} aoAbrir={aoAbrir} />
      ))}
    </ListaComDivisorias>
  );
}

function UmaSemana({ semana, aoAbrir }: { semana: SemanaDaLista } & Props) {
  const { chave, titulo, apoio, atual, dias, naoAbre } = semana;
  const [aberta, setAberta] = useState(false);
  return (
    <View>
      <LinhaDeLista
        testID={`semana-${chave}`}
        peso={atual ? 'forte' : 'leve'}
        nome={titulo}
        apoio={apoio}
        inativa={naoAbre}
        {...(dias
          ? {
              seta: aberta ? 'recolher' : 'abrir',
              aoTocar: () => setAberta(!aberta),
            }
          : null)}
      />
      {aberta && dias && <LinhasDeDia linhas={dias} aoAbrir={aoAbrir} />}
    </View>
  );
}

type Anteriores = NonNullable<TelaPlano['anteriores']>;

/** O que passou, separado por plano quando há mais de um (RN-53). */
export function SemanasQuePassaram({
  planos,
  nota,
  aoAbrir,
}: Pick<Anteriores, 'planos' | 'nota'> & Props) {
  return (
    <View testID="semanas-que-passaram" style={estilos.anteriores}>
      {planos.map(({ chave, titulo, apoio, semanas }, i) => (
        <View key={chave} style={titulo && (i === 0 ? estilos.primeiroPlano : estilos.outroPlano)}>
          {titulo && (
            <Margem>
              <Texto estilo="valor" cabecalho>
                {titulo}
              </Texto>
              <Texto estilo="apoio" cor="textoSecundario">
                {apoio}
              </Texto>
            </Margem>
          )}
          <Semanas semanas={semanas} aoAbrir={aoAbrir} />
        </View>
      ))}
      {nota && (
        <Margem style={estilos.nota}>
          <Texto estilo="legenda" cor="textoSecundario">
            {nota}
          </Texto>
        </Margem>
      )}
    </View>
  );
}

export function SemanasPorFase({ grupos, aoAbrir }: { grupos: readonly GrupoDeSemanas[] } & Props) {
  return grupos.map(({ chave, titulo, apoio, semanas }) => (
    <View key={chave} style={estilos.grupo}>
      {titulo && (
        <Margem>
          <Texto estilo="tipo" cabecalho>
            {titulo}
          </Texto>
          <Texto estilo="apoio" cor="textoSecundario">
            {apoio}
          </Texto>
        </Margem>
      )}
      <Semanas semanas={semanas} aoAbrir={aoAbrir} />
    </View>
  ));
}

const estilos = StyleSheet.create({
  grupo: { marginTop: espaco[4] },
  // Com a margem do grupo, a fase seguinte fica longe do que passou.
  anteriores: { marginBottom: espaco[3] },
  primeiroPlano: { marginTop: espaco[2] },
  outroPlano: { marginTop: espaco[5] },
  nota: { marginTop: espaco[2] },
});
