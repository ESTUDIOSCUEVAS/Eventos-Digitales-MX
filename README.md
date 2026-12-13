# Eventos Digitales MX · Studio v2.3 — todos los archivos en la raíz

Sitio mobile-first con identidad morada, fotografías de las referencias aprobadas, formulario de siete pasos, expediente PDF, archivos originales, panel de producción y página de muestra/venta premium. Sin dependencias de front-end externas.

## 1. Prueba con datos ficticios

Para probar exclusivamente en modo local, cambia temporalmente `remote:true` a `remote:false` en `config.js`. La versión distribuida tiene el modo remoto activo. Extrae el ZIP. Sirve la raíz con `python -m http.server 8080` (o publica en GitHub Pages). Abre `http://localhost:8080/` y completa o salta los pasos. Solo WhatsApp es obligatorio. Puedes subir hasta 12 imágenes, 8 MB por archivo y 40 MB en total; se conservan sin modificar. El PDF incorpora miniaturas si el navegador puede decodificar las imágenes (HEIC puede no visualizarse; el original se conserva). La pantalla de confirmación genera un folio. Abre `admin.html` **en el mismo navegador y origen**. El panel local usa IndexedDB, no requiere clave y no comparte datos con otros dispositivos. Es una demostración, no debe usarse con datos reales.

## 2. GitHub + Cloudflare Pages (para recibir solicitudes reales)

1. Crea un repositorio en GitHub y sube todos los archivos del ZIP a la raíz. No se necesitan carpetas: todas las imágenes, HTML, JS y `_worker.js` están directamente en la raíz. Cloudflare Pages ejecuta `_worker.js` en modo avanzado; mantiene el endpoint `/api/requests`. No subas contraseñas ni datos de clientes.
2. En Cloudflare Pages, conecta el repositorio. Selecciona Pages (integración Git), Framework: ninguno, build command vacío, root directory vacío, output directory `.`. El sitio estático también funciona en GitHub Pages, pero GitHub Pages **no ejecuta** el Worker de servidor; la recepción central necesita Cloudflare Pages.
3. Crea un bucket privado de R2 (por ejemplo `eventos-expedientes`). En el proyecto Pages agrega el binding de R2 con nombre EXACTO `EXPEDIENTES`. Configura los ambientes de producción y preview por separado. No actives acceso público ni URL pública del bucket.
4. Añade una variable secreta `ADMIN_TOKEN` con una clave aleatoria larga (32 caracteres o más). Solo se configura en Cloudflare, nunca en GitHub. En `admin.html` se usará esa clave.
5. El ZIP ya incluye `remote:true` en `config.js`. Completa `whatsapp: '52...'` con número comercial real en formato internacional, `privacyEmail` con correo real y `delivery` con el plazo que puedas cumplir. Haz commit y despliega. `price: 300` es el precio de entrada.
6. Antes de publicar a clientes, completa `privacidad.html` con un aviso de privacidad validado para tu operación (responsable, domicilio, finalidades, conservación, derechos y contacto), condiciones comerciales y permisos para fotografías, especialmente de menores. Configura rate limiting/WAF para `/api/requests` y protección contra bots (por ejemplo Turnstile validado en el servidor); el código no incorpora Turnstile. Protege `/admin.html` con Cloudflare Access si es viable; el API exige `ADMIN_TOKEN` para leer, modificar y descargar expedientes. Establece políticas de retención y copias de seguridad. Los datos no caducan automáticamente; puedes borrarlos desde el panel. R2 y Cloudflare pueden generar costos. Prueba con datos ficticios desde dos dispositivos antes del lanzamiento.

## 3. Operación

- Cliente inicia el formulario y puede saltar todos los datos excepto WhatsApp. La sección de ceremonia aparece al elegir Sí. Las imágenes son opcionales (se recomiendan tres). El sistema crea el PDF localmente y envía PDF, datos y originales al servidor cuando `remote=true`.
- En `/admin.html` entra con tu clave. Revisa solicitudes **Pendiente por crear**, descarga el expediente completo en ZIP (PDF, JSON sin token privado, resumen TXT y fotografías originales), o los archivos por separado. Los indicadores y filtros muestran los registros cargados; pulsa Ver más para consultar páginas adicionales. Marca En producción.
- Crea manualmente la invitación con los archivos. Publícala en tu infraestructura y pega su URL HTTPS en el expediente. Marca Muestra lista y guarda. Copia el enlace de venta o envíalo por WhatsApp desde el panel. El cliente podrá abrir la invitación y solicitar compra de $300 o cotización premium; se actualiza el estado del expediente.
- La muestra privada se identifica con un token aleatorio en el enlace; cualquiera con ese enlace puede abrir la muestra y solicitar mejoras. No contiene el expediente interno. El sitio de invitación externo debe protegerse por separado si contiene datos privados. La generación de invitaciones, envío de WhatsApp, pago y activación final se hacen manualmente. No hay API de IA ni cobros automáticos, como se acordó para esta fase.

## Consideraciones técnicas

- El PDF se genera con canvas y se incrusta como imágenes JPEG A4 (visual, no texto seleccionable). Es compatible con lectores PDF comunes. Los archivos originales se almacenan aparte.
- La configuración remota usa R2 privado; se requieren credenciales reales para validar el despliegue. La lista pagina 50 registros; el filtro y contador operan sobre lo cargado. Las actualizaciones simultáneas del mismo expediente pueden sobrescribirse; se recomienda un operador durante el piloto. No hay alertas push ni notificaciones automáticas de nuevas solicitudes; consulta Actualizar en el panel.
- Las fotos de navegación son recortes optimizados de los diseños de referencia aprobados, no trabajos atribuidos a clientes. El logo proviene del archivo facilitado. El precio y flujo comercial pueden ajustarse en config.js.
