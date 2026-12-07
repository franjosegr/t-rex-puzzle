# T-Rex Puzzle 🦖🧩

Juego de puzzles táctil para **T-Reneitor**. Convierte dibujos de dinosaurios o fotos propias (de la galería o de la cámara) en puzzles. Se juega con el dedo en el móvil o la tablet y funciona sin conexión.

- Niveles: Muy fácil (4), Fácil (9), Medio (16), Difícil (25), Experto (36) o personalizado (2–100 piezas).
- Modos: **Puzzle completo** o **Faltan piezas** (el puzzle aparece montado salvo N piezas).
- Ayudas: imagen guía, ver la imagen completa (mantener pulsado «Ver») y pista.
- «Mis logros»: puzzles terminados, piezas colocadas, tiempo jugado, récords por nivel, últimas partidas y medallas.
- Sin login ni servidor: las fotos, la partida en curso y las estadísticas se guardan en el propio dispositivo (IndexedDB).

## Desarrollo

Requisitos: Node.js 20 o superior.

```bash
npm install        # instalar dependencias
npm run dev        # servidor de desarrollo (también accesible desde el móvil en la red local)
npm test           # tests unitarios (Vitest)
npm run lint       # ESLint
npm run format     # Prettier
npm run build      # compilación de producción en dist/
npm run preview    # servir dist/ para probar la versión final
npm run icons      # regenerar los iconos PNG desde public/favicon.svg
```

Estructura:

| Carpeta | Contenido |
| --- | --- |
| `src/core` | Lógica pura y testeada: rejilla, formas de pieza, modo de juego, encaje, estadísticas y medallas, encuadre de fotos |
| `src/storage` | IndexedDB: imágenes propias, ajustes, partida en curso, estadísticas e historial |
| `src/ui/board` | Motor del tablero en canvas (arrastrar, encajar, pistas) |
| `src/ui/screens` | Pantallas: Inicio, Elegir imagen, Ajustar foto, Configurar, Jugar, Mis logros, Ajustes |
| `src/assets/images` | Ilustraciones de dinosaurios (originales, ver `CREDITS.md`) |
| `src/texts.ts` | Todos los textos de la interfaz |

Para depurar, añade `?debug` a la URL: expone `window.__board` con la posición de las piezas.

## Publicar e instalar en el móvil o la tablet

La app es una PWA: hay que servirla **una vez** por HTTPS para instalarla. Después funciona sin conexión.

1. Cada push a `main` pasa los tests y publica la app en GitHub Pages automáticamente (`.github/workflows/deploy.yml`): **https://franjosegr.github.io/t-rex-puzzle/**. Alternativa: `npm run build` y subir `dist/` a cualquier hosting estático con HTTPS (las rutas son relativas).
2. **Android (Chrome):** abre la URL, menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».
3. **iPhone / iPad (Safari):** abre la URL, botón Compartir → «Añadir a pantalla de inicio».
4. Abre la app desde su icono una vez con conexión. A partir de ahí funciona también en modo avión.

Las actualizaciones se aplican solas: al publicar un build nuevo, la app lo descarga y lo usa en la siguiente apertura.

> Los datos (fotos y estadísticas) viven en el navegador del dispositivo. Si se borran los datos del navegador o se desinstala la app, se pierden. En iOS conviene usarla siempre desde el icono instalado.
