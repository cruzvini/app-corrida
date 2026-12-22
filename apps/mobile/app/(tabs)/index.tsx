import { Margem, Tela, Texto } from '../../src/componentes';

export default function TelaHoje() {
  return (
    <Tela testID="tela-hoje">
      <Margem>
        <Texto estilo="titulo" cabecalho>
          Hoje
        </Texto>
      </Margem>
    </Tela>
  );
}
