# Design

## Context

El juego es una SPA de Preact compilada con Vite (`base: './'`, rutas relativas) y PWA con `vite-plugin-pwa`. Guarda todos los datos en IndexedDB (`idb`) y no depende de ningún recurso externo: las imágenes incluidas y los sonidos sintetizados van en el bundle. `src/app.tsx` ya gestiona el «atrás» del navegador: mete una entrada en `history` y la intercepta en `popstate`, que llama al `backHandler` de la partida o saca una pantalla de la pila. En este ordenador no hay JDK ni SDK de Android. El repositorio ya publica en GitHub Pages con `.github/workflows/deploy.yml`.

## Goals / Non-Goals

**Goals:**
- Un único código web para la PWA y la APK, sin ramas de UI distintas.
- Compilación de la APK reproducible en CI, sin herramientas Android locales.
- Una identidad de firma estable durante toda la vida de la app.

**Non-Goals:**
- Que la propia app compruebe si hay actualizaciones (necesitaría red).
- Publicar en tiendas o compilar AAB.
- Tests automáticos en emulador dentro de CI.

## Decisions

### 1. Capacitor en lugar de TWA (Bubblewrap) o WebView propio
Capacitor copia `dist/` dentro de la APK y la sirve desde un origen local (`https://localhost`). El primer arranque no necesita red. Una **TWA** abre la URL de GitHub Pages dentro de Chrome, así que el primer uso, o el uso después de borrar datos, necesita conexión. Eso es justo lo que se quiere evitar. Un **WebView escrito a mano** obligaría a mantener código Java/Kotlin propio para cosas que Capacitor ya resuelve: selector de ficheros, cámara y botón atrás.

- **Configuración:** `appId` `io.github.franjosegr.trexpuzzle`, `appName` «T-Rex Puzzle», `webDir` `dist`.
- **Versionado:** la carpeta `android/` generada se versiona en el repo, como recomienda Capacitor, para mantener la firma, los iconos y el `versionCode`.
- **Versión de Capacitor:** la estable actual, con su `minSdk` por defecto.

### 2. Build nativa sin service worker
En la app nativa el service worker no aporta nada (los ficheros ya están en la APK) y puede dar problemas en el origen local. Se añade un modo de Vite `--mode native`:
- `vite.config.ts` excluye `VitePWA` en ese modo.
- `src/main.tsx` registra el SW solo si `import.meta.env.MODE !== 'native'`, cargando `virtual:pwa-register` con un `import()` dinámico protegido.

El script `build:android` ejecuta `tsc -b && vite build --mode native && cap sync android`. La build web normal no cambia.

### 3. Botón atrás con `@capacitor/app`
Se extrae la lógica de `onPop` a una función `handleBack()`. En nativo se escucha `App.addListener('backButton', …)`. Con ese listener, Capacitor ya no hace su navegación por defecto:
- Si hay `backHandler` o más de una pantalla en la pila, se llama a `handleBack()`.
- En Inicio se llama a `App.minimizeApp()`.

En nativo no se usa la trampa de `history.pushState`, porque si no el WebView siempre «podría ir atrás». La detección usa `Capacitor.isNativePlatform()`.

### 4. Cámara y galería
Los `<input type="file">` actuales se mantienen. El `WebChromeClient` de Capacitor implementa `onShowFileChooser`:
- `capture="environment"` lanza la cámara.
- Sin `capture`, abre el selector de imágenes.

Se declara el permiso `CAMERA` en el `AndroidManifest`, porque Capacitor lo pide antes de abrir la cámara cuando está declarado. Si se deniega, el `onChange` simplemente no recibe fichero (no hay error). Alternativa descartada: `@capacitor/camera`. Añade una ruta de código distinta para web y nativo sin ganar nada para este caso.

### 5. Persistencia de datos
IndexedDB en el WebView de la app vive en el directorio de datos privado de la app. Se conserva al actualizar con la misma firma y solo se borra al desinstalar o con «Borrar datos». El origen (`https://localhost`) no cambia entre versiones porque lo fija Capacitor. Por eso **no se cambia nunca** `server.hostname`/`androidScheme`: hacerlo dejaría «huérfano» todo el IndexedDB. `navigator.storage.persist()` se sigue llamando; en WebView es inocuo.

### 6. Firma estable y secretos
- **Generación:** se genera **una vez** una keystore PKCS12 (`trex-release.p12`, alias `trex`, RSA 4096, validez 50 años) con un `keytool` de un JDK portátil descargado al scratchpad. No se instala nada en el sistema.
- **Secretos de GitHub:** `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- **Gradle:** `android/app/build.gradle` lee la firma de variables de entorno. Si no existen, la build `release` falla con un mensaje claro, nunca con firma de debug.
- **Copia de seguridad:** la keystore y sus contraseñas se entregan al usuario para que las guarde fuera del repo. Nunca se versionan (se añade a `.gitignore`).

Alternativa descartada: firmar con la clave de debug de cada runner. Cambia en cada build y rompería las actualizaciones.

### 7. Versionado
La versión sale de `package.json` (`version`):
- `versionName` = `X.Y.Z`.
- `versionCode` = `X*10000 + Y*100 + Z`.

Ambos se calculan en `build.gradle` leyendo `../../package.json`. El workflow comprueba que la etiqueta `vX.Y.Z` coincide con `package.json`. Así una versión mayor siempre tiene `versionCode` mayor, y Android rechaza instalar una versión menor encima.

### 8. Workflow de release
Nuevo `.github/workflows/android.yml`:
- **Disparadores:**
  - `push` de etiquetas `v*`: compila, firma y crea la Release con la APK.
  - `workflow_dispatch`: solo compila y sube la APK como artefacto, para probar.
- **Pasos:**
  1. checkout.
  2. Node 22, `npm ci`, `npm test`, `npm run lint`.
  3. JDK 21 (Temurin) y `android-actions/setup-android`.
  4. `npm run build:android`.
  5. Decodificar la keystore desde el secreto.
  6. `./gradlew assembleRelease`.
  7. Renombrar a `t-rex-puzzle.apk`.
  8. `gh release create` con la APK adjunta.
- **Descarga:** la URL fija es `https://github.com/franjosegr/t-rex-puzzle/releases/latest/download/t-rex-puzzle.apk`. Requiere que el repo sea público (ya lo es para Pages).

### 9. Iconos y pantalla de inicio
Los iconos de Android se generan desde el SVG existente del T-Rex con un script propio (`scripts/android-icons.mjs`, usando `sharp`, que ya estaba instalado), en local, y se versionan en `android/`. Pantalla completa:
- Modo inmersivo en `MainActivity` (`WindowInsetsControllerCompat`): barras del sistema ocultas, solo aparecen un momento al deslizar desde el borde, y se vuelven a ocultar al recuperar el foco. Sin plugin adicional.
- `screenOrientation` sin fijar.
- `android:configChanges` por defecto de Capacitor, para que girar no recree la actividad.

## Risks / Trade-offs

- **[Riesgo] Se pierde la keystore** → no se pueden publicar actualizaciones instalables encima. **Mitigación:** copia en secretos de GitHub más copia de seguridad del usuario; el README lo advierte en negrita.
- **[Riesgo] WebView del sistema muy antiguo** en una tablet que nunca se conecta (Android System WebView no se actualiza en modo avión) → código ES2022 o APIs no soportadas. **Mitigación:** `minSdk` de Capacitor (WebView ≥ 60 para Capacitor 6+); probar en la tablet real; si falla, bajar `build.target` en el modo nativo.
- **[Riesgo] Instalar apps de origen desconocido** asusta a algunos padres → **Mitigación:** README con pasos y capturas. La opción se puede volver a desactivar tras instalar.
- **[Trade-off] Los datos de la PWA no pasan a la app nativa.** Quien ya tenga fotos en la PWA tendrá que volver a añadirlas. Se acepta por el bajo volumen actual.
- **[Trade-off] Sin aviso de actualización dentro de la app.** Para actualizar hay que descargar la APK nueva a mano. Es coherente con un uso sin red.
- **[Riesgo] Cámara en algunos fabricantes** con `capture` en WebView → **Mitigación:** se prueba en dispositivo real; si falla, se cambia a `@capacitor/camera` solo en nativo.

## Migration Plan

1. Fusionar el cambio en `main`: Pages sigue publicando la PWA como hasta ahora.
2. Generar la keystore, cargar los secretos y entregar la copia de seguridad al usuario.
3. Subir `version` a `1.1.0`, etiquetar `v1.1.0` y comprobar que la Release contiene la APK.
4. Instalar en la tablet y en los móviles y verificar los escenarios de la spec.

**Rollback:** borrar la Release. La PWA no se ve afectada.
