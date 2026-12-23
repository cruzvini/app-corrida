import { Platform } from 'react-native';

/** O Apple Watch só recebe treinos do iPhone (RN-75). Função, para os testes trocarem a plataforma. */
export const ehIPhone = (): boolean => Platform.OS === 'ios';

/** Na prévia web, o botão do Apple Watch só mostra o lugar: não cria nem envia nada (RN-91). */
export const ehPreviaWeb = (): boolean => Platform.OS === 'web';

export const temAcaoDoRelogio = (): boolean => ehIPhone() || ehPreviaWeb();
