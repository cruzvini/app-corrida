// "Outra data" e "Escolher outra data" do setup: o calendário numa folha, e um botão que confirma.
// No Android, abre direto o diálogo do sistema (FolhaDeData.android.tsx).
import { useState } from 'react';

import { espaco } from '../tema';
import { Botao } from './Botao';
import { Folha } from './Folha';
import type { PropsDaFolhaDeData } from './FolhaDeData.tipos';
import { Calendario } from './SeletorDeData';
import { Margem } from './Tela';
import { Texto } from './Texto';

export function FolhaDeData({
  aberta,
  aoFechar,
  aoEscolher,
  rotulo,
  valor,
  nota,
  ...props
}: PropsDaFolhaDeData) {
  const [rascunho, setRascunho] = useState(valor);
  const [estavaAberta, setEstavaAberta] = useState(aberta);
  // Cada vez que abre, recomeça da data que vale agora.
  if (aberta !== estavaAberta) {
    setEstavaAberta(aberta);
    if (aberta) setRascunho(valor);
  }

  return (
    <Folha
      aberta={aberta}
      aoFechar={aoFechar}
      titulo={rotulo}
      testID="folha-de-data"
      rodape={
        <>
          <Botao
            rotulo="Usar esta data"
            testID="usar-data"
            aoTocar={() => {
              aoEscolher(rascunho);
              aoFechar();
            }}
          />
          <Botao rotulo="Cancelar" variante="secundario" aoTocar={aoFechar} />
        </>
      }
    >
      <Margem style={{ paddingTop: espaco[3], gap: espaco[2] }}>
        {nota && (
          <Texto estilo="apoio" cor="textoSecundario">
            {nota}
          </Texto>
        )}
        <Calendario
          {...props}
          rotulo={rotulo}
          valor={rascunho}
          valorEscrito={rascunho}
          aoEscolher={setRascunho}
        />
      </Margem>
    </Folha>
  );
}
