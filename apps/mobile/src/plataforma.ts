import { Platform } from 'react-native';

/** O Apple Watch só recebe treinos do iPhone (RN-75). Função, para os testes trocarem a plataforma. */
export const ehIPhone = (): boolean => Platform.OS === 'ios';
