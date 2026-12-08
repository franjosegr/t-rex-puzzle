import type { CapacitorConfig } from '@capacitor/cli';

// IMPORTANTE: no cambiar `appId` ni el esquema/host del servidor (por defecto https://localhost):
// cambiarlos haría que Android trate la app como otra distinta o que se pierdan los datos (IndexedDB).
const config: CapacitorConfig = {
  appId: 'io.github.franjosegr.trexpuzzle',
  appName: 'T-Rex Puzzle',
  webDir: 'dist',
  android: {
    // Nada de contenido mixto ni depuración remota en la build de release.
    allowMixedContent: false,
  },
};

export default config;
