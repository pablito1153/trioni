# Trioni

Sitio web de [Trioni](https://trioni.net), estudio de desarrollo de software y sitios web a medida en Córdoba, Argentina.

![Trioni](source/ogimage.webp)

**Sitio online:** https://trioni.net

## Qué tiene de interesante

- **Portada interactiva:** el visitante escribe su rubro y elige qué quiere resolver. El cartel, el fondo y los módulos cambian en vivo, y con eso se arma el mensaje para enviar por WhatsApp.
- **Física propia:** el cartel y las piezas que cuelgan se mueven como péndulos, con `requestAnimationFrame` y sin librerías de animación.
- **Escenas con scroll:** un recorrido por proyectos reales. Las imágenes de cada escena se piden recién al acercarse.
- **Accesibilidad y rendimiento:** respeta `prefers-reduced-motion`, y la animación de la portada se detiene cuando no está a la vista.
- **Formulario de contacto:** una función serverless valida los datos, escapa el HTML, filtra bots con un campo trampa y envía el mail con Resend.

## Tecnologías

HTML, CSS y JavaScript sin framework ni paso de compilación · Función serverless en Node.js · Resend · Vercel

## Estructura

| Archivo | Qué es |
| --- | --- |
| `index.html`, `inicio.css`, `inicio.js` | Portada interactiva |
| `escenas.css`, `escenas.js` | Recorrido de proyectos con scroll |
| `shared.css`, `shared.js` | Navegación, fondo de estrellas y código común |
| `software.html`, `trabajo.html`, `nosotros.html`, `contacto.html` | Páginas internas |
| `api/contact.js` | Envío del formulario de contacto |
| `source/` | Imágenes, video y logos |

## Correrlo localmente

```bash
npx vercel dev
```

El formulario necesita la variable `RESEND_API_KEY`. `CONTACT_TO` y `CONTACT_FROM` son opcionales.

## Derechos

El código se publica como muestra de trabajo. La marca, los textos y las imágenes no se pueden reutilizar sin permiso.
