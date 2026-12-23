# Decisiones de arquitectura (ADR)

Una entrada por decisión importante: qué se decidió, por qué y qué se descartó.
Cuando una decisión cambie, no se borra: se marca como **Sustituida** y se añade otra nueva.

---

## 1. Supabase como backend
**Estado:** Aceptada

- **Contexto:** app personal, una sola persona la mantiene, sin presupuesto para servidores.
- **Decisión:** usar Supabase (Postgres + API REST automática + login + almacenamiento) en vez de programar un backend propio.
- **Alternativas:** backend propio (Rust, Node…) en un servidor; Firebase.
- **Consecuencias:** casi nada que mantener y plan gratuito. A cambio dependemos de Supabase, y la lógica que necesita una clave secreta va en funciones de Vercel (`api/`).

## 2. Seguridad en la base de datos (RLS)
**Estado:** Aceptada

- **Contexto:** el navegador habla directamente con la base de datos, así que no se puede confiar en el JavaScript.
- **Decisión:** cada regla de acceso es una política RLS en Postgres (`sql/`): quién ve un grupo, quién puede poner una nota, etc.
- **Alternativas:** comprobar los permisos en un backend propio.
- **Consecuencias:** las reglas se aplican siempre, venga la petición de la web, de la APK o de un futuro servidor MCP. Hay que probarlas con varios usuarios (tests de integración).

## 3. App móvil con Capacitor
**Estado:** Sustituida por la 9

- **Contexto:** se quería una APK sin mantener una segunda app.
- **Decisión:** Capacitor envuelve la web en una app Android que carga la URL publicada en Vercel.
- **Alternativas:** React Native o Flutter (app nativa aparte), PWA instalable.
- **Consecuencias:** un solo código para web y móvil, y cada cambio en la web llega al móvil sin reinstalar. Necesita Internet y no aprovecha funciones nativas avanzadas.

## 4. Frontend con Vite + TypeScript + Svelte
**Estado:** Aceptada, en `dev` y pendiente de pasar a `main`

- **Contexto:** todo el frontend estaba en un único `index.html` difícil de mantener. Una sola persona, app dentro de una APK, objetivo de aprender arquitectura.
- **Decisión:** Svelte con TypeScript, compilado con Vite, separado en capas (`domain/`, `data/`, `stores/`, `components/`, `sections/`).
- **Alternativas:** Angular (+ Spartan), React, Vue, Astro.
- **Consecuencias:** poco código y una app ligera; la estructura la definimos nosotros. Angular daría más estructura hecha y más salida laboral, a cambio de más código.

## 5. Guardado incremental
**Estado:** Aceptada

- **Contexto:** cada guardado borraba todos los datos en la nube y los volvía a subir. Un fallo a mitad o dos dispositivos a la vez podían perder datos.
- **Decisión:** cada fila guarda el id del elemento (`app_id`) y solo se envía lo que cambió desde la última carga.
- **Alternativas:** seguir reemplazando todo; sincronización en tiempo real.
- **Consecuencias:** sin pérdidas y menos tráfico. Si dos dispositivos editan el mismo juego, gana el último en guardar.

## 6. Dos ramas: `dev` y `main`
**Estado:** Aceptada. Sustituye a la propuesta inicial `dev` → `staging` → `main`.

- **Contexto:** cada push a `main` publica la web y genera la APK.
- **Decisión:** se trabaja en `dev` (con URL de prueba de Vercel) y se pasa a `main` cuando está listo.
- **Alternativas:** una sola rama; añadir `staging`.
- **Consecuencias:** producción protegida con el mínimo de pasos. `staging` no aportaba nada en una app pequeña.

## 7. Tests en tres niveles
**Estado:** Aceptada

- **Contexto:** hay lógica (estadísticas, recomendaciones), pantallas y reglas de seguridad que pueden romperse por separado.
- **Decisión:** tests unitarios de `domain/` (Vitest), tests de navegador sin backend (Playwright) y tests de integración contra Postgres en Docker con todas las migraciones. Se ejecutan en GitHub en cada push.
- **Alternativas:** probar a mano; solo tests unitarios.
- **Consecuencias:** los cambios se publican con confianza. Los de integración necesitan Docker y tardan más.

## 8. Asistente de IA mediante MCP (en TypeScript)
**Estado:** Aceptada. Fase 1 hecha en `dev` (herramientas de solo lectura); falta el login OAuth (fase 2)

- **Contexto:** se quiere hablar con la app desde Claude o ChatGPT sin pagar el uso de los modelos.
- **Decisión:** un servidor MCP que cada usuario conecta en su propio Claude o ChatGPT. Pregunta a Supabase con el token de esa persona, así que RLS sigue protegiendo los datos. Se escribe en **TypeScript** (`mcp/`, SDK oficial v2) para **reutilizar `src/domain/`**: el recomendador, el catálogo y las estadísticas son los mismos que usa la app.
- **Alternativas:** chat dentro de la app pagado por el dueño; servidor en Rust con rmcp (se hizo un prototipo y funcionaba en Vercel, pero obligaba a copiar la lógica de `src/domain/` a Rust y mantener dos versiones); llevar esa lógica a funciones SQL.
- **Consecuencias:** coste de modelos cero para el dueño y respuestas coherentes con la app. Se pierde la práctica de Rust en esta pieza. Depende de que los planes de Claude y ChatGPT permitan conectores.

## 9. Capacitor con la app empaquetada
**Estado:** Aceptada, en `dev`. Sustituye a la 3.

- **Contexto:** la APK solo abría la web publicada: sin Internet no funcionaba y se sentía como un acceso directo.
- **Decisión:** la app compilada (`dist/`) va dentro de la APK, con funciones nativas de Capacitor (pantalla de inicio, barra de estado, botón atrás, vibración, menú de compartir) y diseño bajo la barra de estado (edge-to-edge). El código del móvil vive en una sola capa: `src/platform/`.
- **Alternativas:** Tauri 2 (núcleo en Rust, menos rodado en móvil), Svelte Native (pantallas nativas, poco mantenido), PWA, React Native o una app nativa aparte (otro código distinto).
- **Consecuencias:** arranca rápido y sin conexión muestra la última copia. Cada cambio necesita una APK nueva, que GitHub genera y prueba en un emulador. Las funciones de `api/` aceptan peticiones de la app (CORS). Lo que se edita sin conexión no se sube después.

## 10. Firma fija de la APK
**Estado:** Aceptada

- **Contexto:** cada compilación firmaba la APK con una clave de depuración distinta, y Android obligaba a desinstalar la app para actualizarla.
- **Decisión:** APK de *release* firmada siempre con la misma clave. La clave está guardada como secreto cifrado en GitHub y con copia del dueño fuera del repositorio. El número de versión es el número de ejecución de GitHub.
- **Alternativas:** seguir con APK de depuración; dejar que Google Play firme la app (Play App Signing).
- **Consecuencias:** las actualizaciones se instalan encima y la app queda lista para publicarse en Google Play. **Si la clave se pierde, la app ya no se puede actualizar**: la copia de seguridad es obligatoria.

## 11. Estadísticas de visitas con Vercel Web Analytics
**Estado:** Aceptada, en `dev`

- **Contexto:** se quería saber si la app se usa, y verlo dentro de la página de administración.
- **Decisión:** Vercel Web Analytics cuenta las visitas de la web (sin cookies ni datos personales). La función `api/analytics.js` las lee con un token de Vercel que solo vive en el servidor, comprueba que quien pregunta es el administrador (`api/_admin.js`, compartido con `api/admin-users.js`) y la página de admin las dibuja.
- **Alternativas:** mirarlas solo en el panel de Vercel; contar visitas en una tabla propia de Supabase (contaría también la APK, pero es más código y datos que guardar).
- **Consecuencias:** gratis hasta 50.000 visitas al mes y con 1 mes de historial (plan Hobby). La APK no se cuenta. Sin eventos personalizados en este plan, no se sabe qué sección se usa más. El token de Vercel da acceso a la cuenta, así que debe caducar y guardarse como variable sensible.


## 12. Portadas y reglas como contenido del repositorio
**Estado:** Aceptada, en `dev`

- **Contexto:** las tarjetas solo tenían un emoji y un degradado, y no había forma de saber cómo se juega a cada juego.
- **Decisión:** una biblioteca común (`src/content/library.ts`, con los juegos repartidos en tres archivos por dureza) guarda, para cada juego, su portada y un resumen de cómo se juega. Se busca por nombre (sin tildes, mayúsculas ni lo que va entre paréntesis), así que sirve para cualquier colección. Las portadas son ilustraciones vectoriales propias (`public/covers/`, generadas con `scripts/covers.mjs` y `scripts/covers/`), sin texto, porque la app pone el título encima. Si no hay reglas fiables de un juego, no se inventan: se avisa de que hay que mirar la caja.
- **Alternativas:** guardar portada y reglas en Supabase (cada uno con las suyas: más tablas y nadie las rellenaría); usar fotos de las cajas o de BoardGameGeek (derechos de autor y tamaños desiguales); que cada usuario suba su foto (Supabase Storage y moderación).
- **Consecuencias:** van con la app, así que funcionan sin conexión y en la APK, y no ocupan base de datos. Añadir un juego o corregir unas reglas requiere un cambio de código y publicar. Un juego con un nombre que la biblioteca no conoce se queda con el emoji.

## 13. Un juego puede estar en varios lugares
**Estado:** Aceptada, en `dev`

- **Contexto:** hay juegos repetidos en varias casas (por ejemplo, Virus en Casa Enzo y en Casa Lu), y cada juego solo tenía un lugar.
- **Decisión:** el juego guarda una lista de lugares (`locations`) en vez de uno (`location`). Como cada juego se guarda como JSON en Supabase, no hace falta SQL: al cargar, `normalizeGamePlace` convierte el formato antiguo y la app vuelve a guardar la colección. El MCP usa la misma función.
- **Alternativas:** un juego repetido por cada casa (dos fichas, con notas y estadísticas duplicadas); una tabla aparte de «copias» con su lugar (más correcta si algún día cada copia tiene su estado o su edición, pero mucho más trabajo ahora).
- **Consecuencias:** filtros, recomendaciones y el recuento de lugares miran si el lugar está en la lista. Una versión antigua de la app (la de producción hasta publicar) no entiende la lista y mostraría esos juegos como «Lugar por asignar».

## 14. Perfiles con privacidad, aplicada por la base de datos
**Estado:** Aceptada, en `dev`

- **Contexto:** se quería ver la colección y las estadísticas de los amigos, buscar a otras personas y que cada uno decida qué enseña.
- **Decisión:** cada perfil tiene dos ajustes, uno para la colección y otro para las estadísticas, con tres valores: pública, solo amigos o privada. «Amigo» es alguien que **tú** has añadido con su cuenta (tabla `friend_links`): si yo te añado, tú ves lo que tengo en «Solo amigos». Por defecto todo es «Solo amigos». Las reglas están en Supabase (`sql/profiles-privacy.sql`): una política RLS de solo lectura sobre `games` y una función, `profile_game_stats`, que devuelve el resumen por juego de tus partidas, nunca las partidas en sí. La app solo explica por qué algo está oculto (`src/domain/profiles.ts` repite la regla). El buscador encuentra a todos por apodo; los apodos y las fotos ya los veía cualquiera con sesión.
- **Alternativas:** filtrar en la app (cualquiera podría saltárselo llamando a la API); solicitudes de amistad con aceptar o rechazar (más pantallas, para más adelante); ocultar del buscador a los privados.
- **Consecuencias:** quien vea tu colección ve también las notas de tus juegos. Como RLS ahora devuelve también juegos de otros, toda consulta a «mis juegos» debe filtrar por `user_id`: la app ya lo hacía y el MCP se ha corregido. Hasta ejecutar el SQL, los perfiles de otros se ven vacíos con un aviso.

## 15. Borrar la cuenta desde la app y desde la web
**Estado:** Aceptada, en `dev`

- **Contexto:** Google Play exige que una app que crea cuentas deje borrarlas, con sus datos, desde la app y desde una página web.
- **Decisión:** en «Mi perfil» hay un botón «Borrar mi cuenta» que pide escribir tu apodo para confirmar. Llama a `api/delete-account.js`, que usa la clave secreta de Supabase y siempre borra la cuenta de quien llama (la saca de su sesión, nunca de la petición). La lógica está en `api/_account.js`: casi todo se borra en cascada al borrar el usuario; antes, las partidas que registraste en grupos de otros pasan al dueño del grupo, tu nombre en las partidas que quedan pasa a «Cuenta borrada», se quitan los grupos compartidos con tu correo y tu foto. La cuenta de administración no se puede borrar desde la app. `borrar-cuenta.html` es la página pública que pide Google.
- **Alternativas:** una función SQL que borre de `auth.users` (sin servidor, pero Supabase recomienda su API de administración y la foto no se puede borrar desde SQL); borrar también las partidas registradas en grupos de otros (los amigos perderían su historial); pedir la contraseña en vez del apodo (más seguro, pero las cuentas sin contraseña, como las futuras de Google, no podrían).
- **Consecuencias:** se borra al momento y no se puede deshacer. Los tests de integración ejecutan la lógica real contra la base de datos del entorno de pruebas.

## 16. Landing en `/inicio` y un solo sistema de diseño y movimiento
**Estado:** Aceptada, en `dev`

- **Contexto:** hacía falta una página que explique la app a quien llega de fuera (amigos, Google, Google Play), con la misma estética que la app y el login.
- **Decisión:** la landing es una página más del proyecto (`inicio.html` + `src/landing/`), servida en `/inicio` con una reescritura de `vercel.json` que Vite y el entorno de tests también aplican. En la web, quien abre `/` sin sesión va a `/inicio` (`signedOutPage` en `src/domain/routes.ts`); la APK y los enlaces de correo siguen yendo al login. Colores, sombras y fuentes viven en un solo archivo, `public/tokens.css`, enlazado por todas las páginas. El movimiento usa GSAP a través de `src/motion/` (acciones `reveal`, `deal`, `countUp`, `flipList`, `cardEnter`) y respeta siempre «reducir movimiento»; lo ligado al scroll (ScrollTrigger, SplitText, Lenis) está en `src/motion/scroll.ts` y solo lo carga la landing. Las capturas de la landing son reales: las genera `scripts/landing-shots.mjs` desde el modo local.
- **Alternativas:** poner la landing en `/` y mover la app (la APK abriría la landing; Capacitor no deja elegir otra página de inicio de forma fiable); librerías de componentes de React (Motion, Aceternity, Magic UI), descartadas porque la app es Svelte; Anime.js, que se solapa con GSAP.
- **Consecuencias:** la landing pesa unos 67 KB de JavaScript comprimido y la app no carga lo del scroll. Sin sección de frases de amigos: no se inventan opiniones, y se decidió quitarla en vez de esperar a tener frases reales. La política de privacidad se enlaza desde que hay correo de contacto (elbauldelosjogos@gmail.com).

## 17. Meeples para votar compras y duración real de las partidas
**Estado:** Aceptada, en `dev`

- **Contexto:** los «catanes» con estrella para votar qué comprar no convencían, y se quería comparar lo que dura de verdad un juego con lo que dice su caja.
- **Decisión:** en «Por comprar» cada persona tiene 3 meeples (su foto dentro de la silueta) para poner en las propuestas que más le apetecen; la tabla de votos es la misma y el límite lo pone la base de datos con un trigger (`sql/wishlist-meeples.sql`), además de la app. Las partidas guardan cuántos minutos duraron (`sql/plays-duration.sql`), obligatorio en las nuevas; la ficha del juego muestra la mediana de las partidas que ves, desde 3 partidas con tiempo. En «Qué jugamos» hay un «Juego al azar» por lugar, jugadores y tiempo, que no repite hasta agotar los que encajan.
- **Alternativas:** fichas repartibles (5 por persona, varias en el mismo juego: más estrategia, pero cambia la tabla); meeples sin límite (solo cambia el aspecto); media en vez de mediana (una partida eterna o un error al escribir la deforma).
- **Consecuencias:** quien ya tuviera más de 3 votos los conserva, pero no puede poner más hasta bajar de 3. Mientras no se ejecuten los SQL, la app funciona igual: guarda sin duración y no limita los meeples.

## 18. Recomendaciones que aprenden y pestaña Ranking
**Estado:** Aceptada, en `dev`

- **Contexto:** «Qué jugamos» solo miraba jugadores, duración y la nota media del grupo; y no había forma de ver qué juegos gustan más.
- **Decisión:** recomendación basada en contenido, calculada en el navegador (`src/domain/taste.ts`): con las notas tuyas o de los miembros del grupo se aprende la afinidad por estilo (nota − 5,5) y la dureza de los juegos que puntuáis con 7 o más; los juegos parecidos suben, el que alguien puntuó con 3 o menos baja, y los no estrenados o sin jugar hace meses reciben un empujón. Cada propuesta lleva hasta dos motivos. El Ranking ordena por media bayesiana (`src/domain/ranking.ts`, 3 notas «medias» imaginarias por juego) en tres vistas: tus notas, las de un grupo y la global. La global sale de `game_ranking()` (`sql/ranking.sql`): totales anónimos de todas las cuentas y solo de juegos valorados por 3 personas o más.
- **Alternativas:** filtrado colaborativo («gente como tú…»), que necesita los datos de todos en el servidor, para más adelante; ordenar por media simple (un 10 suelto ganaría); un ranking global con el detalle de cada nota (rompería la privacidad).
- **Consecuencias:** sin servidor nuevo ni coste; las recomendaciones mejoran cuantas más notas se ponen. El ranking global incluye, de forma anónima, notas de cuentas con estadísticas privadas.

## 19. Conector de IA con OAuth y APK que habla con el servidor de su rama
**Estado:** Aceptada, en `dev`. Completa la 8.

- **Contexto:** el MCP funcionaba, pero conectarlo pedía un token a mano; y la APK de `dev` llamaba al servidor de producción, que podía ser más antiguo (el «Failed to fetch» al entrar con apodo).
- **Decisión:** Supabase Auth hace de servidor OAuth 2.1. El MCP responde 401 con `WWW-Authenticate` apuntando a `/.well-known/oauth-protected-resource/api/mcp` (RFC 9728), que nombra a Supabase como emisor; la página `/oauth/consent` muestra a quién das permiso y llama a `approveAuthorization` o `denyAuthorization`. En producción cada token se comprueba con Supabase (con caché de 5 minutos) y uno caducado recibe 401 para que el cliente lo renueve. El login acepta `?next=` (solo rutas de esta web) para volver al permiso. La dirección del servidor de la APK sale de `VITE_WEB_ORIGIN`, que el workflow de Android fija según la rama.
- **Alternativas:** emitir tokens propios (más código delicado de seguridad); tokens de API copiados a mano (incómodo y fácil de filtrar); APK siempre contra producción (se rompe cuando la APK es más nueva).
- **Consecuencias:** la conexión real solo se puede probar en producción, porque la página de permiso vive en la Site URL de Supabase. Guía para usuarios en `docs/CONECTAR-IA.md`.

## 20. Preparar Google Play: AAB y «Entrar con Google»
**Estado:** Aceptada, en `dev`

- **Contexto:** Google Play pide un Android App Bundle (AAB) y entrar con Google ahorra contraseñas.
- **Decisión:** el workflow de Android genera además un AAB firmado con la misma clave (jarsigner); de momento no bloquea la APK si falla. El login muestra «Entrar con Google» solo si Supabase tiene Google activado (lo consulta en `/auth/v1/settings`) y nunca dentro de la APK. `sql/google-login.sql` da un apodo automático a las cuentas que llegan sin él. Pasos para activarlo en `docs/GOOGLE-LOGIN.md`.
- **Alternativas:** plugin nativo de Google para la APK (más trabajo y otra configuración en Google Cloud); pedir el apodo en una pantalla aparte tras el primer acceso con Google (más fricción).
- **Consecuencias:** en la APK se sigue entrando con correo o apodo. Cuando el AAB salga bien en GitHub, se quita el `continue-on-error`.

## 21. Recomendación colaborativa en el servidor, anónima
**Estado:** Aceptada, en `dev`. Amplía la 18.

- **Contexto:** la recomendación basada en contenido solo mira estilos y dureza; no sabe que «a gente como tú le encantó Spirit Island».
- **Decisión:** filtrado colaborativo por vecinos en una función SQL, `similar_taste_games()` (`sql/similar-taste.sql`): busca personas que hayan puntuado al menos 2 juegos como tú (cercanía = 1 − diferencia media / 9, mínimo 0,6) y estima tu nota de los juegos que no has puntuado como tu media más cuánto por encima de su propia media los ponen ellos. Solo devuelve juegos respaldados por 3 personas parecidas o más, sin decir quiénes. «Qué jugamos» lo usa para subir los juegos de tu baúl con estimación de 7 o más (con el motivo «A gente con tus gustos le encanta») y bajar los de 4 o menos, y enseña «Fuera de tu baúl» con los que no tienes.
- **Alternativas:** factorización de matrices o modelos entrenados (más precisos con muchos datos, desproporcionados para un grupo de amigos); hacerlo en el navegador (habría que mandar las notas de todos: rompería la privacidad).
- **Consecuencias:** funciona en cuanto haya varias personas con notas; con pocos usuarios casi no devolverá nada. Usa, de forma anónima, notas de cuentas con estadísticas privadas, como el ranking global.

## 22. Catálogo de juegos con BoardGameGeek y caché propia
**Estado:** Aceptada, en `dev`. Falta el token de BGG.

- **Contexto:** al añadir un juego había que escribir a mano jugadores, duración, dureza y estilos.
- **Decisión:** la función `api/catalog.ts` consulta la XML API v2 de BGG con un token que solo vive en el servidor (`BGG_TOKEN`) y guarda cada juego consultado en `catalog_games` (`sql/catalog.sql`), así BGG se consulta una vez por juego y el catálogo crece con el uso. La lógica está en `catalog/bgg.ts` (lectura del XML con fast-xml-parser, paso a nuestro formato y estilos, caché), probada con respuestas de ejemplo de BGG. Solo la usan personas con sesión. Las sugerencias salen en «Añadir juego» y en «Por comprar», con el crédito a BGG.
- **Alternativas:** Wikidata (libre, pero pocos juegos y casi sin nombres en español ni dureza); llamar a BGG desde el navegador (expondría el token y no habría caché); descargar todo BGG de golpe (sus condiciones piden pocas peticiones).
- **Consecuencias:** sin token solo hay lo ya guardado. Uso no comercial: si algún día se monetiza, hace falta la licencia comercial de BGG. Pasos en `docs/BGG.md`.

## 23. Jogiño, la mascota: un meeple de madera que se puede lanzar
**Estado:** Aceptada, en `dev`.

- **Contexto:** el conector con Claude y ChatGPT no tiene chat propio (cada persona usa su asistente, el Baúl no paga IA) y hacía falta algo que lo explicara y diera personalidad a la app.
- **Decisión:** Jogiño, un meeple de madera con ojos saltones (`src/mascot/`). Vive en una balda en la esquina, en la landing y en la app: al tocarlo abre un bocadillo que lleva a conectar Claude o ChatGPT; se puede coger y lanzar (física propia en `physics.ts`: gravedad, rebotes en los bordes y rozamiento, con pruebas), y al caer se levanta, vuelve andando y sube a su balda con una escalera. Las pupilas tienen su propio muelle, así que bailan con cada golpe y siguen al ratón. Sale también en las pantallas vacías, en la página de permiso («¿Le dejo pasar?»), en la nueva sección «Conectar con Claude o ChatGPT» de «Mi perfil» y como icono del conector (`icons` del servidor MCP). Color madera por defecto, o rojo, azul, verde, negro o blanco; el color y si se esconde se guardan en el navegador.
- **Alternativas:** un chat propio dentro de la app (cada mensaje costaría dinero); un baúl o un dado como mascota (el meeple es lo más reconocible de los juegos de mesa); GSAP Draggable con Inertia para lanzarlo (no rebota en los bordes ni camina: la física propia son 60 líneas).
- **Consecuencias:** con «reducir movimiento» se queda quieto en su balda y solo abre el bocadillo. En el móvil tapa un poco la esquina de abajo: por eso se puede esconder desde su bocadillo o desde «Mi perfil». El color se guarda en cada dispositivo, no en la cuenta.

## 24. Iconos propios en vez de emojis
**Estado:** Aceptada, en `dev`.

- **Contexto:** los emojis de color (⚡, 🎉, 📍, 🥇…) salían distintos en cada sistema y no casaban con el tema.
- **Decisión:** un juego pequeño de iconos de línea en SVG (`src/components/icons.ts` y `Icon.svelte`) que toman el color del texto, como los de la barra de pestañas. Los signos tipográficos que ya siguen el tema (✦, ★, ✓, ☀) se quedan.
- **Consecuencias:** los iconos se ven igual en todas partes y en modo oscuro. Un icono nuevo es una línea más en `icons.ts`.

## 25. Las expansiones van dentro de su juego
**Estado:** Aceptada, en `dev`. Falta ejecutar `sql/play-expansions.sql`.

- **Contexto:** las expansiones se guardaban como juegos aparte («Scythe: El auge de Fenris»), duplicando portadas y estadísticas.
- **Decisión:** cada juego guarda los nombres de las expansiones que tienes (`expansions` dentro de sus datos, sin SQL). La lista de expansiones conocidas está en `src/content/expansions.ts`, con portada dibujada para cada una (`scripts/covers/expansions.mjs`); se pueden añadir otras a mano (usan la portada del juego base con una cinta). En la ficha salen en color las que tienes y en blanco y negro las que no; se marcan con un toque y las que faltan se pueden proponer en «Por comprar». Las que ya estaban como juego aparte se detectan (`mergeCandidates`) y se ofrecen mover dentro, con confirmación; tus partidas de ellas pasan al juego base con la expansión apuntada. Las partidas guardan con qué expansiones se jugaron (`plays.expansions`, `sql/play-expansions.sql`); sin ese SQL se guardan sin ese dato. El conector de Claude y ChatGPT también las ve.
- **Alternativas:** una tabla de expansiones en la base de datos (más SQL y más sincronización para algo que vive bien en los datos del juego); sacar la lista de BGG (llegará cuando haya token: BGG enlaza cada juego con sus expansiones).
- **Consecuencias:** las partidas de otras personas con el nombre antiguo de la expansión no se tocan. Los nombres en español de algunas expansiones (p. ej. The Wind Gambit) están en inglés hasta confirmar la edición española.

## 26. Jogiño se disfraza según la época del año
**Estado:** Aceptada, en `dev`.

- **Contexto:** Jogiño siempre iba igual; se quería que celebrara las fiestas y las estaciones.
- **Decisión:** diez disfraces dibujados encima del meeple en tres capas, detrás, en la cara y delante (`src/mascot/JoginoCostume.svelte`), así valen con todos los colores y posturas. El calendario está en `src/mascot/seasons.ts`, con pruebas, y usa las fechas de España: Halloween del 20 de octubre al 2 de noviembre, Navidad del 1 de diciembre al 4 de enero, Fin de año del 31 de diciembre al 1 de enero, Reyes el 5 y el 6 de enero, San Valentín del 10 al 14 de febrero, Carnaval del jueves lardero al entierro de la sardina (se calcula con la Pascua, 47 días antes), primavera del 21 de marzo al 20 de junio, su cumpleaños el 31 de mayo (gorro de fiesta y tarta con vela), verano del 21 de junio al 15 de septiembre y otoño del 16 de septiembre al 30 de noviembre. Las fechas especiales tienen prioridad sobre las estaciones, y el día 14 de febrero gana a Carnaval. Por defecto se pone el disfraz que toca, pero en «Mi perfil» se puede elegir cualquiera o ninguno, y la elección se guarda en el navegador. Al lanzarlo va soltando cosas de la época, como nieve, murciélagos, confeti, pétalos, hojas o gotas (`sparks.ts`). Su bocadillo saluda según la fecha.
- **Consecuencias:** del 7 de enero al 20 de marzo, salvo San Valentín y Carnaval, va sin disfraz. Con «reducir movimiento» no se puede lanzar, así que tampoco suelta nada.

## 27. Listas personales: «en casa de X» sale de la lista de X
**Estado:** Aceptada, en `dev`.

- **Contexto:** una sola cuenta guardaba los juegos de todo el grupo, repartidos por casas escritas a mano. Cada persona nueva empezaba con esos mismos 42 juegos.
- **Decisión:** cada cuenta tiene su lista y empieza vacía (los juegos de ejemplo quedan solo para la demo sin cuenta). Dos personas **comparten listas** cuando se han añadido la una a la otra y ninguna tiene la colección en privado; entonces los juegos de la otra aparecen como «Casa de Nombre» en el filtro de lugar, en «Qué jugamos», en el dado, al apuntar partidas y en el conector de Claude/ChatGPT. Los juegos ajenos se abren solo para leer. No hace falta SQL: la base de datos ya decide quién ve qué colección, y la app solo junta lo que puede leer (`src/domain/lists.ts`).
- **Alternativas:** un paso aparte de «aceptar compartir» (más control, un paso más por cada amistad); que baste con poder ver la lista del otro (mezclaría listas de gente que no te ha añadido).
- **Consecuencias:** en «Lugares» hay una opción para quedarse solo con las casas propias, que descarga antes una copia. Las cuentas que ya existían conservan los juegos de ejemplo hasta que cada una los quite. Los lugares a mano siguen existiendo para las casas de uno mismo.

## 28. Mi baúl: estanterías, baúles y fotos de cada caja
**Estado:** Aceptada, en `dev`. La subida de fotos no se ha probado contra Supabase (el entorno de tests no tiene almacén de archivos).

- **Contexto:** se quería ver la colección como está guardada de verdad, con foto de la portada y del reverso.
- **Decisión:** cada juego guarda en sus propios datos dónde está (`shelf`: nombre y tipo, estantería o baúl) y las rutas de sus fotos (`photos`), así no hay tabla nueva ni cambia la sincronización. Una estantería existe mientras tenga algún juego. Las fotos se reducen en el dispositivo (1.000 px, unos 100 KB) y van a un almacén privado cuyo permiso de lectura es el mismo que el de la colección.
- **Alternativas:** una tabla de estanterías (permitiría estanterías vacías, a cambio de más SQL y más sincronización); guardar las fotos solo en el dispositivo (nadie más las vería).
- **Consecuencias:** las direcciones de las fotos caducan a la hora y se piden de nuevo solas. Borrar un juego o la cuenta borra sus fotos. La cámara dentro de la APK está sin probar.

## 29. Catálogo propio con datos abiertos, sin esperar a BGG
**Estado:** Aceptada, en `dev`.

- **Contexto:** el catálogo de BoardGameGeek necesita un token que aún no tenemos, y sin él no hay sugerencias al añadir un juego.
- **Decisión:** unos 1.000 juegos conocidos sacados de Wikidata (licencia CC0) con `scripts/catalog-wikidata.py`, guardados en `src/content/catalog.json` y cargados solo al escribir un nombre. «Conocido» significa cuántas Wikipedias tienen artículo del juego: no existe un ranking de popularidad en datos abiertos. Lo que Wikidata no sabe se deja vacío (567 tienen jugadores, 214 duración; la dureza y los estilos son datos de BGG).
- **Alternativas:** escribir la lista de memoria (datos inventados); esperar al token (bloquea la función).
- **Consecuencias:** cuando haya token, BGG completa la ficha del juego elegido. Las carátulas dibujadas van por tandas: la primera son 50 (`scripts/covers/catalog.mjs`); el resto usa la ilustración automática.

## 30. Mi baúl como pestaña principal, y una interfaz más corta
**Estado:** Aceptada, en `dev`.

- **Contexto:** la pestaña «Catálogo» y la pantalla «Mi baúl» enseñaban los mismos juegos de dos maneras; en el móvil la barra de abajo tenía 6 pestañas con nombres en dos líneas y las estanterías quedaban a dos pantallas de distancia.
- **Decisión:** la primera pestaña es «Mi baúl»: abre las estanterías y tiene un cambio a «Portadas» (la vista con filtros), que el dispositivo recuerda. El Ranking pasa dentro de Partidas (sale de las notas de las partidas), y quedan 5 pestañas. «Qué jugamos» es un solo formulario con dos respuestas: «Encontrar juegos» y «Tirar el dado». El formulario de juego pliega estilos, dureza, duración y notas en «Más detalles». En la ficha, quitar un juego es un enlace al final y no un botón junto a «Editar». Las pantallas que necesitan cuenta tienen el botón para entrar ahí mismo. Jogiño se aparta al hacer scroll y cuando hay una ficha abierta. El lema pasa a ser «¿A qué jugamos hoy?».
- **Alternativas:** dejar las dos pestañas (más pestañas en el móvil); quitar la vista de portadas (se perdían los filtros).
- **Consecuencias:** las búsquedas y filtros siempre muestran portadas, también desde las estanterías.
