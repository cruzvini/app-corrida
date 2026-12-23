// O que muda no plano inteiro (objetivo, data, semanas, tempo recente e maior longão), com o antes riscado.
import { LinhaDeResposta, ListaComDivisorias } from '../../componentes';
import type { LinhaDoPlano } from '../../textos';

export function LinhasDoPlano({ linhas }: { linhas: readonly LinhaDoPlano[] }) {
  if (linhas.length === 0) return null;
  return (
    <ListaComDivisorias>
      {linhas.map(({ rotulo, antes, depois, nota }) => (
        <LinhaDeResposta
          key={rotulo}
          rotulo={rotulo}
          valor={depois ?? antes}
          {...(depois === null ? null : { antes })}
          {...(nota ? { nota } : null)}
        />
      ))}
    </ListaComDivisorias>
  );
}
