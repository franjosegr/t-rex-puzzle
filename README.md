# T-Rex Puzzle 🦖🧩

Juego de puzzles táctil para **T-Reneitor**. Convierte dibujos de dinosaurios o fotos propias (de la galería o de la cámara) en puzzles. Se juega con el dedo en el móvil o la tablet y funciona sin conexión.

- **Android:** [descarga la APK](https://github.com/franjosegr/t-rex-puzzle/releases/latest/download/t-rex-puzzle.apk) (funciona en modo avión desde el primer momento; ver [App Android](#app-android-apk-sin-conexión-desde-el-primer-momento)).
- **iPhone / iPad y navegador:** https://franjosegr.github.io/t-rex-puzzle/

- Niveles: Muy fácil (4), Fácil (9), Medio (16), Difícil (25), Experto (36) o personalizado (2–100 piezas).
- Modos: **Puzzle completo** o **Faltan piezas** (el puzzle aparece montado salvo N piezas).
- Ayudas: imagen guía, ver la imagen completa (mantener pulsado «Ver») y pista.
- «Mis logros»: puzzles terminados, piezas colocadas, tiempo jugado, récords por nivel, últimas partidas y medallas.
- Sin login ni servidor: las fotos, la partida en curso y las estadísticas se guardan en el propio dispositivo (IndexedDB).

## Desarrollo

Requisitos: Node.js 20 o superior (24 o superior para `npm run build:android`, que usa Capacitor 9).

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo (también accesible desde el móvil en la red local)
npm test           # tests unitarios (Vitest)
npm run lint       # ESLint
npm run format     # Prettier
npm run build      # compilación de producción en dist/
npm run preview    # servir dist/ para probar la versión final
npm run icons      # regenerar los iconos PNG desde public/favicon.svg
npm run icons:android  # regenerar iconos y pantalla de arranque de Android
npm run build:android  # build web para la app nativa y copiarla a android/ (Capacitor)
```

Estructura:

| Carpeta             | Contenido                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `src/core`          | Lógica pura y testeada: rejilla, formas de pieza, modo de juego, encaje, estadísticas y medallas, encuadre de fotos |
| `src/storage`       | IndexedDB: imágenes propias, ajustes, partida en curso, estadísticas e historial                                    |
| `src/ui/board`      | Motor del tablero en canvas (arrastrar, encajar, pistas)                                                            |
| `src/ui/screens`    | Pantallas: Inicio, Elegir imagen, Ajustar foto, Configurar, Jugar, Mis logros, Ajustes                              |
| `src/assets/images` | Ilustraciones de dinosaurios (originales, ver `CREDITS.md`)                                                         |
| `src/texts.ts`      | Todos los textos de la interfaz                                                                                     |
| `android/`          | Proyecto Android (Capacitor): firma, versión, iconos, pantalla completa                                             |

Para depurar, añade `?debug` a la URL: expone `window.__board` con la posición de las piezas.

## App Android (APK): sin conexión desde el primer momento

Para tablets y móviles Android que están **siempre en modo avión**: el juego va entero dentro de la APK, así que funciona sin haber tenido nunca internet.

**Descarga (siempre la última versión):** https://github.com/franjosegr/t-rex-puzzle/releases/latest/download/t-rex-puzzle.apk

### Instalar

1. Abre el enlace de descarga en el Android. También puedes descargarla en un ordenador o en otro móvil y pasarla al dispositivo por cable, Bluetooth, WhatsApp, etc.: el dispositivo no necesita internet.
2. Toca el fichero descargado. Android pedirá permiso para **instalar apps desconocidas** desde esa app (Chrome, Archivos…): actívalo y vuelve atrás.
3. Toca «Instalar». Aparece el icono del T-Rex. Si quieres, vuelve a desactivar el permiso de apps desconocidas.
4. Ya puedes poner el modo avión: todo funciona sin conexión, incluidas la cámara y la galería.

### Actualizar

Descarga la APK nueva e instálala igual, **sin desinstalar la anterior**: se instala encima y se conservan fotos, logros y ajustes. Desinstalar la app borra sus datos.

> La app Android y la versión web (PWA) guardan los datos por separado: las fotos y logros de una no aparecen en la otra.
>
> Android muestra la app con su «WebView» del sistema. En dispositivos que nunca se conectan conviene actualizar de vez en cuando el sistema y «Android System WebView» desde Play Store.

### Sacar una versión nueva (desarrollo)

1. Sube `version` en `package.json` (por ejemplo `1.1.0` → `1.2.0`). El `versionCode` de Android se calcula solo a partir de ella y siempre tiene que crecer.
2. Haz commit en `main` y crea la etiqueta igual a la versión: `git tag v1.2.0 && git push origin v1.2.0`.
3. El workflow `.github/workflows/android.yml` pasa los tests, compila y **firma** la APK y crea la Release con `t-rex-puzzle.apk`. En cada push a una rama distinta de `main` (o pull request) compila la APK y la deja como artefacto para probarla antes de publicar.

**Clave de firma:** todas las versiones deben firmarse con la **misma clave** o Android no dejará instalarlas encima. Vive en los secretos del repositorio (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) y **debe haber una copia de seguridad fuera de GitHub**. Si se pierde, no se pueden publicar actualizaciones: habría que desinstalar la app y se perderían los datos. Nunca se sube al repositorio (`*.p12` y `.clave-android/` están en `.gitignore`).

## Versión web (PWA): publicar e instalar en el móvil o la tablet

La app es una PWA: hay que servirla **una vez** por HTTPS para instalarla. Después funciona sin conexión.

1. Cada push a `main` pasa los tests y publica la app en GitHub Pages automáticamente (`.github/workflows/deploy.yml`): **https://franjosegr.github.io/t-rex-puzzle/**. Alternativa: `npm run build` y subir `dist/` a cualquier hosting estático con HTTPS (las rutas son relativas).
2. **Android (Chrome):** abre la URL, menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».
3. **iPhone / iPad (Safari):** abre la URL, botón Compartir → «Añadir a pantalla de inicio».
4. Abre la app desde su icono una vez con conexión. A partir de ahí funciona también en modo avión.

Las actualizaciones se aplican solas: al publicar un build nuevo, la app lo descarga y lo usa en la siguiente apertura.

> Los datos (fotos y estadísticas) viven en el navegador del dispositivo. Si se borran los datos del navegador o se desinstala la app, se pierden. En iOS conviene usarla siempre desde el icono instalado.
