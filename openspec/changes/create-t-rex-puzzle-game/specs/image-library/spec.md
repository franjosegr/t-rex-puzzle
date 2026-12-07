# Spec Delta

## Purpose

Permite elegir la imagen que se convertirá en puzzle: imágenes incluidas en la aplicación, fotos de la galería del dispositivo o tomadas con la cámara, y conserva localmente las imágenes propias para reutilizarlas.

## ADDED Requirements

### Requirement: Imágenes incluidas
La aplicación SHALL incluir un conjunto de al menos 8 imágenes de ejemplo de temática infantil (dinosaurios / T-Rex) disponibles sin conexión y sin necesidad de añadir nada.

#### Scenario: Primera apertura
- **WHEN** se abre la pantalla de elección de imagen por primera vez, sin imágenes propias guardadas
- **THEN** se muestran las imágenes incluidas como miniaturas grandes que se pueden tocar para elegirlas

#### Scenario: Sin conexión
- **WHEN** el dispositivo no tiene conexión a internet y se abre la pantalla de elección de imagen
- **THEN** todas las imágenes incluidas se muestran y se pueden usar

### Requirement: Añadir imagen desde el dispositivo
La aplicación SHALL permitir añadir una imagen propia desde la galería del dispositivo o haciendo una foto con la cámara, en los formatos JPEG, PNG y WebP.

#### Scenario: Elegir foto de la galería
- **WHEN** el usuario toca el botón de añadir imagen y selecciona una foto de la galería
- **THEN** la foto aparece en la pantalla de ajuste para confirmar su uso

#### Scenario: Hacer una foto
- **WHEN** el usuario toca el botón de añadir imagen en un dispositivo con cámara y hace una foto
- **THEN** la foto aparece en la pantalla de ajuste para confirmar su uso

#### Scenario: Archivo no válido
- **WHEN** el archivo seleccionado no es una imagen legible
- **THEN** se muestra un aviso visual amable (icono y texto corto) y no se añade ninguna imagen

### Requirement: Ajuste de la imagen
Antes de guardar una imagen propia, la aplicación SHALL permitir encuadrarla (desplazar y ampliar con gestos táctiles) dentro de un marco de proporción fija vertical, horizontal o cuadrada, y SHALL corregir automáticamente la orientación según los metadatos de la foto.

#### Scenario: Encuadrar con gestos
- **WHEN** el usuario arrastra con un dedo o pellizca con dos dedos sobre la imagen en la pantalla de ajuste
- **THEN** la imagen se desplaza o amplía dentro del marco y la vista previa refleja el recorte final

#### Scenario: Foto girada por la cámara
- **WHEN** se añade una foto cuyos metadatos indican que fue tomada girada
- **THEN** la imagen se muestra con la orientación correcta en el ajuste y en el puzzle

### Requirement: Guardado local de imágenes propias
Las imágenes propias confirmadas SHALL guardarse en el propio dispositivo, reducidas a un tamaño máximo de 2048 px en su lado mayor, y SHALL seguir disponibles tras cerrar y volver a abrir la aplicación.

#### Scenario: Reutilizar una imagen
- **WHEN** el usuario confirma una imagen propia, cierra la aplicación y la vuelve a abrir
- **THEN** la imagen aparece en la pantalla de elección junto a las imágenes incluidas

#### Scenario: Imagen muy grande
- **WHEN** el usuario añade una foto de 4000 × 3000 px
- **THEN** la imagen guardada mide como máximo 2048 px en su lado mayor

### Requirement: Borrar imágenes propias
La aplicación SHALL permitir borrar una imagen propia mediante una acción protegida contra toques accidentales (mantener pulsado y confirmar); las imágenes incluidas no SHALL poder borrarse.

#### Scenario: Borrado confirmado
- **WHEN** el usuario mantiene pulsada una imagen propia y confirma el borrado
- **THEN** la imagen desaparece de la lista y del almacenamiento local

#### Scenario: Imagen incluida
- **WHEN** el usuario mantiene pulsada una imagen incluida
- **THEN** no se ofrece la opción de borrarla
