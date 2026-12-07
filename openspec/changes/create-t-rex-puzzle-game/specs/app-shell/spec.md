# Spec Delta

## Purpose

Proporciona el armazón de la aplicación: instalable en móvil y tablet, utilizable sin conexión, con navegación sencilla para una niña pequeña, accesible al tacto y con ajustes básicos.

## ADDED Requirements

### Requirement: Instalable y sin conexión
La aplicación SHALL poder añadirse a la pantalla de inicio de Android e iOS con su propio icono y abrirse a pantalla completa, y tras la primera carga SHALL funcionar por completo sin conexión.

#### Scenario: Uso sin red
- **WHEN** la aplicación ya se abrió una vez y el dispositivo está en modo avión
- **THEN** la aplicación se abre desde su icono y se puede jugar con imágenes incluidas y propias

### Requirement: Navegación infantil
La aplicación SHALL organizarse en pocas pantallas (Inicio, Elegir imagen, Configurar puzzle, Jugar, Mis logros, Ajustes), alcanzables con como máximo 3 toques desde Inicio hasta empezar a jugar, con botones identificados por iconos grandes y un texto corto.

#### Scenario: Empezar a jugar rápido
- **WHEN** desde Inicio se toca "Jugar", se elige una imagen y se toca un nivel
- **THEN** el puzzle empieza sin pasos adicionales obligatorios

#### Scenario: Volver atrás
- **WHEN** el usuario está en cualquier pantalla distinta de Inicio y de Jugar
- **THEN** hay un botón visible para volver a la pantalla anterior

### Requirement: Tamaño táctil y legibilidad
Todos los elementos interactivos SHALL tener un área táctil de al menos 48 × 48 px, el texto SHALL ser grande y de alto contraste, y la interfaz SHALL estar en español.

#### Scenario: Botones en un móvil pequeño
- **WHEN** la aplicación se usa en una pantalla de 360 px de ancho
- **THEN** ningún botón tiene un área táctil menor de 48 × 48 px y no hay texto cortado

### Requirement: Protección frente a gestos accidentales
Durante el juego la aplicación SHALL evitar que gestos comunes de la niña provoquen acciones no deseadas: ampliar la página, seleccionar texto, abrir menús contextuales de imagen o recargar al deslizar hacia abajo.

#### Scenario: Pulsación larga sobre una pieza
- **WHEN** se mantiene pulsada una pieza
- **THEN** no aparece el menú del navegador para guardar o compartir la imagen

#### Scenario: Deslizar hacia abajo
- **WHEN** se desliza el dedo hacia abajo desde la parte superior del tablero
- **THEN** la página no se recarga

### Requirement: Ajustes
La aplicación SHALL tener una pantalla de Ajustes con: activar/desactivar sonidos, activar/desactivar la imagen guía por defecto y reiniciar estadísticas; los ajustes SHALL conservarse entre sesiones.

#### Scenario: Silenciar
- **WHEN** se desactivan los sonidos en Ajustes
- **THEN** ninguna acción del juego reproduce sonido, también tras cerrar y abrir la aplicación

### Requirement: Rendimiento fluido
El arrastre de piezas SHALL ser fluido (objetivo 60 fps) en un móvil de gama media con puzzles de hasta 100 piezas, y la generación del puzzle SHALL tardar menos de 2 segundos.

#### Scenario: Puzzle grande
- **WHEN** se juega un puzzle de 100 piezas en un móvil de gama media
- **THEN** la pieza sigue al dedo sin saltos visibles y el puzzle aparece en menos de 2 segundos
