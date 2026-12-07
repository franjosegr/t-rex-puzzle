# Spec Delta

## Purpose

Define la experiencia de juego táctil de un puzzle generado: mover piezas con el dedo, encajarlas en su sitio, recibir ayudas adaptadas a una niña pequeña y celebrar al completar el puzzle.

## ADDED Requirements

### Requirement: Tablero y bandeja de piezas
La pantalla de juego SHALL mostrar el tablero con el contorno del puzzle y una zona de piezas sueltas, ambos visibles a la vez sin desplazar la página, tanto en móvil como en tablet y en vertical u horizontal.

#### Scenario: Móvil en vertical
- **WHEN** se juega en un móvil en orientación vertical
- **THEN** el tablero aparece arriba, la zona de piezas sueltas debajo y ambas caben en pantalla

#### Scenario: Giro de pantalla
- **WHEN** se gira el dispositivo durante una partida
- **THEN** la disposición se adapta y las piezas colocadas y sueltas conservan su estado

### Requirement: Arrastrar y soltar táctil
El usuario SHALL poder mover una pieza tocándola y arrastrándola con un dedo; la pieza tocada SHALL resaltarse y quedar por encima de las demás mientras se arrastra, y el gesto no SHALL desplazar ni ampliar la página.

#### Scenario: Mover una pieza
- **WHEN** el usuario toca una pieza suelta y desliza el dedo
- **THEN** la pieza sigue al dedo, se ve ampliada ligeramente y por encima del resto

#### Scenario: Toques múltiples
- **WHEN** hay un segundo dedo en la pantalla mientras se arrastra una pieza
- **THEN** el segundo toque se ignora y la pieza sigue el primer dedo

### Requirement: Encaje automático
Al soltar una pieza a una distancia de su posición correcta menor que un umbral generoso (al menos el 35 % del tamaño de la pieza), la pieza SHALL colocarse exactamente en su sitio, quedar fija y dar una respuesta visual y sonora positiva.

#### Scenario: Pieza cerca de su sitio
- **WHEN** el usuario suelta una pieza cerca de su posición correcta
- **THEN** la pieza se coloca en su sitio con una pequeña animación y un sonido alegre, y ya no puede moverse

#### Scenario: Pieza en un sitio incorrecto
- **WHEN** el usuario suelta una pieza lejos de su posición correcta
- **THEN** la pieza se queda donde se soltó (sin sonido de error ni penalización) y sigue pudiendo moverse

### Requirement: Contador de progreso
La pantalla de juego SHALL mostrar el progreso como piezas colocadas sobre piezas por colocar, con números grandes y una barra o figuras visuales.

#### Scenario: Progreso tras colocar
- **WHEN** se coloca correctamente la tercera de 9 piezas
- **THEN** el contador muestra 3 / 9 y la barra avanza

### Requirement: Ayudas
La pantalla de juego SHALL ofrecer: activar/desactivar una imagen guía semitransparente sobre el tablero, ver la imagen completa de referencia mientras se mantiene pulsado un botón, y una pista que señala con una animación el hueco correcto de una pieza suelta.

#### Scenario: Imagen guía
- **WHEN** el usuario activa la imagen guía
- **THEN** la imagen del puzzle aparece tenue en el tablero detrás de las piezas

#### Scenario: Pedir pista
- **WHEN** el usuario toca el botón de pista
- **THEN** una pieza suelta parpadea y su hueco correcto se ilumina durante unos segundos

### Requirement: Puzzle completado
Cuando todas las piezas estén colocadas, la aplicación SHALL mostrar una celebración (animación, sonido y mensaje de felicitación a T-Reneitor) con el tiempo empleado y botones para jugar otra vez la misma imagen o elegir otra.

#### Scenario: Última pieza
- **WHEN** se coloca la última pieza que faltaba
- **THEN** aparece la celebración con el tiempo empleado y las opciones "Otra vez" y "Otra imagen"

### Requirement: Pausa y reanudación
La partida en curso SHALL guardarse automáticamente para poder continuarla si se sale de la pantalla de juego o se cierra la aplicación, y el tiempo de juego no SHALL contar mientras la aplicación no esté visible.

#### Scenario: Volver a una partida
- **WHEN** el usuario cierra la aplicación a mitad de un puzzle y la vuelve a abrir
- **THEN** la pantalla de inicio ofrece "Continuar" y, al tocarlo, las piezas aparecen como se dejaron

#### Scenario: Abandonar
- **WHEN** el usuario sale de la partida y elige empezar un puzzle nuevo
- **THEN** la partida anterior se descarta y cuenta como empezada pero no terminada

### Requirement: Salida protegida
El botón para salir de la partida SHALL requerir una confirmación sencilla, para evitar que un toque accidental de la niña interrumpa el juego.

#### Scenario: Toque accidental en salir
- **WHEN** se toca el botón de salir durante una partida
- **THEN** aparece una confirmación con opciones grandes "Seguir jugando" y "Salir", y la partida continúa si se elige "Seguir jugando"
