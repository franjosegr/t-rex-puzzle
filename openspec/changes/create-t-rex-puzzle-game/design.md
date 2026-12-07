# Design

## Context

Repositorio vacío salvo la configuración de OpenSpec. El objetivo (ver proposal.md) es un regalo: una app de puzzles para una niña pequeña, usada sobre todo en móvil/tablet táctil, sin publicación, sin backend y sin cuentas. Los requisitos están en `specs/` (image-library, puzzle-generation, puzzle-play, player-stats, app-shell). Restricciones clave: funcionar offline, instalarse fácilmente en Android e iOS sin tiendas, y que todo el estado viva en el dispositivo.

## Goals / Non-Goals

**Goals:**
- Una sola base de código web que funcione en Android, iOS (iPad/iPhone) y escritorio.
- Lógica del puzzle (rejilla, formas, encaje, estadísticas) separada de la UI y cubierta con tests unitarios.
- Arrastre fluido hasta 100 piezas en un móvil de gama media.
- Despliegue trivial como sitio estático.

**Non-Goals:**
- Backend, sincronización o analítica remota.
- Soporte de navegadores antiguos (se apunta a Chrome/Safari/Firefox de los últimos 2 años).
- Internacionalización: solo español (los textos se centralizan en un fichero para facilitarlo en el futuro).

## Decisions

### 1. PWA con Vite + TypeScript + Preact
- **Elección**: aplicación web progresiva construida con Vite, TypeScript y Preact (UI de pantallas), con `vite-plugin-pwa` (Workbox) para manifest y service worker con precarga de todos los assets.
- **Por qué**: se instala desde el navegador en Android e iOS sin tiendas ni cuentas de desarrollador; una sola base de código; Preact da componentes y estado con ~4 KB.
- **Alternativas**: app nativa / Flutter / Capacitor (requiere compilar e instalar APK/IPA; en iOS exige cuenta de desarrollador o reinstalar cada 7 días) → descartadas para un regalo sin publicar. Vanilla TS sin framework → posible, pero 6 pantallas con estado se mantienen peor. React → más peso sin ventaja aquí.

### 2. Tablero en Canvas 2D, UI en DOM
- **Elección**: el tablero y las piezas se pintan en un único `<canvas>` (con `devicePixelRatio`), el resto de pantallas y los controles del juego son DOM.
- **Por qué**: con 100 piezas de forma irregular, un canvas con piezas pre-renderizadas es más fluido y predecible que 100 elementos DOM/SVG con `clip-path`; la detección de toque se hace con `Path2D` + `isPointInPath`.
- **Detalle**: al generar el puzzle cada pieza se pre-renderiza una vez en un `OffscreenCanvas`/canvas propio (imagen recortada por su `Path2D` + contorno suave). Durante el arrastre solo se redibuja la escena con `requestAnimationFrame`; las piezas fijadas se “hornean” en una capa de fondo para no redibujarlas.
- **Alternativas**: SVG (más simple, peor rendimiento con muchas piezas en móviles modestos); WebGL/Pixi (sobredimensionado).

### 3. Generación de la rejilla y las formas
- **Rejilla**: para N piezas y proporción `r = ancho/alto`, se prueban todas las combinaciones filas×columnas con producto cercano a N y se elige la que minimiza `|filas·columnas − N|` y, a igualdad, la desviación de la relación de aspecto de la pieza respecto a 1. Si el producto ≠ N, la UI muestra el número real (spec puzzle-generation).
- **Formas**: cada borde interior entre dos piezas recibe al azar un saliente o entrante (curva Bézier clásica de pestaña con ligera variación aleatoria); la pieza vecina usa el mismo borde invertido, así encajan. Bordes exteriores rectos. Un generador con semilla permite reproducir el puzzle al reanudar.
- **Modo “Faltan piezas”**: se eligen al azar K piezas (Fisher–Yates con la misma semilla); el resto se marca como colocadas desde el inicio.

### 4. Interacción con Pointer Events
- **Elección**: `pointerdown/move/up` con `setPointerCapture`, seguimiento de un único `pointerId` activo, `touch-action: none` en el tablero, y `overscroll-behavior: none`, `user-select: none`, `-webkit-touch-callout: none` a nivel global.
- **Encaje**: al soltar, si la distancia a la posición correcta < 35 % del lado menor de la pieza, se anima hasta su sitio y se fija. Sin penalización por fallar.
- **Disposición**: tablero escalado para caber en la parte superior (vertical) o izquierda (horizontal); las piezas sueltas se reparten en la bandeja; al cambiar orientación las posiciones se guardan en coordenadas normalizadas del tablero/bandeja para recolocarlas.

### 5. Persistencia local con IndexedDB
- **Elección**: IndexedDB mediante la librería `idb` con almacenes: `images` (blobs propios + miniatura), `stats` (contadores agregados, récords, medallas), `history` (partidas terminadas, se guardan todas, la UI muestra las 10 últimas), `session` (partida en curso: semilla, configuración, estado de piezas, tiempo) y `settings`.
- **Por qué**: los blobs de imagen no caben bien en `localStorage`; IndexedDB es asíncrono y persistente. Se solicita `navigator.storage.persist()` para reducir el riesgo de que el navegador borre los datos.
- **Versionado**: esquema con número de versión y migraciones en `onupgradeneeded`, para que actualizar la app no pierda estadísticas (spec player-stats).
- **Estadísticas como eventos**: la lógica de stats es una función pura `aplicarEvento(stats, evento)` (empezado, pieza colocada, pista usada, terminado) que devuelve el nuevo estado y las medallas nuevas; fácil de testear.

### 6. Procesado de imágenes en el cliente
- Lectura con `<input type="file" accept="image/*">` (con `capture` opcional para cámara); decodificación con `createImageBitmap(file, { imageOrientation: 'from-image' })` para respetar la orientación EXIF.
- Pantalla de ajuste con gestos de desplazar/pellizcar; el recorte final se exporta a canvas con lado mayor ≤ 2048 px, en WebP/JPEG (calidad ~0.85), más una miniatura de ~256 px.

### 7. Assets propios y sonidos
- Las 8+ imágenes incluidas serán ilustraciones de dinosaurios originales (SVG/PNG creados para el proyecto o con licencia libre CC0 verificada), rasterizadas a ~1600 px, para no infringir derechos.
- Sonidos cortos (coger, encajar, completar, medalla) en ficheros pequeños con licencia CC0 o sintetizados con Web Audio; un único `AudioContext` desbloqueado en el primer toque (requisito de iOS).
- Celebración con confeti en canvas (sin dependencias pesadas).

### 8. Calidad y pruebas
- Vitest para la lógica pura: rejilla, generación de bordes complementarios, selección de piezas que faltan, encaje, reductor de estadísticas y medallas, migraciones.
- Prueba manual guiada en dispositivos reales (un Android y un iPad/iPhone) siguiendo los escenarios de las specs; Lighthouse PWA para instalabilidad/offline.

### 9. Despliegue
- Build estático (`dist/`) publicado en un hosting estático con HTTPS (p. ej. GitHub Pages o Netlify, enlace no difundido) — HTTPS es obligatorio para el service worker y para instalar la PWA. Después de instalar en el dispositivo funciona sin red.
- Alternativa sin hosting: servidor local en la red de casa con certificado; menos práctico, se documenta como opción.

## Risks / Trade-offs

- [iOS puede borrar datos de PWAs no usadas durante semanas] → `navigator.storage.persist()`, instalar en pantalla de inicio (en iOS las PWAs instaladas tienen almacenamiento más estable) y opción futura de exportar estadísticas.
- [Rendimiento de 100 piezas con formas irregulares en móviles modestos] → piezas pre-renderizadas, capa de fondo para piezas fijas, redibujar solo durante la interacción; limitar el tamaño de render de la imagen a la resolución del tablero.
- [Piezas muy pequeñas con 100 piezas en un móvil, difíciles de coger para una niña] → umbral de encaje generoso, ampliar la pieza al cogerla, área de toque ampliada alrededor de cada pieza; los niveles predefinidos llegan solo hasta 36.
- [Sonido bloqueado en iOS hasta interacción] → desbloquear el `AudioContext` en el primer toque de la pantalla de inicio.
- [Fotos de cámara muy grandes consumen memoria al decodificar] → reducir inmediatamente tras decodificar y liberar el `ImageBitmap` original (`close()`).
- [Derechos de las imágenes incluidas] → usar solo ilustraciones propias o CC0 y anotar la procedencia en un fichero de créditos.

## Migration Plan

Proyecto nuevo, sin migración. Para actualizar: publicar un nuevo build; el service worker descarga la nueva versión y se aplica en la siguiente apertura (modo `autoUpdate`). Rollback: volver a publicar el build anterior. Los datos en IndexedDB se mantienen gracias al versionado del esquema.

## Open Questions

- Paleta de colores y personaje mascota (¿un T-Rex dibujado como guía/animador?): afecta solo al aspecto visual.
- Hosting concreto (GitHub Pages, Netlify u otro): no cambia la arquitectura.
- Imágenes concretas incluidas: se pueden sustituir en cualquier momento por otras (incluidas fotos familiares predefinidas).
