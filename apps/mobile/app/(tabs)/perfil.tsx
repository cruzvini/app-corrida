import { Margem, Tela, Texto } from '../../src/componentes';

export default function TelaPerfil() {
  return (
    <Tela testID="tela-perfil">
      <Margem>
        <Texto estilo="titulo" cabecalho>
          Perfil
        </Texto>
      </Margem>
    </Tela>
  );
}
