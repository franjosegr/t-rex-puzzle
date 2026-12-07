# Proposal

## Why

Se quiere regalar a una niña pequeña un juego de puzzles hecho a medida: que pueda convertir sus propias fotos (o imágenes incluidas) en puzzles, que sea educativo, muy fácil de usar con el dedo en un móvil o tablet, y que no requiera publicación, cuentas ni conexión. El repositorio está vacío (solo configuración de OpenSpec), así que este cambio define la primera versión completa de la aplicación.

## What Changes

- Nueva aplicación web instalable (PWA) que funciona sin conexión en móvil y tablet, pensada para uso táctil y con interfaz infantil (botones grandes, iconos, poco texto, sonidos y animaciones de refuerzo).
- Selección de imagen: galería de imágenes incluidas (temática dinosaurios / T-Rex), foto desde la galería del dispositivo o desde la cámara. Las imágenes propias se guardan localmente para reutilizarlas.
- Generación de puzzles a partir de cualquier imagen, con niveles de dificultad predefinidos (p. ej. Muy fácil 4, Fácil 9, Medio 16, Difícil 25 piezas) y un modo personalizado de N piezas (rejilla calculada a partir de N y de la proporción de la imagen).
- Dos modos de juego:
  - **Puzzle completo**: todas las piezas empiezan desordenadas y hay que colocarlas todas.
  - **Piezas que faltan**: el puzzle aparece montado salvo N piezas, que hay que colocar en su hueco.
- Mecánica táctil de arrastrar y soltar con "imán" (las piezas encajan solas cerca de su sitio), imagen guía semitransparente opcional, pista que señala dónde va una pieza, y celebración al terminar.
- Elementos educativos ligeros: contador de piezas con números grandes, felicitaciones y medallas, ayudas graduales (imagen guía, pista) y progresión de dificultad que trabaja percepción espacial y motricidad fina.
- Registro de estadísticas local para un único usuario genérico **T-Reneitor**: puzzles empezados y terminados, piezas colocadas, tiempo jugado, mejores tiempos por dificultad, historial reciente, con una pantalla de "Mis logros" sencilla.
- Sin login, sin servidor, sin publicación en tiendas: todo se guarda en el propio dispositivo.

## Capabilities

### New Capabilities
- `image-library`: obtención y gestión de imágenes para puzzles (imágenes incluidas, galería del dispositivo, cámara), recorte/ajuste y almacenamiento local de las imágenes propias.
- `puzzle-generation`: conversión de una imagen en un puzzle de N piezas, niveles de dificultad predefinidos, modo personalizado y configuración del modo de juego (completo o piezas que faltan).
- `puzzle-play`: experiencia de juego táctil: arrastrar y soltar, encaje automático, ayudas (imagen guía, pista), pausa/reanudación, detección de puzzle completado y celebración.
- `player-stats`: registro local de la actividad del usuario genérico T-Reneitor y pantalla de estadísticas/logros.
- `app-shell`: aplicación instalable y offline (PWA), navegación infantil entre pantallas, ajustes básicos (sonido) y adaptación a móvil/tablet en vertical y horizontal.

### Modified Capabilities
<!-- Ninguna: no existen especificaciones previas en el proyecto. -->

## Impact

- Proyecto nuevo (greenfield): se añade código de frontend, assets (imágenes de dinosaurios, sonidos, iconos) y configuración de build.
- Dependencias previstas: herramienta de build web (Vite + TypeScript) y soporte PWA; sin backend ni servicios externos.
- Datos: almacenamiento únicamente local en el navegador (IndexedDB/localStorage); borrar los datos del navegador borra imágenes propias y estadísticas.
- Despliegue: cualquier hosting estático (o servidor local) para instalarla una vez en el dispositivo; después funciona sin conexión.

## Fuera de alcance

- Cuentas, varios perfiles, sincronización entre dispositivos o nube.
- Publicación en App Store / Google Play.
- Rotación de piezas, modo multijugador o ranking online (posibles mejoras futuras).
