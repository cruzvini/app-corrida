// O plano inteiro por fase. Semana que passou abre no lugar, com os dias; futura só diz o volume.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LinhaDeLista, ListaComDivisorias, Margem, Texto } from '../../componentes';
import type { GrupoDeSemanas, SemanaDaLista } from '../../estado';
import { espaco } from '../../tema';
import { LinhasDeDia } from '../comum/LinhasDeDia';

type Props = { aoAbrir: (id: string) => void };

export function Semanas({ semanas, aoAbrir }: { semanas: readonly SemanaDaLista[] } & Props) {
  return (
    <ListaComDivisorias>
      {semanas.map((semana) => (
        <UmaSemana key={semana.numero} semana={semana} aoAbrir={aoAbrir} />
      ))}
    </ListaComDivisorias>
  );
}

function UmaSemana({ semana, aoAbrir }: { semana: SemanaDaLista } & Props) {
  const { numero, titulo, apoio, atual, dias } = semana;
  const [aberta, setAberta] = useState(false);
  return (
    <View>
      <LinhaDeLista
        testID={`semana-${numero}`}
        peso={atual ? 'forte' : 'leve'}
        nome={titulo}
        apoio={apoio}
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

const estilos = StyleSheet.create({ grupo: { marginTop: espaco[4] } });
