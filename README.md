# Pool Party — FranFest

Invitación web para la fiesta del 30 de enero de 2027.

## Archivos
- `index.html`: estructura de la página
- `styles.css`: estilos
- `app.js`: lógica. Lo editable (clave de Supabase, fecha, regalos, decoración) está al inicio
- `decor/`: PNGs decorativos del fondo

## Secciones
Portada con cuenta regresiva · Ubicación (mapa 360°) · Mesa de regalos · Confirmación de asistencia · Muro de dedicatorias · Encuesta · Preguntas frecuentes

## Notas
- Las dedicatorias, los regalos apartados y los votos se guardan en Supabase.
- `SUPABASE_KEY` debe ser la clave **publishable**. Nunca la secret.
- Para vaciar los datos de prueba, en el SQL Editor de Supabase:
  `truncate table dedicatorias, votos, regalos_apartados restart identity;`
