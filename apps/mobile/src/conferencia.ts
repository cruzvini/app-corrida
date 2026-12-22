// Modo de conferência: a galeria de componentes e a letra simulada na web.
//
// Existe em desenvolvimento e na web exportada com EXPO_PUBLIC_CONFERENCIA=1:
//
//   EXPO_PUBLIC_CONFERENCIA=1 npm run exportar:web -w @app-corrida/mobile
//
// No app de verdade é falso, e a galeria nem entra no pacote.
export const MODO_DE_CONFERENCIA = __DEV__ || process.env.EXPO_PUBLIC_CONFERENCIA === '1';
