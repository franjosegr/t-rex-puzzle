# Proposal

## Why

Las familias que han probado el juego lo usan en una tablet y en móviles Android que tienen **siempre en modo avión** por seguridad. La PWA funciona sin conexión, pero solo después de abrirla una vez con internet y desde el icono instalado. Eso es frágil: un borrado de datos del navegador o una instalación hecha con prisas deja la app inservible hasta volver a conectarse. Quieren una app que se instale y funcione sin necesitar conexión **en ningún momento**.

## What Changes

- Empaquetar el juego (el mismo código web) como **app Android nativa**. Todos los recursos van dentro de la APK, así que funciona en modo avión desde el primer arranque, sin descargar nada.
- **Compilar la APK automáticamente en GitHub Actions**, ya que no hay Java ni SDK de Android en local. Se publica en **GitHub Releases** como APK descargable, en una dirección fija «última versión».
- **Firmar siempre con la misma clave** de la app, guardada como secreto en GitHub. Así cada versión nueva se instala encima de la anterior conservando fotos y logros.
- Adaptar la app a Android:
  - El **botón/gesto «atrás» del sistema** navega dentro del juego y solo sale de la app desde Inicio.
  - **Pantalla completa** con orientación libre.
  - **Icono y nombre** del T-Rex.
  - **Cámara y galería** funcionando dentro de la app.
  - **No se registra el service worker** en la build nativa.
- La **PWA en GitHub Pages se mantiene** igual para iPhone/iPad y para quien prefiera el navegador.
- Ampliar el README con cómo instalar la APK (permitir «instalar apps desconocidas»), cómo actualizarla y cómo sacar una versión nueva.

Fuera de alcance: publicar en Google Play, una app nativa de iOS y migrar automáticamente los datos de la PWA a la app nativa.

## Capabilities

### New Capabilities
- `android-app`: distribución e instalación del juego como app Android autónoma. Cubre el funcionamiento sin conexión desde la instalación, las actualizaciones que conservan los datos, el comportamiento del botón atrás del sistema, la cámara/galería y la pantalla completa en el dispositivo.

### Modified Capabilities
<!-- Ninguna: la PWA y el resto de capacidades no cambian de comportamiento. -->

## Impact

- **Dependencias nuevas:** Capacitor (core, CLI, Android) y su plugin de App para el botón atrás.
- **Código:**
  - `src/main.tsx`: registrar el service worker solo en web.
  - Navegación de `src/app.tsx`: conectarla al botón atrás.
  - `vite.config.ts`: modo de build nativo.
- **Repositorio:** nueva carpeta `android/` (proyecto Gradle generado y versionado) y `capacitor.config.ts`.
- **CI:** nuevo workflow que compila y firma la APK y crea la Release al etiquetar una versión (`vX.Y.Z`).
- **Secretos de GitHub:** keystore en base64 y sus contraseñas. **Hay que guardar una copia de seguridad de la keystore.** Si se pierde, no se pueden publicar actualizaciones: habría que desinstalar la app y se perderían los datos.
- **Datos:** la app nativa tiene su propio almacenamiento, separado del de la PWA en Chrome.
