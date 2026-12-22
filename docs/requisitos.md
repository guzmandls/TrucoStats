# trucoStats — Requisitos

## 1. Descripción general

El nombre de la app se escribe siempre **trucoStats**, con la t minúscula (en la app, el ícono instalado, los correos y los textos para compartir).

En los textos de la app se dice "Eliminar" (nunca "Quitar") y no se usan palabras de duda como "quizás" o "tal vez".

El ícono de la app es "tS" en crema sobre fondo negro (diseño del desarrollador, `public/app-icon.svg`); de él salen todos los tamaños.

Al abrir la app no hay pantalla de carga: mientras arranca se ve el fondo negro y enseguida la app.

La app se usa instalada en la pantalla de inicio (iPhone y Android), a pantalla completa. La zona de la hora, la señal y la batería queda en una franja negra fija; la app empieza debajo de ella y la barra inferior llega hasta el borde de abajo, dejando lugar a la barra de inicio del teléfono. En todas las pantallas la cabecera y la barra inferior quedan fijas: solo se desplaza el contenido del medio, sin barras de desplazamiento visibles y sin que la pantalla entera rebote. Mantener apretado un botón no selecciona texto (solo se puede seleccionar dentro de los campos de texto).

**Instalar la app**

- Abierta en el navegador (sin instalar), el inicio muestra una fila "Instalar app" con un botón con el ícono de descarga y una X para cerrarla; cerrada, no vuelve a aparecer. El menú del inicio tiene además la opción "Instalar app". Instalada, no se muestra ninguna de las dos.
- En Android, si el navegador lo permite, Instalar abre la instalación del sistema. Si no (o en iPhone, donde Apple no lo permite), muestra los pasos numerados: en iPhone, Compartir → "Agregar a Inicio" (dentro de "Ver más" si no aparece) → dejar activado "Abrir como app web"; en Android, menú ⋮ → "Instalar app". Siempre se aclara que, si el enlace se abrió desde WhatsApp u otra app, hay que abrirlo primero en Safari o Chrome.
- La página `/instalar` es el enlace para compartir: muestra lo que corresponde al teléfono de quien la abre.
- Quien entra por un enlace de invitación a un grupo ve la tarjeta al llegar al inicio.

Inicialmente estará destinada a un grupo de aproximadamente 15 amigos, pero se diseñará para que otros grupos puedan utilizarla en el futuro.

El objetivo es ofrecer un contador sencillo, rápido y similar al conteo tradicional en papel, incorporando historial y estadísticas.

## 2. Requisitos generales

- Será una aplicación web progresiva (PWA), instalable en iPhone.
- Su desarrollo y funcionamiento inicial deberán ser gratuitos.
- El contador deberá funcionar sin conexión a Internet.
- Los datos registrados sin conexión se sincronizarán al recuperar la conectividad.
- Permitirá consultar partidas en curso, historial y estadísticas.
- La interfaz estará diseñada principalmente para teléfonos móviles.
- Se priorizarán la facilidad de uso, la rapidez y la prevención de errores.

## 3. Usuarios, integrantes y grupos

La app está pensada para grupos de amigos donde no todos usan el contador. Por eso la pieza central es el **integrante**, que puede existir con o sin cuenta.

### 3.1. Usuarios

- Un usuario es una persona con cuenta única en trucoStats (registro e inicio de sesión).
- Podrá estar vinculado a integrantes en uno o varios grupos.
- Podrá consultar sus estadísticas individuales globales, sumando las partidas de los integrantes a los que está vinculado, en todos sus grupos.
- El perfil personal será visible para los integrantes de los grupos en los que participa.
- El registro pide un usuario (identificador único para entrar; no tiene por qué ser el nombre de la persona). El usuario puede tener mayúsculas y se guarda como se escribió, pero se compara sin distinguirlas: "Guzman" y "guzman" son el mismo usuario y se puede entrar escribiéndolo de cualquiera de las dos formas. Puede tener de 1 a 20 caracteres: letras, números, punto, guion o guion bajo. y una contraseña. El correo es opcional; junto a su título hay un botón "?" que explica que sirve para recuperar la contraseña. Se inicia sesión con el usuario o con el correo. 
- Recuperar la contraseña: en "Iniciar sesión" hay un enlace "¿Olvidaste tu contraseña?". Se escribe el usuario o el correo y, si la cuenta tiene un correo guardado, se le manda un enlace de un solo uso que vale 1 hora. El aviso es siempre el mismo ("Si existe una cuenta con ese usuario o correo y tiene un correo guardado…"), exista o no la cuenta, para no revelar quién tiene cuenta. Se pueden pedir hasta 3 enlaces por hora por cuenta. Al abrir el enlace se elige la contraseña nueva (dos veces); al guardarla se cierran todas las sesiones de la cuenta y queda iniciada la de ese celular. Las cuentas sin correo no se pueden recuperar. Los correos se envían con Brevo (plan gratuito).
- **Perfil:** es la misma página se entre desde el inicio o desde un grupo. Arriba, la foto y el anillo del porcentaje de victorias, y los bloques de victorias y jugadas; después, las secciones "Estadísticas personales" (derrotas, duración promedio, grupos), "Partidas rápidas" y "Partidas de grupo", que suman todas las partidas de la persona. Desde el inicio, debajo va "Estadísticas en grupos": una tarjeta por grupo con victorias, jugadas y porcentaje, que abre el perfil en ese grupo. Desde un grupo (al tocar un integrante en Participantes o en las estadísticas), la barra muestra su nombre y sus Pts, y debajo va "Estadísticas en “Nombre del grupo”" con el detalle (jugadas, victorias, porcentaje, derrotas, duración, rivales, compañeros y rachas). El perfil de cualquier integrante muestra sus estadísticas personales a todos los del grupo (las calcula el servidor; sin conexión se avisa y se muestran solo las del grupo). Un integrante que nadie eligió solo tiene las del grupo. Solo en el propio perfil hay lápiz y se puede tocar la foto para editar.
- **Editar perfil:** el perfil muestra solo la foto y las estadísticas. Un lápiz en la barra de arriba (y tocar la foto) abre la pantalla "Editar perfil", con la foto actual y el botón "Cambiar foto" arriba, después las secciones Usuario, Correo y Contraseña y, al final, "Eliminar cuenta". En "Editar perfil", tocar la foto la muestra en pantalla completa (sobre negro; se cierra tocando o con la X); sin foto, abre para elegir una. El lápiz aparece si hay algo para editar: una cuenta registrada o un grupo donde se sabe quién es la persona.
- Cambiar el usuario: en "Editar perfil", la sección "Usuario" (arriba de "Correo") muestra el usuario actual, un campo para el nuevo y el botón "Cambiar usuario". No pide la contraseña. Con las mismas reglas que el registro; se puede cambiar solo las mayúsculas del propio. Necesita conexión. Solo para cuentas registradas.
- Cambiar la contraseña: en "Editar perfil", la sección "Contraseña" pide la contraseña actual y la nueva dos veces. Al cambiarla, el celular donde se hizo sigue con la sesión iniciada y se cierran las sesiones de los demás celulares. Necesita conexión. Solo para cuentas registradas.
- Eliminar la cuenta: al final de "Editar perfil", el botón "Eliminar cuenta" abre un cartel que explica qué pasa ("Saldrás de todos tus grupos. Tus partidas seguirán en el historial de cada grupo. No se puede deshacer.", y cuántas partidas sin enviar se perderían) y pide la contraseña. Sale de todos sus grupos igual que con "Salir del grupo" (su integrante queda libre, sus partidas siguen contando para los demás, la administración pasa a otro si hacía falta y el grupo se elimina si era su único integrante); después se borra la cuenta con sus sesiones, y el celular queda sin sesión, en el inicio. Necesita conexión. Hace falta, entre otras cosas, para publicar en la App Store.
- Agregar o cambiar el correo: en el perfil (cuentas registradas) hay una sección "Correo". Al escribir un correo se manda un enlace de confirmación a esa dirección (vale 24 horas) y recién al abrirlo queda guardado; hasta entonces el correo de la cuenta no cambia. No se puede usar un correo que ya tiene otra cuenta.
- La cuenta registrada (con usuario y contraseña) es obligatoria para crear un grupo y para unirse a uno: así cada lugar del grupo es de una persona que puede volver a entrar desde cualquier celular. El contador y la partida rápida funcionan sin cuenta.
- Al crear un grupo, el integrante del creador aparece con su usuario como sugerencia de nombre y puede cambiarlo.
- Al abrir un enlace de invitación en el navegador de un celular, sin la app instalada, lo primero es instalarla: "Te invitaron a “<grupo>”", los pasos para instalar (en Android, además, el botón "Instalar") y la indicación de abrir después la app desde la pantalla de inicio. La app instalada desde esa página arranca en la invitación, y ahí se crea la cuenta (o se entra) y se elige el integrante. Quien ya tenía la app instalada debe eliminarla y volver a agregarla desde esa página. En la computadora se sigue directamente en el navegador.
- Al abrir un enlace de invitación sin sesión iniciada, la pantalla pide "Necesitas una cuenta", con los botones "Registrarse" e "Iniciar sesión" (que después vuelven al enlace). No se puede elegir integrante sin cuenta.
- Las cuentas invitadas (sin usuario ni contraseña) que existían antes ya no sirven para entrar a grupos: sus integrantes se liberaron y sus sesiones se cerraron.
- Grupos creados antes de las cuentas: un grupo que todavía no está en el servidor es de quien lo creó en ese celular (su administrador figura como la persona de este celular, con sus puntos y su lugar en el ranking, y al invitar el servidor lo vincula como administrador). Sin el vínculo entre la cuenta y un integrante, el servidor no deja enviar ni recibir partidas ni transmitir en vivo. Por eso, al abrir un grupo que está en el servidor, la app comprueba que el servidor sepa qué integrante es la cuenta; si no lo sabe, muestra la pregunta "¿Cuál de los integrantes eres?" (los ya elegidos por otra persona aparecen deshabilitados, con "Ya elegido"). Si el grupo no tiene ningún administrador vinculado (grupo creado antes de las cuentas, aunque otros integrantes ya se hayan unido) y la persona tiene cuenta registrada, al tocar "Soy yo" queda vinculada y como administradora; en los demás casos se une a un lugar libre. "Ahora no" cierra la pregunta y queda un aviso con el botón "Elegir quién eres".
- El nombre de usuario puede tener de 1 a 20 caracteres (letras, números, punto, guion o guion bajo; no distingue mayúsculas).
- Si la sesión vence (dura 90 días) y el servidor rechaza un envío, la pantalla principal muestra un aviso "Tu sesión venció. Inicia sesión para enviar tus partidas." con un botón "Iniciar sesión"; el aviso desaparece al iniciar sesión de nuevo.
- La barra de la pantalla principal muestra siempre si hay sesión: con la sesión iniciada, tu foto (o tu silueta) a la izquierda del menú, que abre el perfil; sin sesión, o con la sesión vencida, un botón "Entrar" que lleva a iniciar sesión (desde ahí se puede crear la cuenta).
- El menú de tres rayas de la pantalla principal muestra, en su primera línea, con qué usuario se inició sesión, en letra crema como las demás opciones; al tocarla se abre el perfil, por lo que con sesión iniciada no hay una opción "Ver perfil" aparte (sin sesión, sí).
- Solo los integrantes vinculados a una cuenta (cuenta registrada) pueden registrar partidas del grupo. Un integrante ya elegido por otra persona no se puede elegir de nuevo; el administrador podrá liberarlo.
- El menú de las tres rayas de la pantalla principal cambia según la sesión. Sin cuenta registrada: "Registrarse", "Iniciar sesión" y "Ver perfil", en ese orden, y no aparece "Crear grupo" porque exige cuenta. Con la sesión iniciada: "Crear grupo", "Ver perfil" y "Cerrar sesión", en ese orden.
- Al cerrar sesión se quitan del celular los grupos y las partidas de grupo de esa cuenta (la partida rápida se conserva); si hay partidas de grupo sin enviar, antes se avisa que se perderían. Al iniciar sesión o registrarse, los grupos de la cuenta se recuperan desde el servidor.
- Si la app quedó abierta en segundo plano con una versión vieja, al volver a verla se recarga sola cuando hay una versión nueva.
- Con la sesión iniciada, quién es la persona en cada grupo lo decide el servidor: si dice que la cuenta no es ningún integrante, se olvida el integrante que había quedado guardado en el celular y se pregunta quién es.
- La pantalla principal muestra, al pie y en chico, la fecha y hora de la versión instalada de la app ("Versión …"), para poder comprobar que se actualizó.
- Sin grupos, el inicio dice "Aún no hay grupos" y, con la sesión iniciada, ofrece el botón "Crear grupo".
- Las fechas se muestran igual en toda la app: "23 oct" y, si son de otro año, "23 oct 2025" (en el historial, "Hoy" y "Ayer" para los dos últimos días).
- Al elegir integrante (enlace de invitación o vínculo de la cuenta), si algún lugar figura como "Ya elegido" se indica que hay que iniciar sesión con la cuenta que lo eligió o pedir al administrador que lo libere.
- Mientras no exista el sistema de cuentas, cada dispositivo tendrá un perfil local único al que se atribuirán las partidas rápidas y la creación de grupos.

### 3.2. Integrantes

- Cada grupo tendrá una lista de integrantes.
- Cada integrante tendrá un nombre y, opcionalmente, una cuenta de usuario vinculada.
- Cada integrante podrá tener una foto de perfil. Si no la tiene, se mostrará una foto por defecto (una silueta sobre un fondo de color derivado del integrante, distinto dentro del grupo).
- La foto es de la cuenta: es la misma en todos los grupos de la persona, y cambiarla desde "Editar perfil" la cambia en todos. Al unirse a otro grupo, su integrante muestra esa foto; si la cuenta no tenía foto y el integrante elegido sí (se la puso un administrador), esa pasa a ser la de la cuenta. Al salir de un grupo o ser liberado, el integrante queda sin foto. Solo la persona cambia su foto; un administrador solo puede poner o cambiar la foto de un integrante que nadie eligió todavía, desde el menú "⋯" de ese integrante en Participantes ("Cambiar foto", que abre la ventana "Editar foto" con "Agregar foto" o "Cambiar foto" y, si ya hay una, "Eliminar foto").
- Un integrante sin cuenta vinculada es igualmente válido: acumula partidas y estadísticas dentro de su grupo.
- Un integrante sin cuenta no tiene estadísticas individuales globales, porque no tiene una identidad por fuera del grupo.
- Al ingresar a un grupo con el enlace de invitación, se pregunta "¿Cuál de los integrantes eres?" y el usuario elige a cuál de los integrantes existentes corresponde.
- Al elegir, el usuario puede cambiar el nombre del integrante por el suyo; el cambio lo ven todos los integrantes del grupo y también se actualiza en las partidas ya guardadas.
- Solo el administrador y el propio integrante (con su cuenta) pueden cambiar el nombre de un integrante.
- El vínculo entre cuenta e integrante es auto-declarado y no verificado; el administrador podrá corregirlo.
- Desvincular una cuenta no modifica las partidas ya registradas; solo afecta a los vínculos futuros.

### 3.3. Grupos

- Cualquier usuario podrá crear un grupo.
- El creador será automáticamente su administrador y un integrante del grupo.
- Al crear el grupo, el creador definirá la cantidad de integrantes y el nombre de cada uno.
- Los integrantes podrán invitar a otras personas mediante un enlace compartible, por ejemplo, por WhatsApp.
- Cada grupo tendrá sus propios integrantes, partidas, historial y estadísticas.
- Los integrantes podrán consultar las estadísticas correspondientes a su grupo.
- Un grupo puede tener varios administradores a la vez. Quien ya es administrador puede dar ese rol a otro integrante que ya haya sido elegido por una persona, sin dejar de serlo, y puede quitarlo (a otro o a sí mismo) siempre que quede al menos un administrador.
- Los administradores pueden administrar el grupo: agregar integrantes (botón "+" en la barra superior de Participantes, visible solo para administradores, que pide el nombre), renombrarlos, darlos de baja y liberarlos (desvincular la cuenta de quien eligió un integrante por error, para que pueda elegir de nuevo; no puede liberarse a uno mismo). Estas acciones están en el menú "⋯" de cada integrante en Participantes, visible solo para administradores, y necesitan conexión. Si el menú "⋯" no entra debajo del botón (por ejemplo, en el último integrante), se abre hacia arriba.
- Jugadores invitados: en una partida de grupo pueden jugar personas que no son del grupo, siempre que haya al menos un integrante del grupo en cada equipo (los equipos siguen teniendo la misma cantidad de jugadores, hasta 3). Se agregan en "Iniciar partida" con el botón "Agregar jugador", que pide el nombre; el invitado aparece en la lista con la etiqueta "Invitado" y su selector de equipo ("Nos" / "Ellos"), y se puede quitar de la lista. Los invitados no suman ni restan puntos y no cuentan en las estadísticas: la partida cuenta como si la jugaran solo los integrantes (por ejemplo, un integrante contra otro). La partida queda en el historial con los nombres de todos.
- Apodos: cada integrante puede tener apodos, los nombres con los que pudieron anotarlo como invitado en partidas anteriores (por ejemplo "Juan", "Juancho", "Juanito"). Al unirse a un grupo hay un campo opcional "Cómo te anotaron antes" para escribirlos, separados por coma. Cuando un invitado de una partida tiene el nombre de un apodo (sin importar mayúsculas ni tildes), la partida cuenta para ese integrante en puntos y estadísticas, también las partidas anteriores. El nombre del integrante en el grupo vale igual que un apodo: si se agrega al grupo a alguien con el mismo nombre con el que jugó como invitado, sus partidas anteriores le cuentan sin escribir apodos; los apodos hacen falta solo si lo anotaron con otro nombre. Por eso un integrante no puede tener el nombre ni el apodo de otro integrante del grupo: al agregarlo o cambiarle el nombre, el servidor lo rechaza ("Ya hay un integrante que se llama “Tolo”", "“Tolo” es el apodo de otro integrante"), y al crear un grupo no se puede guardar con dos integrantes del mismo nombre ("Hay dos integrantes con el mismo nombre."). Si por datos anteriores un nombre coincide con un apodo de otro integrante, manda el nombre. Un apodo no puede repetirse dentro de un grupo ni ser el nombre de otro integrante. Los apodos se editan desde el menú "⋯" de la tarjeta en Participantes ("Editar apodos"): los edita el propio integrante o un administrador, que puede sacarlos para que esas partidas vuelvan a quedar sin integrante vinculado. Los apodos se ven solo en Participantes, debajo del nombre del integrante (separados por coma).
- Partida en vivo: cuando un integrante cuenta una partida de grupo con conexión y sesión, el contador publica automáticamente cómo va (equipos, puntos, objetivo, tiempo y si está pausada) cada vez que cambia y cada 20 segundos. Los demás integrantes del grupo ven en la pantalla del grupo, arriba del historial, una tarjeta "En vivo" por partida con los equipos y el marcador; al tocarla se abre una pantalla de solo lectura con los mismos puntos y el mismo dibujo que ve quien cuenta, el cronómetro y una barra inferior que dice si se mira en vivo, si está pausada o quién ganó. La pantalla se actualiza sola cada 3 segundos. Solo los integrantes del grupo pueden mirarla (la partida rápida, en cambio, se comparte con un enlace: ver 4.8). Cerrar el contador no termina la partida: sigue en vivo, igual que la partida guardada en el celular de quien cuenta, hasta que termina o se cancela; si pasan 12 horas sin que nadie la toque, se da por abandonada y deja de mostrarse. Si se abrió el contador y se salió sin jugar ningún punto, no queda en vivo. Quien mira ve siempre el último marcador; la barra de abajo dice "Partida pausada" cuando está pausada, sea porque la pausaron o porque el contador lleva más de un minuto cerrado (igual que el cronómetro del contador, el tiempo se detiene ahí). Cuando la partida termina aparece un cartel "La partida terminó" ("Ganó X, 30 a 21") con el botón "Ver en el historial"; si se cancela, "La partida fue cancelada" (con el motivo, si lo hay) y el botón "Volver al grupo". El cartel se puede cerrar para seguir viendo el marcador final, y la partida terminada o cancelada deja de figurar en la lista del grupo. Puede haber varias partidas en vivo a la vez en el mismo grupo (cada celular que cuenta una partida tiene la suya, con su propio identificador): la pantalla del grupo muestra una tarjeta "En vivo" por cada una, salvo la que cuenta la propia persona. Hasta 20 a la vez por grupo.
- Los administradores pueden cambiar el nombre del grupo (hasta 20 caracteres) tocando el nombre en la barra de arriba de la pantalla del grupo, que abre el cartel "Cambiar nombre del grupo" con el campo listo para escribir; necesita conexión y los demás ven el nombre nuevo al actualizar. Un grupo que todavía no se compartió lo renombra quien lo tiene, sin conexión.
- En Participantes, un escudo junto al nombre marca a los administradores: contorno negro y, adentro, separado por un espacio crema, un escudo negro más chico (sin tilde, para que no parezca un "verificado").
- Cada integrante puede cambiar su propio nombre desde el menú "⋯" de su tarjeta en Participantes ("Cambiar nombre"); en ese menú cada integrante ve solo las opciones de su propia tarjeta ("Cambiar nombre" y "Editar apodos"), y los administradores las de todas. Un administrador puede cambiar el nombre de un integrante que todavía nadie eligió; el de quien ya eligió su lugar solo lo cambia esa persona. El nombre se actualiza también en las partidas ya guardadas, incluso en las que estaban pendientes en algún celular y se envían después del cambio (el servidor guarda siempre el nombre actual de cada integrante; los invitados quedan con el nombre con que los anotaron). Necesita conexión.
- Eliminar a un integrante del grupo (opción "Eliminar del grupo" del menú "⋯" de su tarjeta, con confirmación) lo oculta de la lista sin borrar sus partidas ni sus estadísticas.
- El administrador tendrá acceso a las funciones de administración y podrá cancelar y restaurar partidas del grupo.
- Si el grupo se queda sin administradores (porque el último se fue, fue dado de baja o liberado), el rol pasa automáticamente al integrante con cuenta más antiguo; si ninguno tiene cuenta, al integrante más antiguo.
- Mientras no exista el sistema de cuentas, el dispositivo tendrá una lista local de pertenencia: los grupos que aparecen en la pantalla inicial.
- Un usuario podrá salir de un grupo; al hacerlo, el grupo deja de aparecer en su pantalla inicial (se quita de su lista de pertenencia).
- Salir de un grupo no descuenta las partidas ya jugadas: las partidas jugadas por el usuario siguen contando en su perfil personal aunque el grupo se elimine.
- Al salir de un grupo que está en el servidor, la app avisa al servidor (necesita conexión; sin ella no se sale, para no dejar al integrante vinculado): el integrante queda libre para que otra persona lo elija y deja de ser administrador si lo era.
- Si el usuario que sale es el administrador y quedan otros integrantes, la administración pasa a otro integrante (el integrante con cuenta más antiguo, salvo que quede otro administrador) y el grupo se conserva en el servidor con sus partidas y estadísticas. El integrante que representaba al usuario queda en el grupo (desvinculado) para que sus estadísticas sigan mostrándose a los demás.
- Al salir, el grupo se quita del celular de quien sale: si vuelve a entrar con el enlace de invitación, la app le pide elegir de nuevo a qué integrante se vincula (y sus apodos), igual que la primera vez.
- Si el usuario que sale es el administrador y era el único integrante, el grupo se elimina completo (historial y estadísticas de grupo), tras un aviso que advierte que se borrarán esas estadísticas. Las partidas ya jugadas se conservan para el perfil personal.

### 3.4. Pantalla principal

- La pantalla inicial mostrará los grupos de la lista de pertenencia del dispositivo; al salir de un grupo, este deja de mostrarse.
- La pantalla inicial permitirá iniciar una partida rápida, sin grupo ni integrantes.
- La pantalla de un grupo ofrecerá la opción de salir del grupo.
- Cada grupo se presenta como una tarjeta con borde redondeado y margen a los costados (no de borde a borde, para que se note que es un botón). Empieza con una banda negra con letra crema: a la izquierda el nombre del grupo (lo más grande) y a la derecha la posición de la persona y una flecha ">" que indica que se puede tocar. Debajo, sobre fondo crema: en una línea "N integrantes · M partidas jugadas" y, a la derecha de esa misma línea, la nube tachada con la cantidad de partidas sin enviar (solo si hay); los avatares de los 8 primeros del ranking de puntos, en orden y sin contador de "+N", con los puntos de la persona a la derecha ("105 Pts", en tamaño menor al nombre); y "Última partida: ayer 21:30" (día y hora, sin el resultado; "Sin partidas todavía" si no hay).
- La posición va en la banda negra: con un trofeo dorado, plateado o de bronce si es 1º, 2º o 3º, y solo el número ("5º") del cuarto lugar en adelante. Sin partidas no hay posición ni puntos.
- Si el grupo tiene partidas sin enviar, la nube tachada con la cantidad aparece junto al nombre.
- Al seleccionar un grupo, se accederá a su historial de partidas. Las estadísticas y los participantes se consultan con botones de icono del sector superior, que llevan a sus propias pantallas.
- La pantalla de estadísticas del grupo permitirá alternar entre estadísticas grupales, individuales y enfrentamientos. El sector superior se separa de las pestañas por una línea horizontal, y la pestaña activa se distingue solo por la inversión de colores.
- Los enfrentamientos se muestran como una grilla simétrica: cada fila y cada columna corresponde a un integrante y cada celda, al resultado entre ambos.
- La pantalla de participantes no muestra estadísticas: es una lista de botones, uno por integrante, con su foto y su nombre sobre una tarjeta con margen y un bloque negro con ">" a la derecha. Al tocar uno se abre su perfil.
- Existirá un perfil personal con las estadísticas del usuario.

## 4. Gestión de partidas

Existen dos tipos de partida:

- **Partida rápida**: se inicia desde la pantalla principal, sin elegir integrantes ni modalidad. Enfrenta "Nosotros" (el usuario) contra "Ellos". Cuenta solo para las estadísticas personales del usuario y no genera historial.
- **Partida de grupo**: se inicia dentro de un grupo, eligiendo a los integrantes de cada equipo. Cuenta para el historial y las estadísticas del grupo.

### 4.1. Creación de partida de grupo

- Cualquier integrante podrá iniciar una partida dentro de su grupo.
- Se admitirán las siguientes modalidades:
  - 1 vs. 1.
  - 2 vs. 2.
  - 3 vs. 3.
- El creador seleccionará a los participantes de cada equipo entre los integrantes del grupo.
- El creador y anotador deberá integrar el equipo "Nosotros".
- Las etiquetas "Nosotros" y "Ellos" son provisorias: sirven únicamente para identificar cada lado durante la partida en curso. La identidad de cada jugador son los integrantes; las etiquetas no tienen significado estadístico.
- El puntaje de victoria predeterminado se elegirá según la modalidad (1 vs. 1, 2 vs. 2 o 3 vs. 3).
- El puntaje de victoria podrá modificarse antes de iniciar la partida y también durante la partida en curso, desde el sector superior del contador.
- El puntaje de victoria nunca podrá fijarse en un valor ya alcanzado por algún equipo: para bajarlo primero habrá que corregir el marcador con Deshacer.
- Se admitirán puntajes entre 10 y 100, en intervalos de 10.
- El creador será el único anotador autorizado.
- Los demás integrantes podrán visualizar la partida en curso cuando tengan conexión, pero no modificarla.

### 4.2. Conteo de puntos

- Cada equipo tendrá su propio marcador.
- Los puntos se representarán mediante los símbolos tradicionales del truco: cuadrados formados por cuatro lados y una diagonal.
- Cada segmento representará un punto.
- Cada cuadrado completo con su diagonal representará cinco puntos.
- Los cuadrados se dibujan solos a medida que se anotan puntos (con gestos sobre la hoja o con los botones; ver 4.3).
- Los cuadrados tienen las esquinas rectas (sin redondear), extremos redondeados y un trazo firme. Al sumar un punto, el trazo nuevo se dibuja de un extremo al otro en menos de una quinta de segundo; no se anima al abrir una partida que ya tenía puntos, al deshacer ni si el dispositivo pide reducir las animaciones.
- El orden predeterminado de los segmentos será: lado izquierdo, lado superior, lado derecho, lado inferior y diagonal (del vértice inferior izquierdo al superior derecho).
- Se podrá corregir un punto suelto (deslizando hacia abajo) o una jugada entera (Deshacer).
- No será necesario registrar cada movimiento del contador en el historial de auditoría.

### 4.3. Sistema de interacción

Dibujar los segmentos con el dedo sigue descartado: los cuadrados se dibujan solos. Lo que sí existe son **gestos para cambiar el marcador**: casi toda la superficie de cada mitad de la hoja es táctil, así no hace falta apuntar a un botón chico para la acción más frecuente.

**Gestos sobre la hoja** (mitad izquierda: Nosotros; mitad derecha: Ellos)

| Gesto | Qué hace |
|---|---|
| Tocar | Suma un punto. Los toques rápidos seguidos suman uno cada uno. |
| Mantener apretado | Después de una pausa breve suma de a uno, cada vez más rápido hasta un límite, hasta soltar. |
| Deslizar hacia arriba un tramo corto (unos 32 px) | Suma un punto, igual que tocar. |
| Deslizar hacia arriba y mantener el dedo apoyado | Igual que mantener apretado: sigue sumando hasta soltar (todo cuenta como una sola jugada). |
| Deslizar hacia abajo un tramo corto (unos 32 px) | Resta un punto. |
| Deslizar hacia abajo y mantener el dedo apoyado | Resta de a uno, cada vez más rápido, hasta soltar. |

- El equipo se decide al apoyar el dedo: si el dedo cruza la línea del medio, el gesto sigue siendo del equipo donde empezó.
- El toque cuenta al levantar el dedo. Un movimiento chico e involuntario (hasta 10 px) no lo anula; un deslizamiento hacia un costado, o uno vertical más corto que el tramo, no anota nada.
- Deslizar hacia abajo nunca suma un punto antes de restar.
- Un segundo dedo apoyado sin querer se ignora.
- La repetición se corta al soltar, si el navegador cancela el gesto, si se abre un diálogo o el menú, si la app pasa a segundo plano y al salir de la pantalla.
- Al alcanzar el puntaje de victoria la suma se detiene y la confirmación se pide una sola vez.
- Tocar la hoja con un menú abierto solo cierra el menú.
- Los gestos solo están en el contador de quien cuenta. Quien mira una partida en vivo o compartida no puede cambiar el marcador.
- Las restricciones del navegador (desplazamiento, zoom por doble toque, selección de texto, menú de la pulsación larga) se desactivan solo sobre las mitades de la hoja, no en el resto de la app.

**Ritmo de la repetición**

- Pausa inicial de 380 ms; después un punto cada 260 ms, cada vez un 12 % más rápido, hasta un punto cada 90 ms.
- Con ese ritmo, 3 puntos llevan cerca de 0,9 s, 5 cerca de 1,3 s y 7 cerca de 1,6 s: rápido para las jugadas comunes y fácil de cortar a tiempo.
- El mismo ritmo usan los botones de sumar y de deshacer.

**Respuesta visual y táctil**

- La mitad que se está tocando se oscurece apenas; durante una repetición, un poco más.
- El número del marcador da un pequeño salto al cambiar.
- Junto al número aparece cuánto se acaba de anotar ("+1", "+2", "+3"…, o "−1"…), mientras se anota y hasta un segundo después.
- Mientras se desliza, el "+1" (hacia arriba) o el "−1" (hacia abajo) aparece junto al número, cada vez más firme, antes de que cuente.
- En los celulares que lo permiten, una vibración muy breve marca el comienzo de una repetición, una resta por deslizamiento y el tope (cero o el puntaje de victoria). No hay sonidos.

**Descubrimiento**

- No hay instrucciones sobre la hoja: el menú del contador tiene la opción "Instrucciones de uso", con una tabla breve de los gestos, de N y E y de Deshacer.
- Los botones siguen estando para quien no usa gestos.

**Botones**

- En el centro de la barra inferior hay un único botón redondeado partido al medio: "N" (sumar a Nosotros) y "E" (sumar a Ellos), con nombre accesible "Sumar a Nosotros" / "Sumar a Ellos". La división del botón queda justo debajo de la línea que separa a los equipos. A los costados, un botón Deshacer redondo para cada equipo (Nosotros a la izquierda, Ellos a la derecha).
- Un toque de N o E suma un punto; mantenerlo suma continuamente, con el mismo ritmo de la hoja. Se deshabilita al alcanzar el puntaje de victoria.
- Cada punto agregado completa automáticamente el siguiente segmento disponible.

**Corrección: un punto o una jugada**

- Una jugada es todo lo que se sumó de una vez (un toque, o una pulsación mantenida entera).
- Deslizar hacia abajo resta **un punto**: lo saca de la última jugada de ese equipo. Si la jugada queda vacía, desaparece.
- Deshacer quita **la última jugada completa** de ese equipo (lo que quede de ella). Mantener presionado Deshacer quita jugadas de a una, en forma continua.
- Ejemplo: con 10 puntos, mantener apretado suma 5 (llega a 15, una sola jugada de 5); deslizar hacia abajo deja 14 (la jugada queda de 4); Deshacer vuelve a 10.
- No se podrá bajar de cero ni pasar el puntaje de victoria.

### 4.4. Distribución visual del contador

- Arriba, la barra negra con Volver, el cronómetro y el menú (hamburguesa) con las mismas opciones que la pantalla principal, más "Instrucciones de uso" y el cambio del puntaje de victoria.
- Debajo, el marcador: una banda negra dividida al medio con el nombre de cada equipo en versalitas y su puntaje en números grandes. La línea del medio del marcador va de la barra de arriba a la hoja. El objetivo ("a 30", con la "A" bien visible) cuelga de la línea crema que separa la barra de arriba del marcador, justo donde empieza la línea del medio: es una lengüeta crema pegada a esa línea (no un recuadro suelto). Es un botón: al tocarlo se abre "Puntuación máxima" con − y + para cambiarla.
- Debajo, la hoja: dos mitades verticales separadas por una línea fina, la izquierda para "Nosotros" y la derecha para "Ellos". Ocupa todo el alto disponible.
- Abajo, la barra fija negra con el botón N | E y los dos Deshacer. La línea que divide la hoja termina donde empieza la barra: en la barra, la división solo aparece dentro del botón N | E.
- Ninguna línea termina en el aire: cada línea llega a otra línea, a un borde o a otra zona.

**La hoja**

- Simula una hoja con renglones horizontales finos; cada cuadrado se apoya sobre un renglón y ocupa casi todo su lugar (el 78 % del alto).
- Los cuadrados van siempre en una sola columna por equipo (nunca en dos).
- **Hoja entera:** a 10 y a 20 la partida entera va siempre en una sola hoja y se anota de corrido, sin cambiar de pantalla al pasar a buenas (los cuadrados se achican si hace falta para que entren los 4). Con objetivos más altos también va entera si los cuadrados quedan casi del mismo tamaño (al menos el 85 %) que mostrando una parte por vez: pasa, por ejemplo, a 30 en una tablet. En un celular, a 30 o más, no.
  - Con la hoja entera, entre las malas y las buenas queda un renglón. Cuando algún equipo pasa a buenas aparece la línea de la mitad, de borde a borde de la hoja, como en la hoja de papel.
- **Hoja partida:** si no, la hoja se parte en dos y los cuadrados se calculan para que una parte entera (las malas o las buenas) entre en la pantalla. Así no hay línea de la mitad.
- Cada parte empieza con un renglón de título. En la esquina de arriba de cada mitad, hacia afuera (Nosotros a la izquierda, Ellos a la derecha), se lee solo la parte en la que está ese equipo: "Malas" o "Buenas", con una línea de tinta debajo, sobre el primer renglón, y otra al costado que sube hasta el borde de arriba. Queda fijo, siempre a la vista. Un equipo está en buenas cuando pasa la mitad del objetivo (a 30, desde 16).
- Con la hoja partida, cada mitad se mueve sola: mientras el equipo está en malas muestra las malas desde arriba; cuando pasa a buenas, su mitad se corre sola y muestra las buenas desde arriba, exactamente igual que las malas al empezar. Si vuelve a malas (al restar o deshacer), vuelve a mostrar las malas. Así casi nunca hace falta mover la hoja.
- La hoja no se puede mover a mano.
- La palabra de la esquina dice en qué parte está cada equipo. Debajo del último cuadrado queda un renglón libre. Con renglones muy bajos (celular acostado), la palabra se achica para entrar en su renglón.
- Con el celular acostado el marcador se compacta para dejarle alto a la hoja.

**Cambio del puntaje de victoria**

- El puntaje de victoria no se muestra dentro de la hoja: se ve en el objetivo del marcador y se cambia tocándolo o desde el menú.
- La opción del menú muestra el puntaje actual entre dos botones "−" y "+", que lo ajustan de 10 en 10: el puntaje de victoria es siempre un múltiplo de 10 (así las malas y las buenas tienen la misma cantidad de cuadrados y los renglones quedan alineados).
- El botón "−" se deshabilita cuando el puntaje ya no puede bajar sin quedar en un valor alcanzado.

### 4.5. Finalización de partidas

- Alcanzar el puntaje de victoria no finalizará automáticamente la partida.
- Al alcanzar ese puntaje aparecerá la opción de confirmar la finalización, como un diálogo modal superpuesto (el mismo componente que usa la confirmación de cancelar la creación de un grupo), no como una franja dentro de la pantalla.
- El anotador podrá corregir el marcador antes de confirmar.
- Rechazar la confirmación ("No") descontará el punto que alcanzó el puntaje de victoria, para poder continuar la partida; después se podrá corregir con Deshacer, que quita el movimiento completo.
- Solamente el anotador podrá confirmar la finalización.
- Una vez confirmada, la partida pasará al historial de partidas jugadas.
- El resultado se incorporará a las estadísticas.
- No se requerirá confirmación del equipo perdedor.
- Las partidas finalizadas no podrán editarse directamente.

### 4.6. Cancelación y anulación

- Una partida en curso se puede cancelar o reiniciar libremente, sin dejar registro.
- Una partida finalizada la puede cancelar el administrador del grupo en cualquier momento. Quien la registró, si no es administrador, puede cancelarla solo durante 1 hora desde que el servidor la recibió (el plazo no depende de la hora que informa el celular).
- La restauración la puede hacer el administrador siempre; quien canceló, si no es administrador, durante 1 hora desde la cancelación.
- Pasado el plazo, el botón no aparece para quien no es administrador, y el servidor también lo rechaza.
- En la lista del historial, cada partida ya enviada muestra un botón "⋯" con la opción "Ver historial" (para cualquier integrante) y, si la persona tiene permiso, "Cancelar partida" o "Restaurar partida".
- "Ver historial" abre una ventana con todo lo que pasó con la partida, del más antiguo al más reciente: cuándo y quién la registró y cada cancelación o restauración (quién, cuándo y el motivo). Necesita conexión.
- Al cancelar se puede escribir un motivo, que es opcional (hasta 200 caracteres).
- Cancelar y restaurar una partida ya enviada necesitan conexión, porque el servidor valida los permisos. Una partida que todavía no se envió se puede cancelar y restaurar sin conexión: queda marcada así en el celular y, cuando hay conexión, sube ya cancelada como cualquier otra: el servidor la guarda cancelada (con el motivo y en el historial de cambios) en el mismo paso, así nunca queda contando una partida abandonada. Si el servidor ya la tenía sin cancelar, se cancela aparte; si no lo permite, queda como diga el servidor, salvo que no sea una partida terminada válida (empatada o sin llegar al objetivo): esa la cancela siempre quien la registró, porque nunca debió contar.
- Las partidas anuladas no contarán para las estadísticas ni para los puntos.
- Las partidas anuladas seguirán apareciendo en el historial del grupo, marcadas como "Cancelada", para que el administrador no pueda ocultar partidas. El texto es neutro: no insinúa trampa, porque una partida se cancela también por errores al contar o al armar los equipos.
- Si el responsable se equivocó, puede restaurar la partida: vuelve a contar y queda registrado.
- Se conservarán los datos originales de las partidas anuladas.
- Se registrará quién canceló y quién restauró cada partida, cuándo y el motivo.
- Una partida que aún no terminó puede cancelarse o reiniciarse libremente, sin dejar registro.
- Motivo de este diseño: cualquier integrante puede registrar partidas (incluso a propósito para ganarlas), así que el administrador es quien valida; y como el administrador también podría abusar, nada se borra, solo se marca.
- Las partidas finalizadas no podrán eliminarse físicamente mediante las funciones normales de la aplicación.

### 4.7. Duración de la partida

- Cada partida tendrá un timer que mide su duración.
- El timer comienza al iniciar la partida y termina al confirmar la finalización.
- El tiempo se mostrará en pantalla durante la partida.
- Quien cuenta puede cancelar la partida que está contando desde el menú de las tres rayas del contador ("Cancelar partida", solo si ya hay puntos). Aparece un cartel "¿Cancelar la partida?" con "Quedará cancelada en el historial.", un campo "Motivo (opcional)" y los botones "Cancelar partida" y "Seguir jugando". En una partida de grupo queda en el historial como cancelada, con el marcador que tenía (aunque esté empatada o no haya llegado al objetivo), y no cuenta para puntos ni estadísticas; la partida rápida simplemente se descarta (el cartel dice "Se borrará el marcador."). Solo quien la cuenta puede cancelarla. Si no hay conexión, la cancelación queda guardada y se envía cuando vuelva.
- La partida podrá pausarse: pausar solo detiene el timer. No aparece ningún aviso ni se bloquea nada; se puede seguir usando el contador y navegar por la app.
- Una partida pausada se reanuda con el botón del timer o al sumar puntos. Deshacer no la reanuda.
- Si el contador se cierra (o la app pasa a segundo plano) sin pausar, la partida se pausa sola 60 segundos después de la última vez que estuvo abierto, para que no quede corriendo el tiempo mientras nadie juega. Al volver dentro de esos 60 segundos sigue corriendo normalmente.
- El tiempo en pausa no contará para la duración.
- Solamente el anotador podrá pausar y reanudar.
- La duración se guarda junto con el resultado al finalizar la partida.
- La duración se usa en las estadísticas (promedios, partidas más largas y más cortas).

### 4.8. Partida rápida

- Se inicia desde la pantalla principal, sin elegir integrantes.
- No se elige modalidad; internamente se comporta como 1 vs. 1.
- Enfrenta "Nosotros" (el usuario) contra "Ellos".
- Gana el usuario si gana "Nosotros"; pierde si gana "Ellos".
- Tiene timer y pausa, igual que la partida de grupo.
- El puntaje de victoria es configurable, con un valor por defecto, igual que en la partida de grupo (desde el sector superior del contador).
- Se guarda en el historial de partidas rápidas: primero en el celular y, con una cuenta iniciada, también en la cuenta (se ve desde cualquier celular donde se inicie sesión y cuenta para las estadísticas personales). Una partida rápida jugada sin cuenta se sube a la cuenta con la que se inicie sesión después. Al cerrar sesión se quitan del celular las que ya están en la cuenta.
- Historial de partidas rápidas: opción "Partidas rápidas" en el menú de tres rayas de la pantalla principal (con o sin sesión). Mismo formato que el historial de un grupo (agrupado por día, con el marcador), pero con los equipos "Nosotros" y "Ellos", sin fotos y sin puntos. Cualquier partida se puede eliminar desde su menú "⋯" ("Eliminar partida", con confirmación): se borra del todo, sin quedar cancelada, del celular y de la cuenta (sin conexión, de la cuenta en cuanto vuelva).
- No genera estadísticas de grupos, ni de rivales, ni de compañeros.
- Compartir en vivo: en el menú del contador de la partida rápida, "Compartir en vivo" muestra un código QR y el enlace de la partida (con "Compartir enlace" y "Copiar enlace"). Quien escanea el QR o abre el enlace la mira en vivo, sin cuenta, con la misma pantalla de solo lectura que la partida en vivo de grupo (se actualiza cada 3 segundos). La opción solo aparece con una cuenta iniciada: sin cuenta no se puede compartir, así que no se muestra. El enlace es secreto y difícil de adivinar, y es el mismo aunque se vuelva a abrir el diálogo. Al terminar o cancelar la partida, quien mira ve el cartel correspondiente; la partida siguiente ya no está compartida. Si nadie la actualiza en 12 horas, deja de verse. Hasta 5 partidas compartidas a la vez por cuenta.

## 5. Historial de partidas

Cada grupo dispondrá de un historial de partidas finalizadas válidas. El historial se consulta entrando al grupo correspondiente desde la pantalla principal, no como una pantalla suelta.

Las partidas rápidas no generan historial: se juegan de forma rápida y solo cuentan para las estadísticas personales del usuario.

### 5.1. Presentación

- El historial se agrupa por día, con un título en una banda negra con letra crema: "Hoy", "Ayer" y después la fecha corta ("18 oct", y con el año si es de otro año).
- Cada partida es una fila de ancho completo bajo la banda negra de su día, con una barra vertical negra a la izquierda. Lo único que lleva arriba es la tarjeta: un recuadro con contorno que une a los equipos con sus puntajes (a la izquierda un renglón por equipo, divididos por una línea fina, con avatares y nombres: ganador en negrita, perdedor atenuado; a la derecha el bloque negro con los dos puntajes en crema, separados por una línea fina crema, cada uno a la altura de su equipo). No se muestran la modalidad ni el objetivo. Debajo de la tarjeta, una única línea con la hora, la duración y, si corresponde, "Sin enviar" o "Cancelada"; a la derecha de esa misma línea van los puntos que la persona sumó o restó ("+12 Pts", "−8 Pts") y el menú de opciones. Solo el motivo de una cancelación, por ser largo, va en una línea aparte.
- El motivo de una partida cancelada se muestra en una línea debajo de la partida.
- Si la persona jugó, se muestra cuántos puntos sumó o restó en esa partida ("+12 Pts", "−8 Pts"). No se muestra si no jugó, si la partida fue cancelada o si el cambio fue de 0.

### 5.2. Navegar y buscar

- El historial se recorre deslizando hacia abajo. Carga las partidas por tandas: al llegar al final de las cargadas, trae las siguientes automáticamente (scroll infinito), sin botones de paginación.
- El menú del grupo (las tres rayas) tendrá la opción "Búsqueda", con una lupa, para buscar partidas por fecha (número o mes), participantes, resultado, modalidad u otros datos. Cada palabra escrita debe aparecer en la partida.
- El aviso de partidas sin enviar (nube tachada con la cantidad) queda en el encabezado, a la izquierda de los puntos. El encabezado se mantiene despejado para que el nombre del grupo no se corte.
- La búsqueda cubre todo el historial del grupo, no solo las partidas ya cargadas.

Para cada partida se guardará:

- Fecha de la partida.
- Tipo de partida (rápida o de grupo).
- Grupo al que pertenece (solo en partidas de grupo).
- Modalidad y puntaje de victoria (la modalidad solo en partidas de grupo).
- Duración de la partida.
- Participantes de cada equipo.
- Puntuación final de ambos equipos.
- Equipo ganador.
- Usuario que creó y finalizó la partida.

Cada partida de grupo se identifica por los integrantes de cada equipo (por ejemplo, "Juan - Pedro vs Luis - Ana, 30 – 21"), nunca por las etiquetas "Nosotros" y "Ellos".

El historial y las estadísticas de grupo dependen de que existan grupos e integrantes: sin ellos no hay a quién atribuir cada partida de grupo. Por eso los grupos y los integrantes deben implementarse antes que el historial y las estadísticas de grupo.

El historial muestra solo las partidas válidas. Las canceladas salen del historial y de las estadísticas (ver 4.6), pero siguen a la vista de todos para que nadie pueda ocultar un resultado: el menú del grupo (las tres rayas) tiene la opción "Canceladas" (después de "Estadísticas"), que abre la pantalla "Partidas canceladas". Ahí se ven con el mismo formato que el historial (agrupadas por día, marcadas "Cancelada", con su motivo), con una lupa en la barra de arriba para buscar igual que en el historial, y desde el menú "⋯" de cada una se puede restaurar (con los mismos permisos) o ver su historial de cambios. Al cancelar una partida pasa a esa pantalla; al restaurarla vuelve al historial. Sin ninguna, dice "No hay partidas canceladas".

## 6. Estadísticas

Las estadísticas se calcularán a partir de las partidas válidas, excluyendo las anuladas. Cada partida guarda su duración, que se usa en varios cálculos.

Dentro de cada grupo habrá dos apartados (estadísticas grupales y estadísticas individuales) y una tabla de enfrentamientos. Los integrantes con cuenta vinculada tendrán además un perfil personal.

El usuario tendrá estadísticas personales que combinan partidas rápidas y partidas de grupo, con un desglose entre ambas.

### 6.1. Estadísticas grupales

Resumen del grupo, visible para todos sus integrantes.

- Cantidad total de partidas jugadas.
- Duración promedio de las partidas.
- Partida más larga, partida más corta, partida más pareja (menor diferencia de puntos) y partida con mayor diferencia de puntos. Cada una muestra el resultado, los equipos que jugaron y la fecha, sin fotos. Si hay empate, en la más pareja gana la que más duró y en la de mayor diferencia, la que menos duró.
- Integrante con más victorias.
- Integrante con mejor porcentaje de victorias.
- Integrante con más derrotas.
- Integrante con peor porcentaje de victorias.
- Integrante con más partidas jugadas.
- Mejor pareja (los dos integrantes con mejor porcentaje de victorias juntos).
- Mejor trío (los tres integrantes con mejor porcentaje de victorias juntos).
- Peor pareja (los dos integrantes con peor porcentaje de victorias juntos).
- Peor trío (los tres integrantes con peor porcentaje de victorias juntos).
- Mayor racha de victorias y mayor racha de derrotas del grupo.
- Racha de victorias y racha de derrotas en curso (los resultados seguidos más recientes de cada integrante).
- Rivalidad más repetida: el par de integrantes que más veces se enfrentó, con las victorias de cada uno.

Una racha son al menos dos resultados seguidos iguales; uno solo no cuenta. Si varios integrantes empatan en una racha (por ejemplo, compañeros de equipo), se muestran todos. Si nadie la tiene, se muestra un guion.

Los nombres de los integrantes de un mismo equipo se separan con un guion ("Juan - Pedro"). En los récords, rachas, parejas, tríos y rivalidades se muestra la foto de cada integrante; cuando son varios, las fotos se apilan superpuestas para ahorrar espacio.

Una pareja se cuenta cuando dos integrantes jugaron en el mismo equipo, aunque ese equipo tuviera tres integrantes. Un trío se cuenta cuando los tres integrantes jugaron juntos en el mismo equipo.

Las comparaciones entre integrantes se presentan de forma visual (podio olímpico, barras y rankings), no solo como listas de datos.

El podio muestra hasta tres integrantes ordenados por puntos (ver §6.4), desempatando por porcentaje de victorias y luego por cantidad de victorias. Dos integrantes comparten el mismo puesto cuando tienen los mismos puntos, el mismo porcentaje de victorias **y** la misma cantidad de victorias; en ese caso se muestran los tres bloques con el mismo número de puesto. Cada bloque del podio muestra los puntos, el porcentaje de victorias y la cantidad de partidas jugadas.

### 6.2. Estadísticas individuales del grupo

Para cada integrante del grupo, sus números dentro de ese grupo.

- Cantidad de partidas jugadas.
- Victorias y derrotas.
- Porcentaje de victorias.
- Duración promedio de sus partidas.
- Integrante al que más le gana (con su foto).
- Integrante contra el que más pierde (con su foto).
- Mejor compañero (mayor porcentaje de victorias juntos, con su foto).
- Peor compañero (menor porcentaje de victorias juntos, con su foto).
- Puntos (Pts) acumulados en el grupo.
- Racha más larga de victorias y de derrotas.

El porcentaje de victorias se representa con un anillo circular lleno según el porcentaje, con un color interpolado de forma continua (rojo en los valores bajos, ámbar en los medios y verde en los altos) y el número visible en el centro. La barra de porcentaje del ranking usa el mismo color.

En la pestaña individual se comparan los integrantes mediante un ranking ordenado por puntos (con los mismos desempates que el podio). Es una tabla con encabezado ("Jugador", "Puntos"); cada renglón lleva el puesto en números grandes (los tres primeros en tinta plena, del cuarto en adelante en gris), el avatar, el nombre con su récord ("10V · 2D") y su porcentaje de victorias, una barra fina en tinta con ese porcentaje y, a la derecha, los puntos en números grandes con "Pts" chico debajo; los integrantes que todavía no jugaron ninguna partida van al final, aunque tengan los 1500 de arranque. Al tocar el nombre de un integrante se abre su perfil.

### 6.3. Enfrentamientos

Tabla donde se consulta, para cada integrante contra cada uno del resto del grupo:

- Cantidad de partidas jugadas entre ambos.
- Porcentaje de victorias de cada uno contra el otro.

Se presenta como una grilla simétrica: el eje de filas muestra los nombres y el eje de columnas, las fotos de perfil; cada celda, el resultado entre ambos.

### 6.4. Sistema de puntos (Pts)

Cada integrante acumula puntos (Pts) dentro de cada grupo, según los resultados de las partidas de grupo. Es un sistema **Elo**, como el del ajedrez. **Todos empiezan en 1500.** Los puntos se calculan a partir de las partidas ya guardadas, procesándolas en orden cronológico (de la más antigua a la más reciente). Los Pts solo se calculan para partidas de grupo, porque las partidas rápidas no tienen integrantes asociados, y los jugadores invitados no suman ni restan.

La idea: antes de cada partida se calcula **qué tan probable era que ganara cada equipo** según sus puntos. Después, **lo que suma el equipo ganador lo resta el perdedor**, y es más cuanto más sorprendente fue el resultado: ganarle a alguien con más puntos suma mucho y ganarle a alguien con menos, poco; perder contra alguien con menos puntos resta mucho y contra alguien con más, poco. Perder resta desde la primera partida, así que jugar más no da ventaja por sí solo: queda arriba quien gana más.

**Constantes**

| Nombre | Valor | Qué es |
|---|---|---|
| Puntos de inicio | 1500 | Con lo que empieza todo integrante. |
| Base | 30 | Tamaño de una partida a 30 puntos con diferencia media. |
| Escala | 1,5 | Agranda los números para que los puntos se separen más, sin cambiar el orden de la tabla. |
| Divisor | 600 (400 × escala) | Con 600 puntos más que el rival, un equipo es 10 veces más probable ganador. |
| Multiplicador | 3 (2 × escala) | Cuánto se mueve por cada punto de tamaño de la partida. |

**Cómo se calcula una partida**

1. Se calcula el tamaño de la partida: `30 × factor de objetivo × factor de diferencia`.
   - Factor de objetivo: `objetivo / 30`, entre 0,5 y 1,5 (a 40 puntos mueve 1,33 veces; a 10, la mitad).
   - Factor de diferencia: `0,75 + 0,5 × diferencia / objetivo`, de 0,75 (ganar muy ajustado) a 1,25 (golear por todo el objetivo).
2. Se calcula la probabilidad de que gane cada equipo, con el promedio de puntos de sus integrantes: `1 / (1 + 10 ^ ((promedio del rival − promedio propio) / 600))`. Entre parejos es 0,5.
3. Cada integrante del equipo ganador **suma** `3 × tamaño × (1 − su probabilidad de ganar)`, y cada integrante del equipo perdedor **resta** lo mismo.
4. Los resultados se redondean. Como seguridad, nadie baja de 0 (en la práctica no se llega).

**Cuánto mueve una partida a 30 puntos con diferencia media, según los puntos del rival**

| Diferencia con el rival | Gana | Pierde |
|---|---|---|
| 600 menos | +8 | −82 |
| 300 menos | +22 | −68 |
| 150 menos | +32 | −58 |
| Parejos | +45 | −45 |
| 150 más | +58 | −32 |
| 300 más | +68 | −22 |
| 600 más | +82 | −8 |

**Qué se espera de este sistema**

- Entre jugadores parejos los puntos se quedan cerca de 1500. Quien gana 2 de cada 3 partidas contra otro termina unos 180 puntos arriba de él.
- Después de muchas partidas, en un grupo con niveles distintos los puntos quedan más o menos entre 900 y 2100.
- Un integrante que todavía no jugó tiene 1500, pero en el ranking va al final (ver §6.3).
- Todos los números se pueden retocar en un solo lugar (las constantes de `src/features/matches/points.ts`).
- Los puntos se recalculan siempre desde las partidas: si se cancela o se restaura una partida, o se corrige un apodo, todo se recalcula. Un cambio en el sistema vale también para las partidas ya jugadas.

### 6.5. Perfil personal

Los usuarios tendrán un perfil con sus estadísticas personales: sus partidas rápidas más las de los integrantes a los que están vinculados, en todos sus grupos.

- Cantidad total de partidas.
- Victorias y derrotas.
- Porcentaje de victorias.
- Duración promedio.
- Cantidad de grupos en los que participa.
- Desglose de partidas: totales, rápidas y de grupo.
- Partidas rápidas: cantidad, porcentaje de victorias y duración promedio.

El perfil personal será visible para los integrantes de los grupos en los que participa.

Al abrir el perfil de otro integrante desde un grupo, la página se muestra recién cuando el servidor responde (es quien sabe si ese integrante tiene cuenta y sus estadísticas personales): mientras tanto se ve solo la barra de arriba, ya con su nombre y sus puntos. Nunca aparece primero incompleta y después cambia.

Cada partida de grupo se cuenta desde el equipo del integrante de la persona (también si la anotaron con un apodo): gana si ganó su equipo. Las partidas de grupo en las que no jugó no cuentan.

### 6.6. Criterios de cálculo y privacidad

- En partidas por equipos, cada victoria contará como una victoria individual de cada integrante del equipo ganador frente a cada integrante del equipo perdedor.
- El porcentaje de victorias se calcula sobre las partidas jugadas.
- Las comparaciones de "más/menos" y "mejor/peor" exigirán un mínimo de 3 partidas jugadas, para no basarse en porcentajes engañosos.
- "Mejor compañero" y "peor compañero" solo aplican a partidas con equipos de más de un integrante (2 vs. 2 y 3 vs. 3).
- En las partidas rápidas se cuenta una victoria si gana "Nosotros" y una derrota si gana "Ellos".
- Las partidas rápidas no generan estadísticas de rivales ni de compañeros.
- Los integrantes sin cuenta vinculada solo tienen estadísticas del grupo, no perfil personal.
- Las partidas anuladas quedarán excluidas de todos los cálculos estadísticos.

## 7. Funcionamiento sin Internet

trucoStats tendrá un funcionamiento offline-first.

- La aplicación podrá abrirse sin Internet después de haberse instalado y preparado correctamente.
- Permitirá iniciar partidas utilizando integrantes del grupo previamente almacenados en el dispositivo.
- Permitirá contar puntos mediante botones.
- Permitirá finalizar partidas y guardar sus resultados localmente.
- Permitirá consultar el historial y las estadísticas disponibles en el dispositivo.
- Los datos pendientes se sincronizarán cuando vuelva a existir conexión.
- La sincronización se intentará al recuperar la conexión y al volver a abrir la aplicación. Mientras la pantalla de un grupo está abierta, además, se sincroniza cada 5 segundos y al volver a la app desde otra, para ver las partidas que registraron los demás. Si nada cambió, el servidor responde "sin cambios" sin volver a mandar el grupo ni las partidas.
- Se mostrará claramente si existen partidas pendientes de sincronización. Si no se pueden enviar, la pantalla del grupo dice por qué (sin sesión, cuenta sin vincular a un integrante, servidor sin respuesta o sin conexión) y ofrece "Reintentar"; un fallo nunca pasa en silencio.
- Los cambios del grupo (nombres, fotos, integrantes, apodos) se traen aunque las partidas no se puedan traer.
- Si la foto propia no llega al servidor (sin conexión o sin vínculo), la app lo avisa, la conserva en el celular y reintenta enviarla en cada sincronización sin que lo que dice el servidor la pise.
- No se dependerá exclusivamente de sincronización automática en segundo plano.

Cada partida tendrá un único anotador responsable para evitar modificaciones simultáneas desde distintos dispositivos.

## 8. Seguridad y auditoría

- Cada usuario tendrá una identidad única.
- Cada grupo tendrá al menos un administrador.
- Solo el anotador autorizado podrá modificar una partida en curso.
- Solo los usuarios autorizados podrán cancelar o anular partidas.
- Los permisos se comprobarán en el servidor.
- Las partidas finalizadas y las anulaciones conservarán información de auditoría.
- El registro de auditoría identificará al responsable y la fecha de las acciones relevantes.
- Los usuarios no podrán modificar directamente los resultados almacenados en la base de datos.
- Los datos de cada grupo solamente estarán disponibles para sus integrantes, salvo las funciones de administración que requieran permisos especiales.
- Las estadísticas globales (perfil personal) serán visibles para los integrantes de los grupos en los que participa el usuario.
- Límite de intentos: 10 contraseñas incorrectas en 15 minutos (al iniciar sesión, cambiar la contraseña o eliminar la cuenta) bloquean ese usuario 15 minutos; 30 desde una misma conexión bloquean esa conexión. Mensaje: "Demasiados intentos. Inténtalo de nuevo en 15 minutos." Como máximo 10 cuentas nuevas por hora desde una misma conexión ("Se crearon demasiadas cuentas desde esta conexión. Inténtalo de nuevo en una hora.").
- La app y la API se usan siempre por https (http redirige a https) y mandan cabeceras de seguridad (CSP, HSTS, nosniff, sin referrer, sin marcos de otros sitios).
- Las fotos solo se aceptan como imágenes JPEG, PNG o WebP. Los apodos solo los reciben los integrantes del grupo.
- El servidor solo acepta partidas terminadas (de grupo o rápidas) en que el ganador llegó al objetivo y el perdedor no; una cancelada mientras se contaba puede estar empatada o sin llegar al objetivo.
- Todos los días (a las 4:00 de Uruguay) el servidor borra lo vencido: sesiones y enlaces de correo vencidos, intentos fallidos que ya no bloquean y partidas en vivo abandonadas o terminadas hace más de una hora.
- Las dependencias del proyecto se mantienen sin vulnerabilidades conocidas (`npm audit`).

## 9. Tecnologías previstas

- **Frontend:** React y TypeScript.
- **Aplicación instalable:** PWA.
- **Almacenamiento local:** IndexedDB.
- **Funcionamiento offline:** Service Worker. Guarda solo los archivos de la app; los datos del servidor (`/api`) nunca se guardan en caché ni se responden desde ella.
- **Backend:** Cloudflare Workers.
- **Base de datos:** Cloudflare D1 (SQLite/SQL).
- **Hosting:** Cloudflare.
- **Control de versiones:** Git y GitHub.
- **Entorno de desarrollo:** VS Code.

Se utilizarán inicialmente planes gratuitos y se priorizarán tecnologías con aplicaciones profesionales.

## 10. Cuestiones pendientes

El desarrollo ya está en marcha (contador, partida de grupo, historial local, estadísticas y publicación en Cloudflare). Siguen sin definirse:

- Sistema definitivo de registro, inicio de sesión y recuperación de cuentas.
- Gestión de invitaciones y enlaces para unirse a grupos.
- Administración de integrantes que abandonan un grupo.
- Puntaje de victoria por defecto de la partida rápida.
- Diseño visual definitivo de las pantallas.
- Reglas de sincronización y resolución de conflictos entre dispositivos.
- Aplicación del plazo de anulación de 15 minutos cuando la partida se finaliza sin conexión.
- Comportamiento ante pérdida de datos locales o cambio de dispositivo.
- Sistema de copias de seguridad y recuperación.

### Alcance de la primera versión (MVP)

Objetivo: que un grupo de amigos comparta partidas y estadísticas desde distintos celulares.

Entra:

- Contador offline con botones, partida rápida y partida de grupo (ya implementado).
- Historial y estadísticas de grupo, y perfil personal local (ya implementado).
- Publicación en Cloudflare (ya implementado).
- Backend mínimo (Cloudflare Workers + D1) para guardar y compartir grupos y partidas entre dispositivos.
- Sincronización de las partidas guardadas sin conexión al recuperar la conectividad.
- Cuentas con usuario y contraseña, y correo opcional (registro e inicio de sesión), y vínculo usuario ↔ integrante.
- Invitaciones: cada grupo tiene un código o enlace secreto, compartible por WhatsApp, para que otras personas entren.
- Mientras no existan las cuentas, cualquier persona puede crear un grupo.

Queda para después:

- Cancelación y restauración de partidas por el administrador (necesita cuentas).
- Perfil personal visible para otros integrantes.
- Copias de seguridad y recuperación de cuentas.

## 11. Consistencia visual

Todas las pantallas se diseñarán con el sistema de interfaz compartido, para que el espaciado y la composición sean idénticos en toda la app:

- Toda pantalla se construye con los componentes compartidos (`src/components/ui.tsx`): `Screen`, `PageHeader`, `ScreenContent`, `ScreenFooter`, `Section`, `Rows`, `Button`, `TextInput`, etc.
- El bloque `ScreenContent` define el ancho máximo, el espaciado lateral y la distancia entre la barra superior negra y el primer elemento del contenido. Ese espaciado es único para toda la app: no se repite ni se ajusta en cada pantalla.
- Los colores, radios, tamaños de toque y espaciados provienen de los tokens de `src/index.css`. No se definen valores locales que contradigan a los compartidos.
- Las particularidades de una pantalla (por ejemplo, la zona de dibujo del contador) no alteran el espaciado base de las demás.
- Si una pantalla necesita un elemento de interfaz nuevo, primero se agrega al sistema compartido y recién después se usa en esa pantalla.

---

## 12. Reglas de diseño

Reglas visuales transversales a toda la app. Se aplican siempre, incluso si una pantalla puntual "se vería bien" de otro modo. Ante conflicto, estas reglas tienen prioridad.

### 12.1. Jerarquía y coherencia de líneas

El grosor de toda línea divisoria proviene de los tokens de `src/index.css` y respeta **siempre** una escala de tres niveles ordenada por jerarquía. El grosor debe ordenarse igual que la jerarquía: una línea de menor jerarquía nunca puede ser más gruesa que una de mayor jerarquía, sin importar el color.

| Nivel | Jerarquía | Grosor | Token | Uso |
| --- | --- | --- | --- | --- |
| 1 | Máxima | 3px | `--rule-width` | Separación entre zonas mayores: barra superior negra ↔ contenido, eje de encabezados ↔ cuerpo de la grilla. Sobre negro se dibuja en crema (`--paper`); sobre crema, en tinta (`--ink`). |
| 2 | Media | 2px | `--border-width` | Separación entre secciones sobre crema, bordes de paneles, tarimas y campos. |
| 3 | Mínima | 1px | `--hairline-width` | Divisiones dentro de una misma sección: filas, subdivisores, celdas de la grilla. Sobre crema en tinta tenue (`--line-thin`), sobre negro en crema tenue (`--line-paper`). |

- Ninguna división de nivel 3 (filas, celdas) puede ser más gruesa que una de nivel 2, ni una de nivel 2 más gruesa que una de nivel 1.
- Los grosores no se escriben con valores literales en los `*.module.css`: se usan siempre los tokens.

### 12.2. Áreas negras contiguas

Dos elementos con fondo negro (botones, celdas, encabezados) nunca se muestran uno al lado del otro sin una línea crema de separación entre ellos. El borde negro seguido de negro se ve mal; siempre hay una división visible.

### 12.3. Uso de tarjetas

Las tarjetas con contorno se usan en la pantalla principal para presentar grupos (y el aviso de instalar) y en las partidas del historial. En el resto de la app el contenido se estructura como en una planilla: secciones con título, renglones separados por líneas finas y listas de borde a borde, no tarjetas flotantes.

### 12.4. Elementos flotantes

Los elementos no "flotan" con separaciones arbitrarias ni centrados sueltos. Las grillas ocupan el ancho de la pantalla y se anclan a los bordes de la sección.

### 12.5. Prioridad de correcciones

Estas reglas recogen correcciones ya hechas en el pasado. Una corrección visual indicada por el responsable del proyecto se aplica en toda la app (no solo en la pantalla señalada) y se documenta aquí para no repetir el error.

### 12.6. Escala de espaciado

Todos los `padding`, `gap` y `margin` de bloques provienen de una escala de múltiplos de 4px definida como tokens en `src/index.css`. No se escriben valores literales de espaciado en los `*.module.css`.

| Token | Valor |
| --- | --- |
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-8` | 32px |

- Se permite usar valores fuera de la escala únicamente para micro-ajustes tipográficos (por ejemplo, la separación de 2px entre un número y su etiqueta), nunca para el espaciado de layout.
- Los `margin: 0`, `padding: 0` y `gap: 0` (resets) no se tokenizan.

### 12.7. Tipografía

- Dos letras, ambas incluidas en la app (sin depender de Internet): **Barlow Condensed** (`--font-display`, pesos 500, 600 y 700) para títulos, versalitas, bandas y **todos los números** (puntajes, Pts, porcentajes, cifras, cronómetro), con cifras tabulares para que las columnas queden alineadas; y **Barlow** (`--font-text`, pesos 400 a 700) para el texto corrido, nombres y formularios. Son de la misma familia, así el texto y los números conversan.
- Los rótulos (títulos de sección, etiquetas de cifras, días) van en versalitas: mayúsculas chicas con espaciado amplio (`--tracking-caps`).
- Todo `font-size` proviene de la escala de tokens `--text-xs` (12) a `--text-5xl` (88) de `src/index.css`, y todo `letter-spacing` de `--tracking-tight`, `--tracking-wide` o `--tracking-caps`.

### 12.8. Zonas táctiles

Todo elemento que se toca mide al menos 44px de alto y de ancho (`--tap-min`).

### 12.9. Contraste y estados

- La base es papel (`--paper`, #F7F4EA) y tinta (`--ink`, #1C1C1C), con sus mezclas intermedias. El color queda para los datos: los avatares sin foto, los porcentajes (anillos y barras, de rojo a verde) y los trofeos (oro, plata y bronce). El papel no lleva tonos más oscuros de fondo.
- El texto secundario usa `--ink-muted` (o `--paper-muted` sobre negro); no se logra con `opacity`.
- Los elementos deshabilitados usan un único valor (`--disabled-opacity`).
- Al tocar algo se nota: los botones se hunden apenas y las filas se oscurecen un poco mientras se tocan. El foco del teclado se ve con un contorno de tinta.
- Las animaciones son cortas (110–180 ms) y solo acompañan un cambio (abrir un menú o un diálogo, anotar un punto). Con "reducir movimiento" activado se desactivan.

### 12.10. Componentes compartidos de estado

- Una lista sin datos usa `EmptyNote`; un aviso dentro de la pantalla usa `Notice` (una nota al margen, con una raya de tinta a la izquierda).
- Varias fotos de integrantes juntas usan `AvatarStack`.
- Sin foto, el avatar es una silueta crema sobre un círculo de color (16 tonos repartidos por el círculo cromático). Dentro de un grupo no se repite el color.
- Los iconos son de trazo (1,75 px sobre una grilla de 24, extremos redondeados) y salen todos de un mismo componente base, para que tengan el mismo grosor y proporción.

### 12.11. Bandas, bloques y tarjetas

- Ninguna línea termina en el aire: cada línea llega a otra línea, a un borde o a otra zona.
- La barra superior lleva una línea crema debajo que la separa de las bandas negras que tenga abajo (por ejemplo, el primer día del historial).
- No se hacen pantallas casi todas blancas: los acentos negros (bandas, bloques, celdas) le dan peso y orden.
- El contraste entre zonas oscuras (negro con letra crema) y claras es parte de la identidad: el negro se reserva para lo estructural y lo que manda (barra superior, barra inferior, bandas de los días, marcador del contador, bandas de las secciones de estadísticas, títulos de los diálogos, el puntaje ganador y la acción principal); el resto es papel con trazos de tinta.
- En los formularios cada sección es un apartado de planilla: el título en versalitas con una línea fina de tinta debajo, de borde a borde, y el contenido sobre el papel, sin recuadro. Las listas dentro de una sección (jugadores, integrantes) llegan hasta los bordes de la pantalla.
- Las pantallas de estadísticas (estadísticas del grupo y perfil) van de borde a borde: las pestañas y las secciones ocupan todo el ancho, y cada sección se titula con una banda negra.
- Las cifras principales (victorias, jugadas, partidas, promedio) van en columnas sobre el papel, con el número grande en tinta y la etiqueta en versalitas debajo, separadas por líneas finas.
- El perfil se arma así: arriba, la foto y el anillo del porcentaje de victorias lado a lado; debajo, las cifras de victorias y jugadas entre una línea fina y la primera banda negra; las derrotas van en la lista de abajo.
- Los participantes son renglones de borde a borde separados por líneas de tinta marcadas (2 px): avatar, nombre (en la letra de los títulos) y opciones sobre el papel, y a la derecha la flecha ">" en un bloque negro propio, con margen, para que se vea claro a quién se entra.
- Las pestañas ocupan todo el ancho sobre la banda negra: la activa es una lengüeta de papel unida al contenido; las demás, texto gris sobre negro.
- En el podio los escalones son bloques de tinta con el puesto en números grandes, apoyados sobre una línea de tinta.
- En el ranking el puesto va en números grandes (sin recuadro); los puntos, en números grandes a la derecha.
- Los botones son rectángulos con esquinas apenas redondeadas (8 px), no píldoras: el principal en tinta maciza (o papel sobre la barra negra) y el secundario con contorno. Los selectores de dos opciones ("Nos" / "Ellos") son un control segmentado: dos mitades unidas, la elegida en tinta maciza.
- El control de cantidad (− y +) es un recuadro con los dos botones y el número grande en el medio, centrado en su sección.
- En los récords de partidas (estadísticas) cada récord muestra su título y su dato (duración o diferencia) en la misma línea; debajo va el mismo renglón de partida del historial y, debajo de él, solo la fecha.
- Todos los títulos de récords (partidas, integrantes y equipos) usan la misma letra en versalitas grises.

---

**Estado:** Requisitos funcionales en elaboración.

**Objetivo de desarrollo:** construir una aplicación funcional mientras se adquiere experiencia con TypeScript, React, SQL, Git y desarrollo web.
