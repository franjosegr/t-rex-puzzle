import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { App } from './app';
import './styles.css';

// Evita menús contextuales (guardar imagen, etc.) y el zoom con gestos en iOS.
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

registerSW({ immediate: true });

render(<App />, document.getElementById('app')!);
