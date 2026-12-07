# Spec Delta

## Purpose

Registra localmente la actividad de juego del único usuario genérico, T-Reneitor, y la muestra como estadísticas y logros sencillos y motivadores, sin cuentas ni servidores.

## ADDED Requirements

### Requirement: Usuario genérico único
La aplicación SHALL funcionar con un único usuario llamado "T-Reneitor", sin pantalla de login ni registro, y SHALL mostrar ese nombre en la pantalla de inicio y en las celebraciones.

#### Scenario: Primera apertura
- **WHEN** se abre la aplicación por primera vez
- **THEN** se entra directamente a la pantalla de inicio con un saludo a T-Reneitor, sin pedir datos

### Requirement: Registro de actividad
La aplicación SHALL registrar en el dispositivo, para T-Reneitor: puzzles empezados, puzzles terminados, piezas colocadas correctamente, pistas usadas, tiempo total de juego y, por cada puzzle terminado, fecha, imagen, número de piezas, modo de juego y tiempo empleado.

#### Scenario: Puzzle terminado
- **WHEN** T-Reneitor termina un puzzle de 9 piezas en modo completo en 2 minutos
- **THEN** los puzzles terminados aumentan en 1, las piezas colocadas en 9 y el historial incluye esa partida con 9 piezas, modo completo y 2:00

#### Scenario: Pieza colocada en modo "Faltan piezas"
- **WHEN** se termina un puzzle de 16 piezas en el que faltaban 3
- **THEN** las piezas colocadas aumentan solo en 3

### Requirement: Persistencia de estadísticas
Las estadísticas SHALL conservarse tras cerrar la aplicación, reiniciar el dispositivo o actualizar la aplicación a una versión nueva.

#### Scenario: Reapertura
- **WHEN** se cierra la aplicación y se vuelve a abrir otro día
- **THEN** las estadísticas muestran los mismos valores acumulados

### Requirement: Pantalla de estadísticas
La aplicación SHALL tener una pantalla "Mis logros" que muestre, con números grandes e iconos: puzzles terminados, piezas colocadas, tiempo total jugado, mejor tiempo por nivel de dificultad y las últimas 10 partidas terminadas con su miniatura.

#### Scenario: Sin partidas
- **WHEN** se abre "Mis logros" sin haber terminado ningún puzzle
- **THEN** se muestran contadores a cero y un mensaje animando a jugar el primer puzzle

#### Scenario: Mejor tiempo
- **WHEN** T-Reneitor termina un puzzle "Fácil" más rápido que su mejor tiempo anterior en "Fácil"
- **THEN** la celebración indica "¡Nuevo récord!" y "Mis logros" muestra el nuevo mejor tiempo

### Requirement: Medallas
La aplicación SHALL otorgar medallas visuales por hitos (por ejemplo: primer puzzle, 10 puzzles, 100 piezas colocadas, primer puzzle en "Difícil", puzzle sin pistas) y mostrarlas en "Mis logros", indicando las aún no conseguidas en gris.

#### Scenario: Conseguir una medalla
- **WHEN** T-Reneitor termina su primer puzzle
- **THEN** la celebración anuncia la medalla "Primer puzzle" y esta aparece en color en "Mis logros"

### Requirement: Reiniciar estadísticas
La aplicación SHALL permitir borrar todas las estadísticas desde Ajustes, con una confirmación pensada para un adulto (p. ej. mantener pulsado varios segundos y confirmar).

#### Scenario: Reinicio confirmado
- **WHEN** un adulto completa la confirmación de reiniciar estadísticas
- **THEN** todos los contadores, el historial, los récords y las medallas vuelven al estado inicial, sin borrar las imágenes propias
