# Spec Delta

## Purpose

Convierte una imagen elegida en un puzzle de N piezas según un nivel de dificultad predefinido o un número personalizado, y define el modo de juego: puzzle completo o puzzle al que solo le faltan algunas piezas.

## ADDED Requirements

### Requirement: Niveles de dificultad predefinidos
La aplicación SHALL ofrecer cinco niveles predefinidos, identificados con un icono, un nombre y el número de piezas: Muy fácil (4), Fácil (9), Medio (16), Difícil (25) y Experto (36).

#### Scenario: Elegir un nivel
- **WHEN** el usuario elige una imagen y toca el nivel "Fácil"
- **THEN** se genera un puzzle de 9 piezas (3 × 3) con esa imagen

#### Scenario: Recordar el último nivel
- **WHEN** el usuario vuelve a la pantalla de configuración después de haber jugado en "Medio"
- **THEN** "Medio" aparece preseleccionado

### Requirement: Número de piezas personalizado
La aplicación SHALL permitir elegir un número personalizado de piezas entre 2 y 100 mediante controles táctiles grandes (botones − / + y deslizador) sin necesidad de teclado.

#### Scenario: Valor dentro del rango
- **WHEN** el usuario elige el modo personalizado y fija 12 piezas
- **THEN** el puzzle generado tiene 12 piezas

#### Scenario: Límites
- **WHEN** el usuario intenta bajar de 2 o subir de 100 piezas
- **THEN** el valor se queda en el límite y el botón correspondiente aparece desactivado

### Requirement: Rejilla adaptada a la imagen
El puzzle SHALL dividirse en una rejilla de filas × columnas cuyas piezas sean lo más cuadradas posible según la proporción de la imagen; si N no admite una rejilla así, se SHALL usar la rejilla más cercana y mostrar el número real de piezas antes de empezar.

#### Scenario: Número que no encaja exactamente
- **WHEN** el usuario pide 7 piezas para una imagen horizontal
- **THEN** antes de empezar se muestra el número real de piezas de la rejilla elegida (por ejemplo, 8 = 2 × 4)

#### Scenario: Imagen vertical
- **WHEN** se generan 6 piezas para una imagen vertical
- **THEN** la rejilla tiene más filas que columnas (3 × 2)

### Requirement: Forma de las piezas
Las piezas SHALL tener forma de pieza de puzzle clásica (salientes y entrantes) generada aleatoriamente para cada partida, de forma que piezas vecinas encajen visualmente entre sí y los bordes exteriores del puzzle sean rectos.

#### Scenario: Bordes del puzzle
- **WHEN** se genera cualquier puzzle
- **THEN** las piezas de los bordes tienen recto el lado que da al exterior

#### Scenario: Partidas distintas
- **WHEN** se generan dos puzzles con la misma imagen y el mismo número de piezas
- **THEN** la disposición de salientes y entrantes puede ser distinta en cada uno

### Requirement: Modo de juego
Antes de empezar, el usuario SHALL elegir entre "Puzzle completo" (todas las piezas por colocar) y "Faltan piezas" (el puzzle aparece montado salvo N piezas por colocar); por defecto se SHALL usar "Puzzle completo".

#### Scenario: Puzzle completo
- **WHEN** el usuario empieza un puzzle de 16 piezas en modo "Puzzle completo"
- **THEN** las 16 piezas están fuera de su sitio y el tablero está vacío

#### Scenario: Faltan piezas
- **WHEN** el usuario empieza un puzzle de 16 piezas en modo "Faltan piezas" con 3 piezas que faltan
- **THEN** 13 piezas están ya colocadas, 3 huecos están vacíos y hay 3 piezas sueltas por colocar

### Requirement: Número de piezas que faltan
En el modo "Faltan piezas", el número de piezas que faltan SHALL poder elegirse entre 1 y el total de piezas menos 1, y las piezas que faltan SHALL elegirse al azar en cada partida.

#### Scenario: Valor por defecto
- **WHEN** el usuario activa "Faltan piezas" en un puzzle de 9 piezas
- **THEN** se propone un valor inicial de piezas que faltan dentro del rango 1–8

#### Scenario: Ajuste del rango al cambiar el tamaño
- **WHEN** había elegido 10 piezas que faltan y cambia a un puzzle de 9 piezas
- **THEN** el número de piezas que faltan se reduce a 8
