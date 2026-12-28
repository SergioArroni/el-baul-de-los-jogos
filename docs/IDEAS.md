# Ideas pendientes

Lista de cosas por hacer, en el orden en que se apuntaron. Cuando una se empieza,
se decide su diseño (y si es una decisión de arquitectura, va a `DECISIONES.md`).
Al terminarla, se borra de aquí.

## Ya hablado, falta hacerlo

- **Pasar `dev` a `main`** siguiendo `PUBLICAR.md` (cuando lo revises).
- **Activar Google** en Google Cloud y Supabase (`docs/GOOGLE-LOGIN.md`), incluida la URL de la APK.
- **Reglas de 7 juegos** sin explicación fiable: Game Off, ¿Alguien ha probado este juego?,
  La Vacuna Española, El Cubilete, el juego de beber, Codex y Brink.
- **Correos con Gmail en Supabase** (`docs/CORREO.md`): el servidor de pruebas de Supabase solo envía 2 correos por hora.
- **Probar la cámara dentro de la APK** en «Mi baúl» (el selector de foto es el del sistema; en la web funciona).
- **Carátulas del catálogo:** hechas 50 de unas 1.000; seguir por tandas de 50 en `scripts/covers/catalog.mjs`.
- **Juegos de amigos:** hoy se abren solo para leer; falta poder apuntar una partida desde su ficha.
- **Repaso de bugs del 2026-12-16, por decidir:** que los cambios hechos sin conexión no se pierdan al reabrir la app;
  que el conector de Claude/ChatGPT sea de solo lectura de verdad (hoy lo promete la pantalla, no la base de datos);
  límites de la búsqueda de amigos por correo y del acceso por apodo; renombrar un juego no arrastra sus partidas;
  caché del catálogo BGG (no refresca y deja de preguntar a BGG con 8 coincidencias); borrado de cuenta en una sola transacción.
- **Catálogo BGG**: programado; falta registrar la app en BGG, el token y `sql/catalog.sql` (`docs/BGG.md`).

## Publicar en Google Play (acordado el 2026-10-25; sin monetizar de momento)
1. Pasar `dev` a `main` (los SQL ya están ejecutados en Supabase).
2. Requisitos de Play: borrar la cuenta (hecho), AAB (hecho, en el workflow), entrar con Google
   (hecho en la web, falta activarlo) y la política de privacidad (hecha, con elbauldelosjogos@gmail.com).
3. Crear la cuenta de desarrollador (25 $) y hacer la prueba cerrada: 12 testers durante 14 días.
4. Publicar gratis para todos.
5. Monetizar, más adelante y solo si hay usuarios: empezar por donaciones. Cobrar o poner anuncios
   obliga a pasar Vercel a Pro, a pedir licencia comercial a BGG y a revisar lo fiscal.

## Ideas nuevas
- **Expansiones desde BGG:** cuando haya token, completar la lista de expansiones de cualquier juego con las de BGG (`boardgameexpansion`).
- **Tarjetas dentro del chat (MCP Apps):** que Claude y ChatGPT enseñen las recomendaciones con portadas y Jogiño en la propia conversación, no solo texto.
- **Color de Jogiño en la cuenta:** hoy se guarda por dispositivo; guardarlo en el perfil (columna nueva) para que salga igual en el móvil y en el ordenador.
- **Fotos en Cloudflare R2, solo si un día cuesta dinero** (hablado el 2026-12-28; hoy Supabase es gratis):
  pasar las fotos de «Mi baúl» a R2, que no cobra por descargar ficheros, y dejar el resto en Supabase. Haría falta una función
  en el servidor que compruebe quién puede ver cada foto (lo que hoy hace el permiso del almacén) y firme las direcciones.
  Migrar todo a Cloudflare no compensa: se perderían RLS, el login con Google, las funciones SQL y el OAuth del conector.
