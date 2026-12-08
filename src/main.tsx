import { render } from 'preact';
import { App } from './app';
import './styles.css';

// Evita menús contextuales (guardar imagen, etc.) y el zoom con gestos en iOS.
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

// En la app nativa (build `--mode native`) todo va dentro de la APK: no hay service worker.
if (import.meta.env.MODE !== 'native') {
  void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
}

render(<App />, document.getElementById('app')!);
