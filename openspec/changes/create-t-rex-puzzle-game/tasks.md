# Tasks

## 1. Base del proyecto

- [x] 1.1 Crear proyecto Vite + TypeScript + Preact con estructura `src/core` (lógica pura), `src/storage`, `src/ui/screens`, `src/ui/board`, `src/assets`; verificar que `npm run dev` y `npm run build` funcionan
- [x] 1.2 Añadir Vitest, ESLint y Prettier con scripts `test`, `lint`, `format`; verificar que `npm test` ejecuta un test de ejemplo
- [x] 1.3 Configurar estilos globales infantiles (tipografía grande, paleta, tamaños táctiles ≥ 48 px) y protecciones de gestos (`touch-action`, `overscroll-behavior`, `user-select`, `-webkit-touch-callout`); verificar en el emulador móvil del navegador que no hay zoom, selección ni recarga al deslizar
- [x] 1.4 Crear fichero central de textos en español y documentar en README cómo arrancar, testear y construir; verificar que los comandos del README funcionan tal cual

## 2. Almacenamiento local

- [x] 2.1 Implementar la base IndexedDB (`idb`) con almacenes `images`, `stats`, `history`, `session`, `settings`, versión de esquema y migraciones; verificar con tests (fake-indexeddb) que abre, guarda y lee cada almacén
- [x] 2.2 Solicitar `navigator.storage.persist()` al arrancar y repositorio de ajustes (sonido, imagen guía por defecto, último nivel); verificar con test que los ajustes persisten tras reabrir la base

## 3. Generación del puzzle (lógica pura)

- [x] 3.1 Implementar generador aleatorio con semilla; verificar con test que la misma semilla produce la misma secuencia
- [x] 3.2 Implementar el cálculo de rejilla filas × columnas para N y proporción de imagen; verificar con tests los casos de la spec (9 → 3×3, 7 horizontal → 8 = 2×4, 6 vertical → 3×2, límites 2 y 100)
- [x] 3.3 Definir niveles predefinidos (4, 9, 16, 25, 36) y validación del número personalizado (2–100); verificar con tests
- [x] 3.4 Implementar la generación de bordes (salientes/entrantes complementarios, bordes exteriores rectos) y construcción del `Path2D` de cada pieza; verificar con tests que cada borde interior es inverso en la pieza vecina y que los bordes exteriores son rectos
- [x] 3.5 Implementar la configuración de modo de juego y la selección aleatoria de K piezas que faltan (1 ≤ K ≤ total−1, ajuste del rango al cambiar el tamaño); verificar con tests

## 4. Imágenes

- [x] 4.1 Crear o conseguir (CC0) al menos 8 ilustraciones de dinosaurios, optimizarlas (~1600 px, WebP) con miniaturas, y registrar su procedencia en `CREDITS.md`; verificar que se incluyen en el build
- [x] 4.2 Implementar pantalla "Elegir imagen" con miniaturas grandes de imágenes incluidas y propias; verificar visualmente en 360 px y en tablet
- [x] 4.3 Implementar añadir imagen desde galería/cámara con `createImageBitmap` respetando orientación EXIF y aviso amable si el archivo no es válido; verificar con una foto girada y con un archivo no imagen
- [x] 4.4 Implementar pantalla de ajuste con desplazar/pellizcar y marco de proporción, exportando a ≤ 2048 px + miniatura; verificar con test del cálculo de escalado y manualmente con una foto 4000×3000
- [x] 4.5 Guardar, listar y borrar (pulsación larga + confirmación) imágenes propias; verificar que persisten tras recargar y que las incluidas no se pueden borrar

## 5. Tablero y juego

- [x] 5.1 Implementar el render del tablero en canvas con `devicePixelRatio`, pre-renderizado de piezas y capa de fondo para piezas fijas; verificar que un puzzle de 100 piezas se genera en < 2 s en el perfil de CPU ralentizada del navegador
- [x] 5.2 Implementar el layout tablero + bandeja adaptado a vertical/horizontal con posiciones normalizadas; verificar que al girar se conserva el estado
- [x] 5.3 Implementar arrastre con Pointer Events (un solo puntero activo, pieza resaltada y por encima, área de toque ampliada); verificar manualmente en un dispositivo táctil y con test de la detección de pieza bajo el dedo
- [x] 5.4 Implementar encaje automático (umbral 35 %), animación de colocación y fijado; verificar con tests de la función de encaje y manualmente
- [x] 5.5 Implementar el modo "Faltan piezas" en el tablero (piezas ya colocadas + huecos vacíos); verificar el escenario 16 piezas / 3 faltan
- [x] 5.6 Añadir contador de progreso, imagen guía, ver referencia manteniendo pulsado y pista animada; verificar cada ayuda en el navegador
- [x] 5.7 Implementar detección de puzzle completado y celebración (confeti, mensaje a T-Reneitor, tiempo, "Otra vez" / "Otra imagen"); verificar completando un puzzle de 4 piezas
- [x] 5.8 Guardar automáticamente la partida en curso (semilla, configuración, estado de piezas, tiempo pausado cuando la app no está visible) y "Continuar" en Inicio; verificar cerrando y reabriendo a mitad de partida
- [x] 5.9 Añadir botón de salir con confirmación grande "Seguir jugando" / "Salir"; verificar que un toque accidental no sale

## 6. Estadísticas de T-Reneitor

- [x] 6.1 Implementar el reductor puro de eventos de estadísticas (empezado, pieza colocada, pista, terminado, abandonado), récords por nivel y medallas; verificar con tests los escenarios de la spec (9 piezas en 2:00, faltan 3 de 16 suma 3, nuevo récord, primera medalla)
- [x] 6.2 Conectar el juego con el registro de eventos y el historial persistente; verificar que los contadores se mantienen tras recargar
- [x] 6.3 Implementar la pantalla "Mis logros" (contadores, mejores tiempos, últimas 10 partidas con miniatura, medallas en color/gris, estado vacío); verificar visualmente con datos vacíos y con datos
- [x] 6.4 Mostrar en la celebración "¡Nuevo récord!" y medallas nuevas; verificar al batir un tiempo

## 7. Armazón de la app, sonidos y ajustes

- [x] 7.1 Implementar navegación entre Inicio, Elegir imagen, Configurar puzzle, Jugar, Mis logros y Ajustes con botón atrás; verificar que se empieza a jugar en ≤ 3 toques desde Inicio
- [x] 7.2 Implementar la pantalla Configurar puzzle (niveles con icono, personalizado con −/+ y deslizador, modo de juego, piezas que faltan, número real de piezas); verificar los escenarios de la spec puzzle-generation en la UI
- [ ] 7.3 Añadir sonidos (coger, encajar, completar, medalla) con `AudioContext` desbloqueado en el primer toque y respetando el ajuste de silencio; verificar en iOS/Safari y con sonido desactivado
- [x] 7.4 Implementar Ajustes (sonido, imagen guía por defecto, reiniciar estadísticas con pulsación larga + confirmación sin borrar imágenes); verificar que el reinicio deja todo a cero y conserva imágenes propias
- [x] 7.5 Configurar `vite-plugin-pwa` (manifest, iconos de T-Rex, pantalla completa, precarga de assets, `autoUpdate`); verificar con Lighthouse que es instalable y que funciona en modo offline

## 8. Integración y entrega

- [ ] 8.1 Desplegar el build en un hosting estático con HTTPS y documentar en README cómo instalarla en Android e iOS; verificar la instalación en ambos
- [ ] 8.2 Prueba completa en un móvil Android y un iPad/iPhone reales recorriendo los escenarios de todas las specs (incluido modo avión y puzzle de 100 piezas fluido); verificar y anotar incidencias corregidas
- [x] 8.3 Ejecutar `npm test`, `npm run lint` y `npm run build` sin errores; verificar la salida limpia

## Workflow follow-up

- Archivar el cambio con `/openspec-archive-change` cuando la app esté entregada y revisada.
