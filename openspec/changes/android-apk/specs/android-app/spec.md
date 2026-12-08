# Spec Delta

## Purpose

Permite instalar y usar el juego como app Android autónoma, que funciona sin conexión en todo momento (incluido el primer arranque) y se actualiza conservando los datos, para dispositivos que viven en modo avión.

## ADDED Requirements

### Requirement: Funcionamiento sin conexión desde la instalación
La app Android SHALL incluir todos los recursos que necesita el juego y SHALL funcionar por completo sin haber tenido nunca conexión a internet tras instalarse.

#### Scenario: Primer arranque en modo avión
- **WHEN** se instala la APK y se abre por primera vez con el dispositivo en modo avión
- **THEN** se muestra la pantalla de Inicio y se puede elegir una imagen incluida, configurar un puzzle y jugarlo hasta el final

#### Scenario: Sin peticiones de red
- **WHEN** se recorren todas las pantallas de la app nativa
- **THEN** la app no intenta descargar nada de internet ni muestra errores de conexión

### Requirement: Descarga e instalación de la APK
Cada versión publicada SHALL estar disponible como un fichero APK descargable desde una dirección fija que siempre apunta a la última versión. Ese fichero SHALL poder instalarse en Android sin tienda de aplicaciones.

#### Scenario: Instalar la última versión
- **WHEN** un adulto abre la dirección de descarga en un Android, descarga la APK y permite instalar apps de origen desconocido
- **THEN** la app se instala con el nombre «T-Rex Puzzle» y el icono del T-Rex

#### Scenario: Instalar sin internet en el dispositivo
- **WHEN** la APK se copia al dispositivo por cable o desde otro dispositivo y se abre
- **THEN** la app se instala y funciona sin que el dispositivo se conecte a internet

### Requirement: Actualizaciones que conservan los datos
Cada versión nueva SHALL instalarse encima de la anterior sin desinstalarla. Las imágenes propias, los récords, las medallas, el historial, los ajustes y la partida en curso SHALL conservarse.

#### Scenario: Actualizar la app
- **GIVEN** la app instalada con fotos propias y estadísticas
- **WHEN** se instala la APK de una versión posterior
- **THEN** Android la acepta como actualización y la app muestra las mismas fotos, estadísticas y ajustes

#### Scenario: Versión anterior
- **WHEN** se intenta instalar una APK con número de versión menor que el instalado
- **THEN** Android no la instala como actualización y los datos no se tocan

### Requirement: Botón atrás del sistema
El botón o gesto «atrás» de Android SHALL comportarse igual que el botón atrás de la app. Fuera de Inicio, nunca SHALL cerrar la app directamente.

#### Scenario: Atrás en una pantalla secundaria
- **WHEN** se pulsa atrás del sistema en Elegir imagen, Configurar puzzle, Mis logros o Ajustes
- **THEN** la app vuelve a la pantalla anterior

#### Scenario: Atrás durante una partida
- **WHEN** se pulsa atrás del sistema mientras se juega
- **THEN** se muestra la confirmación de salir de la partida, como con el botón de la app

#### Scenario: Atrás en Inicio
- **WHEN** se pulsa atrás del sistema en la pantalla de Inicio
- **THEN** la app pasa a segundo plano sin perder su estado

### Requirement: Fotos con cámara y galería en la app nativa
Desde Elegir imagen, la app nativa SHALL permitir hacer una foto con la cámara y elegir una imagen de la galería, sin conexión.

#### Scenario: Foto con la cámara
- **WHEN** se toca «Cámara» en modo avión, se concede el permiso si se pide y se hace una foto
- **THEN** la foto pasa al ajuste de imagen y queda guardada en «Mis imágenes»

#### Scenario: Imagen de la galería
- **WHEN** se toca «Galería» y se elige una imagen
- **THEN** la imagen pasa al ajuste de imagen y queda guardada en «Mis imágenes»

#### Scenario: Permiso denegado
- **WHEN** se deniega el permiso de cámara
- **THEN** la app sigue funcionando y se puede usar la galería y las imágenes incluidas

### Requirement: Pantalla completa y orientación
La app nativa SHALL ocupar la pantalla completa, sin barra de direcciones ni interfaz de navegador, y SHALL funcionar en vertical y en horizontal.

#### Scenario: Girar la tablet
- **WHEN** se gira el dispositivo durante una partida
- **THEN** el tablero se adapta a la nueva orientación sin perder las piezas colocadas
