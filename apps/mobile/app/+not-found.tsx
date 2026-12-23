// Endereço que não existe volta ao Hoje ou, sem plano, ao setup. Sem ele, o Expo Router mostraria a
// tela dele, em inglês (P-93).
import { Redirect } from 'expo-router';

export default function RotaInexistente() {
  return <Redirect href="/" />;
}
