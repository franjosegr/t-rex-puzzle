import { Capacitor } from '@capacitor/core';
import type { BackAction } from './back';

/**
 * Conecta el «atrás» del sistema con la navegación de la app y devuelve la función de limpieza.
 * - Web/PWA: se intercepta el historial del navegador.
 * - App Android: se usa el evento `backButton`; en Inicio la app pasa a segundo plano.
 */
export function bindSystemBack(handleBack: () => BackAction): () => void {
  if (Capacitor.isNativePlatform()) {
    let removed = false;
    let remove: (() => void) | null = null;
    void import('@capacitor/app').then(({ App }) =>
      App.addListener('backButton', () => {
        if (handleBack() === 'root') void App.minimizeApp();
      }).then((h) => {
        remove = () => void h.remove();
        if (removed) remove();
      }),
    );
    return () => {
      removed = true;
      remove?.();
    };
  }

  history.pushState({ trap: true }, '');
  const onPop = () => {
    history.pushState({ trap: true }, '');
    handleBack();
  };
  window.addEventListener('popstate', onPop);
  return () => window.removeEventListener('popstate', onPop);
}
