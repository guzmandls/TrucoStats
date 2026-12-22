# trucoStats — Desarrollo

Diario de aprendizaje del proyecto: cómo se armó trucoStats, qué tecnologías se usaron, los conceptos nuevos que aparecieron y las decisiones importantes. Está ordenado por tema; los detalles de cada funcionalidad están en `requisitos.md`.

## La app en pocas palabras

- Contador de truco con el sistema de cuadrados (botones N y E, deshacer, cronómetro con pausa).
- Partidas rápidas (en el celular y, con cuenta, también en la cuenta) y partidas de grupo (compartidas entre celulares).
- Grupos con integrantes, administradores, invitados, apodos, fotos e invitación por enlace.
- Historial con búsqueda, cancelación y restauración, y el historial de cambios de cada partida.
- Estadísticas del grupo (podio, récords, ranking por puntos, enfrentamientos) y perfil personal.
- Partidas en vivo: el resto del grupo mira el marcador mientras se juega.
- Cuentas con usuario y contraseña, recuperación por correo y sesión en varios celulares.
- Se instala desde el navegador (iPhone y Android) y funciona sin conexión.

**Cómo está armada**

```
src/            la app (React + TypeScript)
  features/     una carpeta por funcionalidad: counter, groups, matches, auth, profile, install
  components/   componentes compartidos (ui.tsx) e íconos
  lib/          cliente de la API y sesión
  index.css     sistema de diseño (colores, espacios, letras, grosores)
worker/         el servidor (Cloudflare Worker): la API /api/...
migrations/     cambios de la base de datos D1, numerados
public/         service worker, cabeceras de seguridad, manifiesto e íconos
docs/           requisitos, este diario y pendientes
```

## Cronología

1. **Base del proyecto y contador:** Vite + React + TypeScript, pruebas y formato; el contador con los cuadrados.
2. **Guardado local y PWA:** la partida en curso se guarda en el celular; la app funciona sin internet y se puede instalar.
3. **Publicación en Cloudflare:** la app en `trucostats.guzmandls.workers.dev`.
4. **Grupos, partidas y estadísticas:** todo en el celular (IndexedDB).
5. **Backend:** un Worker con la API y una base de datos D1.
6. **Sincronización:** las partidas viajan entre celulares.
7. **Cuentas:** usuario y contraseña, cuentas invitadas, permisos.
8. **Administración:** varios administradores, cancelar y restaurar partidas, historial de cambios.
9. **Partidas en vivo.**
10. **Recuperación de contraseña por correo.**
11. **Rendimiento:** el Worker junto a la base y actualizaciones con versión (304).
12. **App instalada:** pantalla completa, barras fijas, ícono propio, instalación fácil.
13. **Gestión de la cuenta:** nombre del grupo, usuario, contraseña, eliminar cuenta.
14. **Perfil único, foto de la cuenta y partidas rápidas en la cuenta.**
15. **Seguridad:** límite de intentos, https obligatorio y cabeceras de seguridad.
16. **Rediseño de papel y tinta:** sistema visual nuevo en toda la app y contador con gestos sobre la hoja.

## Herramientas y entorno

- **React:** librería para armar la interfaz con piezas reutilizables (**componentes**). **JSX** es la forma de escribir HTML dentro del código.
- **TypeScript:** JavaScript con tipos; avisa errores antes de ejecutar.
- **Vite:** levanta el entorno de desarrollo y arma la versión final (**build**, carpeta `dist`). Con `define` inyecta datos al compilar (la fecha de la versión que se ve al pie del inicio). Su **proxy** de desarrollo reenvía `/api` al Worker local, así la app y el servidor parecen un solo sitio, igual que en producción.
- **CSS Modules:** estilos propios de cada componente, sin choques de nombres.
- **npm y `package.json`:** dependencias y comandos (`npm run dev`, `build`, `test`, `deploy`, `icons`). Una **dependencia de desarrollo** (por ejemplo `@cloudflare/workers-types`) solo sirve para programar y no viaja en la app publicada.
- **`npm audit`:** revisa las dependencias contra una lista pública de vulnerabilidades; `npm audit fix` las actualiza a versiones corregidas. Se revisan también las de desarrollo (sin `--omit=dev`): no viajan en la app, pero corren en la PC.
- **`npm ci`:** instala exactamente lo que dice `package-lock.json`. Sirve para volver a un estado conocido después de una actualización.
- **ESLint** encuentra errores y malas prácticas; **Prettier** solo da formato. Se mantienen en cero avisos para que la deuda no se acumule.
- **Git y GitHub:** una rama por funcionalidad → pull request → merge → borrar la rama. Antes de cada merge se corren las pruebas, ESLint y Prettier.

## React

- **Estado (state):** datos que cambian mientras se usa la app; al cambiar, la pantalla se vuelve a dibujar sola (**render**).
- **Props:** datos que un componente le pasa a otro.
- **Hooks:** funciones que le dan capacidades a un componente.
  - `useState` guarda un valor que cambia; `useReducer` maneja estados complejos con **acciones** y un **reducer** que decide el estado siguiente (el contador: "sumar", "deshacer").
  - `useEffect` ejecuta algo después de dibujar; sus **dependencias** deciden cuándo se repite.
  - `useRef` guarda un valor entre dibujados sin provocar uno nuevo.
  - `useSyncExternalStore` suscribe un componente a algo que vive fuera de React (la sesión, el aviso de instalación).
  - **Hooks propios** (`useCounter`, `useGroup`, `useLiveMatch`) juntan estado y lógica para que las pantallas solo dibujen.
- **Router (react-router-dom):** asocia direcciones con pantallas (`/grupo/:id`). En una **SPA** no se recarga la página: cambia solo lo que se ve. `:id` es un **parámetro de ruta**.
- **Lógica separada de las pantallas:** cálculos y almacenamiento viven en archivos aparte, como **funciones puras** (reciben datos y devuelven resultados), así se prueban sin dibujar nada. Las estadísticas y los puntos se **calculan** desde las partidas en vez de guardarse, así siempre coinciden con el historial.
- **Componente reutilizable en vez de copiar:** el historial (búsqueda, días, scroll infinito, cancelar y restaurar) se separó en `MatchHistory`, y lo usan el historial del grupo (solo válidas) y "Partidas canceladas" pasándole otras partidas. La sincronización del grupo pasó al hook propio `useGroupSync`, que usan las dos pantallas.
- **`key` para empezar de cero:** cambiar la `key` de un componente hace que React lo cree de nuevo, con su estado inicial. Al cambiar la búsqueda, la lista vuelve a mostrar desde las primeras 20 sin un efecto que lo reinicie.
- **Gestos con Pointer Events y una máquina de estados:** el contador reconoce toque, mantener y deslizar hacia arriba o hacia abajo (con o sin mantener) con un hook propio (`useScoreGestures`). Los eventos `pointerdown/move/up/cancel` sirven igual para dedo, mouse y lápiz. Cada gesto pasa por estados (apoyado → sumando, apoyado → sumó → sumando, apoyado → restó → restando, o cancelado), y cada estado define qué se permite: así un deslizamiento nunca suma antes de restar ni deja un toque al soltar. Con `setPointerCapture` el gesto sigue siendo del equipo donde empezó aunque el dedo cruce la línea del medio. Los temporizadores se cancelan al soltar, al cancelar, al perder la captura, al abrir un diálogo, al pasar a segundo plano (`visibilitychange`) y al desmontar.
- **`touch-action` solo donde hace falta:** `touch-action: none` sobre las mitades de la hoja evita que el navegador desplace, haga zoom o recargue al arrastrar; el resto de la app conserva el comportamiento normal.
- **Medir el espacio con `ResizeObserver`:** la hoja del contador mide su alto y su ancho, y una función pura (`sheetLayout`) calcula el tamaño de los cuadrados para que una parte entera (malas o buenas) entre sin desplazarse.
- **Desplazamiento propio en vez del del navegador:** como las mitades de la hoja usan `touch-action: none` (para los gestos), el navegador no puede desplazarlas. Cada mitad se corre con `transform: translateY` y sus renglones con `background-position`, y una franja sobre la línea del medio recibe el arrastre. Al soltar, el desplazamiento se redondea a un renglón para que los dos lados queden alineados.
- **Escuchar en fase de captura:** el menú abierto escucha los toques de toda la pantalla "en captura" (antes que nadie) y detiene el evento, así tocar afuera solo cierra el menú y no anota un punto en la hoja.
- **Ajustar el estado durante el render:** comparar el valor nuevo con el anterior y actualizar en el mismo dibujado, en vez de un efecto. Se usó para animar solo el trazo recién sumado del contador.

## Diseño e interfaz

- **Tokens de diseño:** colores, espacios, tamaños de letra y grosores con nombre (variables CSS como `--space-4` o `--text-md`) en `index.css`. Todo estilo sale de ahí, así la app es coherente y se cambia desde un solo lugar. Usar `var(--algo)` sin definirlo invalida la propiedad en silencio.
- **Componentes compartidos** (`Section`, `Figure`, `Dialog`, `Notice`, `HistoryRow`): cambiar uno cambia muchas pantallas a la vez; por eso se reutilizan antes que copiar estilos.
- **Tipografía propia:** Barlow Condensed para títulos y números y Barlow para el texto, incluidas en la app con `@fontsource` (los archivos de la fuente se compilan junto con la app). Así no dependen de Google Fonts ni de otro servicio, funcionan sin conexión y la CSP no necesita permitir otros sitios. Los tokens `--font-display` y `--font-text` las aplican en un solo lugar.
- **Cifras tabulares** (`font-variant-numeric: tabular-nums`): todos los dígitos miden lo mismo, así los números de una columna quedan alineados y un marcador que cambia no hace saltar lo que tiene al lado.
- **Sistema visual de papel y tinta:** la base son los dos colores, con mezclas hechas con `color-mix()` (grises, sombreados al tocar, líneas finas); la jerarquía se arma con tamaño, peso, grosor de línea y el contraste del negro macizo. El color se reserva para los datos (avatares, porcentajes y trofeos): se probó quitarlo y la app perdió información y personalidad.
- **Iconos con un componente base:** todos los iconos salen de un mismo `Icon` (grilla de 24, trazo de 1,75, extremos redondeados), así tienen el mismo grosor y tamaño óptico sin repetir atributos.
- **Estados al tocar:** en el celular no existe el "hover"; cada botón y fila tiene un estado `:active` (se hunde o se oscurece al apretar), y se quita el destello gris de Android (`-webkit-tap-highlight-color`). `touch-action: manipulation` quita la demora del doble toque.
- **Accesibilidad:** contraste mínimo 4,5:1 entre texto y fondo (guía WCAG); zonas táctiles de al menos 44 px; `aria-label` y roles (`dialog`, `radiogroup`) para lectores de pantalla.
- **SVG:** dibujo vectorial. Los cuadrados del contador son `<path>` con `pathLength="1"`, así una misma animación (`stroke-dasharray` + `stroke-dashoffset`) dibuja trazos de cualquier largo. `prefers-reduced-motion` respeta "reducir movimiento".
- **CSS aprendido en el camino:**
  - Selector de hijos directos (`.a > .b`) para que una regla no alcance a elementos anidados.
  - En una columna flexible que se desplaza, los hijos con `overflow: hidden` se achican; `flex-shrink: 0` lo evita, y el contenedor necesita `min-height: 0`.
  - `IntersectionObserver` avisa cuando un elemento entra en pantalla: se usa para el **scroll infinito** del historial.
  - `normalize('NFD')` separa las letras de sus tildes, para buscar sin importar acentos.
  - **Canvas** para achicar fotos y **data URL** para guardar una imagen como texto.
- **App instalada a pantalla completa:**
  - `viewport-fit=cover` y la barra de estado `black-translucent` hacen que la app se dibuje también debajo de la hora; `env(safe-area-inset-top/bottom)` da el tamaño de esas zonas.
  - En el iPhone instalado, alturas como `100vh` o `100svh` pueden medir menos que la pantalla (error conocido de WebKit). Por eso se armó un **marco de app**: `#root` fijo, anclado debajo de la hora y hasta el borde de abajo.
  - Cada pantalla es cabecera + contenido + barra inferior, y solo el contenido se desplaza; `overscroll-behavior` evita que el rebote arrastre la pantalla.
  - Sin barras de desplazamiento visibles y sin selección de texto al mantener apretado (`user-select: none`).
- **Decisiones:**
  - Se eligió un estilo de cuadernola, negro y crema, con bandas negras de título y una jerarquía fija de grosores de línea (3, 2 y 1 px).
  - En el rediseño se eligió la dirección "planilla": el papel domina y la tinta aparece en trazos finos y números grandes; el negro macizo queda para lo estructural (barras, bandas, marcador) y lo que manda (el puntaje ganador, la acción principal). En los formularios las tarjetas se reemplazaron por secciones de planilla; el historial, las tarjetas de grupo y Participantes conservan su diseño con contornos y bloques negros, que se leía mejor. Ninguna línea termina en el aire.
  - Los textos dicen "Eliminar" (nunca "Quitar") y no usan palabras de duda.
  - El perfil muestra solo estadísticas; todo lo que se edita está en "Editar perfil".

## Datos en el celular

- **IndexedDB:** base de datos dentro del navegador, para objetos grandes: grupos, partidas y la partida en curso.
  - Cada "tabla" es un **almacén de objetos** (object store) con su **keyPath** (el campo que sirve de id).
  - Al subir la **versión** de la base, `onupgradeneeded` crea o borra almacenes sin perder lo demás.
  - En las pruebas, `fake-indexeddb` la simula.
- **localStorage:** para datos chicos y simples (la sesión, preferencias).
- **Persistencia e hidratación:** guardar para recuperar después y, al abrir, rellenar la app con lo guardado. La partida en curso se guarda por **ranura** (una para la partida rápida y una por grupo), así no se pisan.
- **Migrar formatos viejos al leerlos:** cuando cambió cómo se guarda algo (varios administradores, ranuras), la app convierte lo viejo al leerlo, para que nadie pierda datos al actualizar.
- **Offline-first:** lo del celular manda; el servidor es una copia que se actualiza cuando hay conexión.

## PWA y service worker

- **PWA:** una web que se instala como app y funciona sin internet.
- **Manifiesto** (`manifest.webmanifest`): nombre, íconos y colores de la app instalada. El color de fondo es el negro de la pantalla de inicio, así Android no muestra otro color al abrirla.
- **Service worker** (`public/sw.js`): programa en segundo plano que guarda en **caché** los archivos de la app para usarla sin conexión. Solo funciona en HTTPS o en localhost (**contexto seguro**).
  - Los archivos con **huella en el nombre** (`index-abc123.js`) se pueden guardar para siempre. Los que no la tienen (íconos) se renuevan cambiando el nombre de la caché (`trucostats-v4`), que borra la vieja al activarse.
  - **Nunca guarda respuestas de la API.** Durante semanas, grupos y sesiones no se actualizaban entre celulares porque el service worker devolvía respuestas viejas de `/api`. La caché sirve para lo que no cambia; para datos que cambian y dependen de quién pide, hay que desactivarla (`Cache-Control: no-store` en el servidor y `cache: 'no-store'` en la app).
  - Una app abierta en segundo plano puede seguir con código viejo: al volver a verla compara su archivo principal con el publicado y se recarga si cambió (una sola vez por versión). Esa comparación tiene que ir al servidor: al principio el service worker la contestaba con una copia vieja de la página y la app se recargaba cada vez que volvía, a veces sin conexión todavía, y quedaba vacía y sin botones. Ahora el service worker no toca los pedidos `no-store`.
  - **La caché nunca puede impedir que la app cargue.** En algunos celulares (almacenamiento lleno, modo privado) abrir la caché falla. Antes, ese fallo hacía que el service worker no entregara ni la página que el servidor ya había mandado: pantalla en blanco. Ahora cada uso de la caché está protegido y, si falla, se entrega lo que viene del servidor.
  - Al guardar la página, el service worker guarda también todos los archivos que usa (los saca de su HTML). Así una página guardada nunca queda sin su código.
- **Íconos:** `npm run icons` (`@vite-pwa/assets-generator`) genera todos los tamaños desde `public/app-icon.svg`. El **maskable** lleva margen porque Android recorta los íconos en círculo u otras formas.
- **Manifiesto servido por el Worker:** la app instalada arranca en el `start_url` del manifiesto, y en el iPhone no comparte nada con Safari: quien instalaba la app desde un enlace de invitación la abría en el inicio, sin el enlace. Por eso el Worker sirve el manifiesto y entrega uno propio por invitación (`/api/manifiesto/<código>`) con `start_url` en esa invitación. La pantalla de la invitación cambia el `<link rel="manifest">` a ese. Todos llevan el mismo `id`, para que sea siempre la misma app aunque arranque en otra dirección.
- **Instalación:**
  - En Android, el evento `beforeinstallprompt` permite un botón "Instalar" de un toque.
  - En iPhone solo se pueden mostrar los pasos (Compartir → Agregar a Inicio).
  - `display-mode: standalone` dice si la app ya está instalada.
- **Sin pantalla de carga:** la app pesa unos 130 KB comprimidos y, después de la primera visita, abre desde la caché del service worker, así que tarda una fracción de segundo. Un logo de carga se veía como un parpadeo, así que se decidió no tenerlo: mientras arranca solo se ve el fondo negro (definido en `index.html`, el mismo de la franja de la hora y de la pantalla de Android).

## Cloudflare Workers

- **Hosting:** Cloudflare sirve la app (**assets estáticos** de `dist`) y ejecuta el servidor en su red, gratis en el plan básico.
- **Worker:** el programa del servidor (`worker/index.ts`). En `wrangler.jsonc`, `run_worker_first: ["/api/*"]` hace que el Worker atienda la API y el resto sirva la app. Las rutas desconocidas devuelven la app (**fallback de SPA**), que maneja la navegación.
- **Wrangler:** la herramienta de línea de comandos.
  - `wrangler dev` corre todo en la PC.
  - `npm run deploy` compila y publica.
  - `wrangler secret put NOMBRE` guarda una clave: lo que va después de `put` es el **nombre** del secreto, y el valor se pega después, cuando lo pide.
- **Binding:** nombre con el que el Worker usa un recurso (`env.DB` para la base), sin escribir direcciones ni contraseñas en el código.
- **Variables y secretos:**
  - `vars` en `wrangler.jsonc` es para datos públicos, como `APP_URL`.
  - Los **secretos** (la clave de Brevo) se cargan con Wrangler y nunca van al repositorio.
  - En local van en `.dev.vars`, que Git ignora.
- **Cron Trigger** (tarea programada): Cloudflare ejecuta el Worker solo, según un horario escrito en `triggers.crons` de `wrangler.jsonc` (`"0 7 * * *"`: todos los días a las 7:00 UTC). En vez de `fetch` (un pedido), ejecuta `scheduled`. Se usa para borrar lo vencido de toda la base (sesiones, enlaces, intentos y partidas en vivo viejas), que limpiar "cuando alguien la usa" no alcanza: un grupo que deja de jugar nunca vuelve a disparar esa limpieza. Gratis en el plan básico.
- **Ruta de salud** (`/api/salud`): responde "estoy funcionando"; se usa para comprobar cada publicación.
- **Placement:** por defecto el Worker corre cerca del usuario, pero la base está en el este de EE.UU. Como cada pedido hace varias consultas seguidas, se configuró el Worker para correr junto a la base (`placement.region`). Quedó un solo viaje largo, y los pedidos pasaron de ~0,7 s a ~0,27 s.

## Base de datos: D1 y SQL

- **D1:** la base de datos SQL de Cloudflare, basada en **SQLite**. Guarda lo que comparten los celulares. `--local` usa una copia en la PC; `--remote`, la real.
- **Migraciones:** archivos SQL numerados en `migrations/`, que cambian el esquema en orden y una sola vez, igual en la PC y en producción. En producción se aplican **antes** de publicar el código que las necesita. Una migración ya aplicada no se edita: se agrega otra.
  - `0001` grupos, integrantes, partidas y jugadores · `0002` código de invitación · `0003` cuentas y sesiones · `0004` cancelación e historial de cambios · `0005` varios administradores · `0006` invitados y apodos · `0007` y `0008` partidas en vivo · `0009` enlaces por correo · `0010` versión del grupo · `0011` usuario sin distinguir mayúsculas · `0012` sin cuentas invitadas en grupos · `0013` partidas rápidas compartidas · `0014` foto de la cuenta · `0015` partidas rápidas en la cuenta · `0016` límite de intentos · `0017` nombre actual de los integrantes en sus partidas.
- **Conceptos de SQL:**
  - **Clave primaria** (identifica cada fila) y **clave foránea** (la enlaza con otra tabla).
  - **`ON DELETE CASCADE`:** al borrar un grupo se borran sus integrantes. Las partidas no tienen esa regla a propósito: se conservan.
  - **Índice:** acelera búsquedas frecuentes. Un **índice único** impide repetidos (usuario, apodo dentro del grupo).
  - **`JOIN`:** une tablas en una sola consulta; trae los jugadores de todas las partidas de un grupo de una vez.
  - **Lote atómico** (`batch`): varias sentencias juntas; si una falla, no se guarda ninguna.
  - **Migración que transforma datos:** además de agregar columnas, un `UPDATE` adapta lo que ya existía.
  - **Disparador** (trigger): regla que se ejecuta sola después de un `INSERT`, `UPDATE` o `DELETE`. Se usa para subir la versión del grupo con cualquier cambio, sin depender de que el código se acuerde.
  - **`COLLATE NOCASE`:** compara sin distinguir mayúsculas. El usuario se guarda como se escribe ("Guzman") pero "guzman" es el mismo.
- **Copia de un dato (desnormalización):** la foto vive en la cuenta (`users.avatar`), pero cada integrante vinculado guarda una copia. Así las consultas de los grupos siguen leyendo `members.avatar` como siempre, y al cambiar la foto se actualizan la cuenta y todas sus copias en un mismo lote. Como las copias están en `members`, los disparadores avisan a cada grupo del cambio.
- **Borrado lógico** (soft delete): una partida cancelada no se borra, se marca. Queda rastro y se puede restaurar.
- **Tabla de eventos** (auditoría): `match_events` guarda quién registró, canceló o restauró cada partida y cuándo. Solo se agregan filas, nunca se editan.
- **Límite del plan gratuito:** 5 millones de filas leídas por día. Por eso las actualizaciones sin cambios no leen las partidas (ver "API y HTTP").

## API y HTTP

- **API:** la forma en que la app y el servidor se hablan, con rutas bajo `/api/` y datos en **JSON**. Las rutas anidadas reflejan pertenencia: `/api/grupos/:código/partidas`.
- **Métodos:** `GET` lee, `POST` crea o ejecuta una acción, `PATCH` cambia una parte, `PUT` reemplaza, `DELETE` borra.
- **Códigos de estado:** 200 ok, 201 creado, 304 sin cambios, 308 redirección permanente, 400 pedido inválido, 401 sin sesión, 403 sin permiso, 404 no existe, 405 método no permitido, 409 conflicto, 429 demasiados intentos.
- **Validar en el servidor:** la app puede equivocarse o ser manipulada; el servidor nunca confía en lo que recibe y comprueba también las reglas del negocio (por ejemplo, que los jugadores sean del grupo).
- **Idempotencia:** enviar dos veces la misma partida tiene el mismo efecto que enviarla una. Como la app crea el id de cada partida y de cada grupo, se puede reintentar sin duplicar nada.
- **ETag y 304:**
  - Las respuestas del grupo y de sus partidas llevan una etiqueta de versión (`ETag`), hecha con la versión del grupo y la cuenta que pregunta.
  - La app la manda en el pedido siguiente (`If-None-Match`). Si nada cambió, el servidor responde **304** sin cuerpo y sin leer las partidas.
  - Por eso se puede actualizar cada 5 s casi sin costo.
- **Polling y latido:**
  - Quien mira una partida en vivo le pregunta al servidor cada pocos segundos (**polling**). Es más simple y gratis que una conexión abierta (WebSocket), y alcanza para un marcador.
  - Quien cuenta publica cada tanto aunque no cambie nada (**latido**), así el servidor sabe que la partida sigue viva.
  - Los tiempos ("hace cuánto se actualizó") salen del reloj del servidor, no del celular, que puede estar desfasado.
- **Calcular en el servidor por privacidad:** para mostrar las estadísticas personales de otra persona, el servidor las calcula y devuelve solo los totales, en vez de mandar sus partidas al celular: así no se ve con quién jugó en grupos donde uno no está.
- **Enlace secreto** (capability URL): para compartir la partida rápida en vivo sin pedir cuenta a quien mira, el enlace lleva un id aleatorio de 128 bits (`crypto.getRandomValues`). Tener el enlace es el permiso para mirar; como no se puede adivinar, no hace falta usuario. Solo la cuenta que la creó puede actualizarla.
- **Código QR:** se genera en el celular con `qrcode-generator`, una librería chica sin dependencias, y se dibuja como SVG. No hace falta ningún servicio externo.
- **Cliente de la API** (`src/lib/api.ts`): un solo lugar para todos los pedidos, con límite de tiempo, token de sesión y errores uniformes.

## Cuentas y seguridad

- **Contraseñas:** nunca se guardan. Se guarda un **hash**: el resultado de mezclar la contraseña con una **sal** aleatoria (distinta por usuario) muchas veces (PBKDF2, 100.000 vueltas). Es lento a propósito, para que probar contraseñas robadas sea inviable.
- **Sesiones con token:**
  - Al iniciar sesión, el servidor entrega un código aleatorio largo. La app lo manda en cada pedido (`Authorization: Bearer ...`).
  - En la base solo se guarda su hash: leer la base no permite usar sesiones.
  - Los enlaces por correo funcionan igual: son de un solo uso, vencen y se guarda solo su hash.
- **Autenticación vs. autorización:** "¿quién eres?" (401 si no hay sesión válida) vs. "¿puedes hacer esto?" (403). Un 401 a una sesión guardada significa que venció; por eso, cuando la sesión es válida pero un dato está mal (la contraseña actual al cambiarla), se responde 403.
- **No revelar quién tiene cuenta:**
  - El mismo error para "no existe" y "contraseña incorrecta".
  - La misma respuesta al pedir recuperar la contraseña, exista o no la cuenta.
  - **Comparación en tiempo constante:** no cortar en la primera diferencia, para no filtrar información por el tiempo de respuesta.
- **Enlaces seguros:** el enlace del correo usa una dirección fija (`APP_URL`), no la del pedido, para que nadie pueda hacer que apunte a otro sitio. Máximo 3 correos por hora por cuenta.
- **Sin cuentas invitadas:** al principio, quien entraba por un enlace sin cuenta recibía una identidad sin datos guardada solo en su celular. Su lugar en el grupo quedaba "tomado" por alguien que no podía volver a entrar desde otro celular. Por eso se exige cuenta para unirse: cada lugar es de una persona real.
- **Permisos por fila:** la app muestra una acción solo si la persona puede usarla, y el servidor lo vuelve a comprobar. La app nunca es la única barrera.
- **Código de invitación:** 32 caracteres aleatorios (128 bits) que no se pueden adivinar. Funciona como contraseña del grupo.
- **Límite de intentos (contra la fuerza bruta):** sin límite, un programa puede probar miles de contraseñas por minuto contra un usuario. Los fallos se cuentan en una tabla (`attempts`): 10 contraseñas incorrectas en 15 minutos bloquean ese usuario 15 minutos (429), y 30 desde una misma IP bloquean la IP. Vale también al cambiar la contraseña y al eliminar la cuenta. Además, como máximo 10 cuentas nuevas por hora desde una misma IP, contra los bots que crean cuentas en masa. La IP la da Cloudflare (`CF-Connecting-IP`).
- **Cabeceras de seguridad:** instrucciones que el servidor manda al navegador.
  - **CSP (Content-Security-Policy):** la app solo puede cargar código, estilos, imágenes y datos de su propio sitio. Si alguien lograra colar código ajeno (XSS), el navegador no lo ejecuta. Es lo que protege la sesión guardada en el celular.
  - **`frame-ancestors 'none'`:** ningún sitio puede mostrar la app dentro de un marco para hacer tocar botones con engaño (*clickjacking*).
  - **HSTS:** el navegador usa siempre https para este sitio. Además, el Worker redirige a https cualquier pedido por http, y la app se pasa sola a https si se abrió sin cifrar.
  - **`nosniff`** (no tratar como código lo que no lo es) y **`no-referrer`** (no mandar la dirección a otros sitios, porque puede llevar un enlace secreto).
  - Las de la app van en `public/_headers` (Cloudflare las aplica a cada archivo); las de la API, en el Worker.
- **Validar lo que se guarda:** una foto se acepta solo si es una imagen JPEG, PNG o WebP (`data:image/...`). Nada de texto suelto, SVG ni enlaces.
- **Devolver solo lo necesario:** quien tiene el enlace de invitación ve los nombres y fotos para elegir quién es, pero no los apodos.
- **Secretos:** las claves (Brevo) van como *secretos* del Worker, nunca en el código ni en Git. Una clave que se mostró en algún lado (un chat, una captura, el historial de la terminal) se **rota**: se crea una nueva, con los permisos mínimos que necesita, y se borra la vieja.
- **Dependencias:** `npm audit` revisa vulnerabilidades conocidas en las librerías. Dependabot (de GitHub) lo hace solo cada semana y abre un PR con la actualización.
- **Row level security no aplica:** en Supabase o Firebase el celular habla directo con la base, y por eso las reglas van en la base. Acá el celular nunca toca D1: todo pasa por el Worker, que hace ese control en código.
- **Decisiones:**
  - Cuentas con usuario y contraseña, con correo opcional (solo para recuperarla).
  - Hace falta cuenta para crear grupos y para unirse a uno; el contador y la partida rápida funcionan sin cuenta.
  - Al eliminar una cuenta no se borran sus partidas de grupo, porque también son de los demás: su integrante queda libre en el grupo.
  - Apple exige que una app con cuentas permita eliminarlas.

## Sincronización

- **Primero subir, después bajar:** al abrir un grupo, la app envía lo pendiente y después trae lo de los demás. Así no se pierden partidas propias.
- **Estado pendiente:** cada partida guarda cuándo la confirmó el servidor (`syncedAt`); si falta, está pendiente y se reintenta al abrir el grupo, al volver la conexión (evento `online`) o cada 5 s.
- **El servidor manda** en lo que ya confirmó; lo propio que todavía no se envió nunca se pisa. **Fusionar** (merge) en vez de reemplazar.
- **Reintentar con criterio:**
  - Sin conexión o con el servidor caído, se frena y se prueba más tarde.
  - Si el servidor rechaza una partida concreta, se sigue con las demás.
  - Nunca dos envíos a la vez: si ya hay uno en curso, se pide una vuelta más.
- **`Promise.allSettled`:** espera todas las promesas, salgan bien o mal, y deja decidir con cada resultado. `Promise.all` se rinde con la primera que falla.
- **Orden entre servidor y celular:** para salir de un grupo, primero confirma el servidor y después se cambia lo local. Así los dos lados no quedan contradiciéndose si falla la conexión.
- **Mejor un paso que dos:** una partida cancelada mientras se contaba se enviaba y después se cancelaba con otro pedido. Si el segundo fallaba (por ejemplo, se cortaba la conexión y el reintento llegaba pasado el plazo para cancelar), la partida abandonada quedaba contando. Ahora el servidor la guarda ya cancelada en el mismo lote atómico: lo que tiene que pasar junto se manda junto.
- **Borrados pendientes:** una partida rápida eliminada sin conexión se borra del celular enseguida y queda anotada para borrarla del servidor cuando vuelva la conexión; mientras tanto, al traer las de la cuenta no reaparece.
- **Fuente de verdad:** con sesión iniciada, el servidor dice qué integrante es cada cuenta. Lo que quedó guardado en el celular de otra sesión no vale.
- **Validar antes de guardar en el celular:** lo que se guarda sin conexión y se envía después (como un grupo nuevo) se valida en el formulario. Si lo rechazara el servidor más tarde, ya no habría a quién avisarle y quedaría sin enviar.
- **Los fallos se muestran:** una operación que falla en silencio es peor que una que avisa. El grupo muestra por qué no se enviaron las partidas, con "Reintentar".

## Correo

- **Brevo:** servicio de correo con API (gratis hasta 300 por día).
  - Sin dominio propio, los servicios gratuitos solo dejan verificar un remitente.
  - La clave y el remitente son secretos del Worker; cambiar la clave no toca el código.
  - En local, `MAIL_LOG=1` escribe el correo en el registro en vez de enviarlo.
- **Confirmar el correo:** un correo nuevo recién se guarda cuando se abre el enlace que llega a esa dirección. Así un error de tipeo no manda la recuperación a otra persona.

## Sistema de puntos

- **Elo:** el sistema del ajedrez. Todos empiezan en 1500; antes de cada partida se calcula la probabilidad de ganar de cada equipo según sus puntos, y lo que suma el ganador lo resta el perdedor. Ganar contra alguien con más puntos suma más; perder contra alguien con menos resta más.
- **Por qué reemplazó al sistema anterior:** antes todos empezaban en 0, ganar sumaba mucho y perder casi nada. La tabla premiaba jugar seguido más que ganar (alguien 1-2 quedaba arriba de alguien 1-0). Con Elo, perder resta desde la primera partida.
- **Escala:** multiplicar el divisor (400) y el tamaño de los movimientos por el mismo número separa más los puntos sin cambiar el orden de la tabla. Se usó 1,5: una partida pareja a 30 mueve unos 45. Mover más en cada partida sin cambiar el divisor, en cambio, hace que pesen demasiado las últimas partidas.
- Se mantienen los ajustes por el objetivo de la partida (a 30 es la referencia) y por la diferencia del resultado. Los invitados no suman ni restan.
- **Simular antes de decidir:** se simularon temporadas con jugadores de nivel conocido y se midió qué tan parecido era el orden de la tabla al nivel real. Elo ordenó mejor desde las primeras noches. Detalle y ejemplos en `requisitos.md` §6.4.

## Pruebas

- **Vitest** ejecuta las pruebas; **Testing Library** prueba los componentes como los usaría una persona; **jsdom** simula el navegador. `waitFor` y `act` esperan los cambios asíncronos.
- **Servidor sin Cloudflare:** `worker/testDb.ts` simula D1 con el SQLite de Node, así se prueban la API y las migraciones reales en segundos.
- **Probar a quien no debería poder:** sin sesión, de afuera del grupo, otro integrante.
- **Una prueba que reproduce un error tiene que fallar antes del arreglo** y pasar después.
- **Chrome sin ventana manejado por código** (protocolo DevTools):
  - Dos perfiles simulan dos celulares contra el servidor local.
  - Capturas de cada pantalla para revisar el diseño.
  - Simulación de las zonas de un iPhone (`setSafeAreaInsetsOverride`).
  - Medición de tiempos reales.
  - Escucha de bloqueos de la CSP (`securitypolicyviolation`) para comprobar que las cabeceras no rompen ninguna pantalla.
  - Toques reales simulados (`Input.dispatchTouchEvent`, con un contexto `hasTouch`) para probar los gestos del contador: toque, mantener, deslizar y cruzar la línea del medio.
- **Temporizadores falsos** (`vi.useFakeTimers`): las pruebas de mantener apretado avanzan el reloj a mano y comprueban que no quede ningún temporizador andando (`vi.getTimerCount()`) después de soltar, cancelar o salir de la pantalla.
- **Medir en producción:** pedidos reales con una cuenta de prueba, antes y después de cada cambio de rendimiento o de seguridad.

## Decisiones importantes

- **Offline-first:** contar una partida nunca depende de la conexión.
- **Cloudflare** (Workers + D1): gratis, rápido y con servidor y base en el mismo lugar.
- **Polling** en vez de conexiones abiertas para las partidas en vivo: más simple y alcanza.
- **Los apodos se aplican al leer** las partidas y no al guardarlas: quitar un apodo deja todo como estaba. El nombre de cada integrante vale como un apodo más, así quien jugó como invitado conserva sus partidas al entrar al grupo con ese nombre. Por eso nombres y apodos no pueden repetirse dentro de un grupo: si no, cualquiera podría quedarse con las partidas de otro.
- **Cancelar en vez de borrar** partidas de grupo, con historial de cambios, para que nadie pueda ocultar resultados. Las partidas rápidas, en cambio, se borran del todo: son de una sola persona.
- **Disparadores** para la versión del grupo, para que ningún cambio se escape.
- Se descartó **dibujar los segmentos con el dedo** en el contador: los cuadrados se dibujan solos. Lo que sí se agregó son **gestos para cambiar el marcador** (tocar o deslizar hacia arriba suma, mantener repite, deslizar hacia abajo resta), porque la hoja ocupaba casi toda la pantalla y no se podía tocar.
- **Restar un punto y deshacer una jugada son cosas distintas:** deslizar hacia abajo saca un solo punto de la última jugada; Deshacer saca la jugada entera (lo que quede). Así se corrige un punto de más sin perder el resto de una jugada larga, y el historial de jugadas sigue siendo coherente.

## Lecciones

- **No dar algo por arreglado sin reproducir el caso real.** El error más largo era el service worker guardando respuestas de la API, y solo pasaba en el sitio publicado.
- **Medir antes de optimizar.** La lentitud no era el código sino la distancia entre el servidor y la base.
- **Un error en una lista no debe frenar las demás.** El envío de partidas rápidas se cortaba entero si el servidor rechazaba una sola, y las siguientes no se subían nunca. Cada elemento se trata por separado: el rechazo de uno se saltea, y solo la falta de conexión frena todo.
- **Validar en el servidor lo que la app ya garantiza.** El contador nunca deja un ganador sin llegar al objetivo, pero el servidor también lo comprueba: los datos pueden llegar de una versión vieja, de un error o de un pedido armado a mano.
- **Probar como lo usa la gente.** Instalada a pantalla completa, la app se comportaba distinto que en Safari.
- **Mirar el resultado, no solo los tests.** En el rediseño los tests pasaban, pero las capturas en distintos tamaños mostraron defectos que ninguna prueba veía: un indicador tapando un cuadrado, el marcador comiéndose la hoja con el celular acostado, cuadrados pegados en pantallas chicas.
- **Cambiar solo lo pedido.** Al arreglar unas pantallas se volvieron atrás otras que nadie había pedido tocar, y hubo que rehacerlo. Ante un pedido de correcciones, se corrige eso y nada más.

## Cómo publicar

1. Si hay migraciones nuevas: `npx wrangler d1 migrations apply trucostats-db --remote`.
2. `npm run deploy`.
3. Comprobar `https://trucostats.guzmandls.workers.dev/api/salud`.

Para cambiar el ícono: reemplazar `public/app-icon.svg`, correr `npm run icons` y subir el nombre de la caché en `public/sw.js`.
