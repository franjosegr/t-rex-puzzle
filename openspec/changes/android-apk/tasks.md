# Tasks

## 1. Build web compatible con nativo

- [x] 1.1 Añadir el modo `native` a `vite.config.ts` (sin `VitePWA`) y registrar el service worker en `src/main.tsx` solo fuera de ese modo; verificar que `vite build --mode native` no genera `sw.js` ni `manifest.webmanifest` y que `npm run build` sigue generándolos
- [x] 1.2 Extraer la lógica de «atrás» de `src/app.tsx` a una función `handleBack()` reutilizable, sin cambiar el comportamiento web; verificar que `npm test` y `npm run lint` pasan y que en el navegador el atrás sigue funcionando igual (pantallas y confirmación en partida)

## 2. Proyecto Android con Capacitor

- [x] 2.1 Instalar `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` y `@capacitor/app`, crear `capacitor.config.ts` (`appId` `io.github.franjosegr.trexpuzzle`, `appName` «T-Rex Puzzle», `webDir` `dist`) y el script `build:android`; generar `android/` con `cap add android`; verificar que `npm run build:android` copia `dist/` en `android/app/src/main/assets/public`
- [x] 2.2 Conectar `backButton` de `@capacitor/app` con `handleBack()` y `App.minimizeApp()` en Inicio, sin la trampa de `history` en nativo; verificar con tests unitarios de la decisión de atrás (pila > 1, partida en curso, Inicio)
- [x] 2.3 Configurar `AndroidManifest`: permiso `CAMERA`, orientación libre, pantalla completa sin barra de estado; verificar en el manifiesto fusionado de la build de CI
- [x] 2.4 Generar los iconos adaptativos y la pantalla de arranque de Android desde el SVG del T-Rex (script `npm run icons:android` con `sharp`, en lugar de `@capacitor/assets`, para no añadir dependencias); verificar que existen las variantes `mipmap-*` en `android/app/src/main/res`
- [x] 2.5 Calcular `versionName`/`versionCode` desde `package.json` en `android/app/build.gradle` y configurar la firma `release` desde variables de entorno (que falle de forma clara si faltan); verificar que el `.gitignore` excluye keystores y builds de Android

## 3. Firma y CI

- [x] 3.1 Generar la keystore PKCS12 (con `openssl`, sin JDK), que el usuario cargue los cuatro secretos (el token de `gh` no tiene permiso) y entregarle la keystore y la contraseña para su copia de seguridad; verificar que la huella SHA-256 del certificado de la APK de CI coincide con la de la keystore
- [x] 3.2 Crear `.github/workflows/android.yml` (tests, lint, build nativa, `assembleRelease` firmado, comprobación etiqueta = versión, Release con `t-rex-puzzle.apk`; con `workflow_dispatch` solo artefacto); verificar con una ejecución manual que produce una APK firmada (`apksigner verify` en el workflow)

## 4. Documentación

- [x] 4.1 Ampliar el README: descargar e instalar la APK (incluido instalar sin internet copiándola por cable), actualizar, diferencias con la PWA (datos separados), cómo sacar una versión (`version` + etiqueta) y la advertencia de guardar la keystore; verificar que los enlaces de descarga apuntan a `releases/latest/download/t-rex-puzzle.apk`

## 5. Publicación y prueba real

- [x] 5.1 Subir la versión a `1.1.0`, etiquetar `v1.1.0` y verificar que la Release se crea con la APK y que la URL fija la descarga
- [ ] 5.2 Instalar la APK en la tablet y en un móvil Android y recorrer los escenarios de la spec `android-app` en modo avión desde el primer arranque (cámara, galería, botón atrás, giro, partida completa); anotar las incidencias y corregirlas
- [ ] 5.3 Publicar `v1.1.1` con cualquier cambio menor e instalarla encima; verificar que se conservan fotos, estadísticas y ajustes

## Workflow follow-up

- Archivar este cambio con `/openspec-archive-change` cuando la APK esté probada en los dispositivos reales.
