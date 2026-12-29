# Registro de cambios

## 0.6.14 — 2026.12.30

- Se eliminaron `memoryEdits`, tipos retirados (`modeMeter / dotMatrix / pills`) y compatibilidad antigua `blocks / profileCard / shareBlocks`, unificando en tarjetas caleidoscopio `cards` y restaurando el filtro `local-sc-` en exportaciones públicas.
- Se actualizaron los 9 README, `ui.html` y el manifiesto del plugin a la versión preliminar `0.6.14`.

## 0.6.13 — 2026.12.29

- Se sincronizó `memory-space.js` con muestreo por tramos temporales, menor peso para pruebas puntuales y soporte para `works`/`stages`.
- En `export.mjs`, las etiquetas de autorretrato pasan a tarjetas sin borde de igual tamaño (`#f6f0e3` / `#252a33`).
- Se actualizaron las referencias `0.6.5` a `0.6.13` en los 9 README y `ui.html`.

## 0.6.11 — 2026.12.27

- Se eliminaron los anillos exteriores del emblema, se reencuadró a `viewBox="104 158 1000 1000"`, se equilibraron los tamaños en encabezado, portada, pie de exportación y HTML sin conexión, y se regeneró `icon-180.png`.
- Se actualizó la licencia del código propio de MITNC-1.0 a MITNC-1.1 (`LicenseRef-MITNC-1.1`). Las contribuciones Apache-2.0 y Lens CC BY 4.0 se mantienen sin cambios.

## 0.6.10 — 2026.12.25

- Fixed two rounded-corner left-border crescent artifacts (`.mel-kp-memo` and `.mel-kp-memo-moment`) in `ui.html`.

## 0.6.9 — 2026.12.25

- Se añadió el esquema JSON abierto `extraStats` con etiquetas `Local` / `AI Estimate`, explicación al pasar el cursor en el plugin y vista limpia en las imágenes compartidas.

## 0.6.8 — 2026.12.24 · Mneme Pro

- Se ajustó el emblema Melete en la portada del HTML sin conexión de `28px` a `34px` para equilibrarlo con la etiqueta `Melete`.

## 0.6.7 — 2026.12.24 · Mneme Pro

- Se refinó el emblema de Melete con un maestro vectorial limpio (anillos dobles estrictamente concéntricos, curvas Bézier suaves y `currentColor` transparente adaptable a modo claro/oscuro), actualizando `icon-180.png` y la exportación HTML sin conexión, eliminando bordes dentados y reduciendo ~20 KB en SVG incrustado.

## 0.6.6 — 2026.12.24 · Mneme Pro

- Se agregó el nuevo emblema Melete al HTML sin conexión con adaptación claro/oscuro.
- Límites del Espacio de memoria ampliados a 4 hilos (8 hitos), 8 cajones, 10 fragmentos y 6 pendientes.
- Bordes uniformes de 1px en tarjetas de nota y guía breve de tono natural para la revisión libre.

## 0.6.5 — 2026.12.23 · Mneme Pro

- Los nueve README explican la instalación de la vista previa, la revisión local de Codex y la selección de material en el chat.
- La revisión de colaboración rellena el hueco de la cuadrícula de dos columnas cuando el registro aporta material suficiente. El análisis empieza por el juicio, el autorretrato combina cartelas expresivas con análisis práctico y la revisión libre mantiene una sola voz con un enfoque distinto en cada tarjeta.
- Los regalos de la carta de la IA se ven en el HTML sin conexión tanto en modo claro como oscuro, incluso si el dibujo no especifica el color del trazo.
- Sincronizados el flujo cronológico real para Espacio de Memoria y las etiquetas breves para Autorretrato (sin subir versión).
- Sincronizadas utilidades de Carta de la IA (mantiene `0.6.5`): contexto con ritmo, saneamiento SVG de regalos sin iconos fijos (monocromo a `currentColor`) y renderizado HTML estático (sin `<iframe>`).
- Versión y etiqueta actualizadas a `0.6.5 · Mneme Pro` (rama `develop`).
- Se añadieron los esquemas opcionales de Espacio de Memoria (`memory` / `memoryEdits`), Carta de la IA (`aiLetter`) y cartelas de autorretrato (`portraitTraits`), con normalización en el servidor y exportación HTML sin conexión; la exportación pública excluye notas personales, estados de ánimo y fragmentos propios, y muestra aviso médico ante indicios de salud.
- El límite de páginas para imágenes compartibles se ajustó a 9.
- Se armonizó la paleta de la reflexión libre y el perfil de gusto, el retrato de la IA, la nota y los créditos solo se muestran en el filtro «Todo».

## 0.6.0 — 2026.12.21 · Prisma Max

- Con suficiente material, la reflexión libre propone 6–9 tarjetas y se reorganiza según la altura real.
- Se añaden Autorretrato y Nota breve independientes (SVG estático seguro, nota manual y control de visibilidad del modelo). Se corrigió la versión mostrada en Ajustes.

## 0.5.1 — 2026.12.21 · Prisma Max

- Las cuatro pestañas principales mantienen su posición al cambiar de página, incluso cuando aparece o desaparece la barra de desplazamiento.

## 0.2.0 — 2026.12.20

- Añadida la página «Reflexión libre» junto a la observación personal, generada en una sola pasada por la IA que elegiste con texto libre y tarjeta opcional con base real (activa por defecto, desactivable en Más → Avanzado, sin páginas vacías).
- Actualizada la exportación PNG y HTML sin conexión: titular «La IA y yo…» con la fecha original en tu zona horaria (conservada al reexportar), Reflexión libre primero (máx. 4 imágenes PNG), luego las tarjetas públicas y un único pie melete-skill al final (con enlace a GitHub en HTML).
- La exportación incluye la reflexión libre completa por defecto. Al desactivar la opción, solo incluye observaciones públicas y una reflexión libre basada en tarjetas públicas. El HTML también incluye Tú mismo por defecto.
- Cambio de licencia del código de Apache-2.0 a MITNC-1.0 (licencia personalizada de código disponible); el marco y los textos siguen bajo CC BY 4.0 y las versiones previas conservan Apache-2.0.

## 0.1.0 — 2026.12.20

- Versión local inicial (`0.1.0`) del plugin de escritorio Melete y MCP App para ChatGPT Work y Codex.
- Interfaz fiel a DSH con 8 civilizaciones, arquitectura en líneas, cielo estrellado, sol/luna, cascada de Voces y 9 idiomas siguiendo al host.
- Análisis sobre material seleccionado explícitamente con el modelo actual del host (sin lectura de disco) y diseño adaptable.
- Historial en cuatro ámbitos, doble título sin duplicados, fuentes desplegables en el sitio, próximo experimento y exportación local PNG multipágina / HTML sin conexión solo de `H / A / S`.
- Biblioteca de 28 métodos («Tu nuevo mundo») y borrado de registros con confirmación.
