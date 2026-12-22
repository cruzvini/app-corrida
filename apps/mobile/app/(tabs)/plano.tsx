import { Margem, Tela, Texto } from '../../src/componentes';

export default function TelaPlano() {
  return (
    <Tela testID="tela-plano">
      <Margem>
        <Texto estilo="titulo" cabecalho>
          Plano
        </Texto>
      </Margem>
    </Tela>
  );
}
