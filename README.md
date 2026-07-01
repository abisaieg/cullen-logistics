# Cullen Logistics Corp. — Corporate Website

Sitio web corporativo estático (HTML + CSS + JS, sin dependencias ni build).
Carga rápida, totalmente responsive y optimizado para SEO.

## Estructura

```
index.html    → Página única con todas las secciones (Home, About, Services,
                Process, Global Markets, Why Cullen, Mission/Vision, Contact)
styles.css    → Sistema de diseño: blanco + azul marino + dorado
script.js     → Mapa mundial de puntos con rutas animadas Miami→destinos,
                scroll reveal, menú móvil, formulario de contacto
```

## Cómo verlo localmente

Abrí `index.html` en cualquier navegador, o serví la carpeta:

```bash
python3 -m http.server 8080
# luego abrí http://localhost:8080
```

## Personalización

- **Logo:** actualmente es un logo SVG vectorial (globo + wordmark "CULLEN
  LOGISTICS CORP.") embebido en el header y el footer de `index.html`, y en el
  favicon. Para usar un logo propio, reemplazá el bloque `<svg class="brand-mark">`
  por `<img src="logo.svg" class="brand-mark" alt="Cullen Logistics Corp.">`.
- **Colores:** editá las variables al inicio de `styles.css` (`--navy-800`,
  `--gold-500`, etc.).
- **Rutas del mapa:** los destinos se definen en el array `DESTS` de `script.js`
  (longitud/latitud). Miami es el origen fijo (`MIAMI`).
- **Formulario:** al enviarse abre el cliente de correo del visitante hacia
  `CullenLogistics@outlook.com`. Para recibir mensajes sin depender del correo del
  usuario, conectá un servicio como Formspree o un backend y cambiá el manejador
  en la sección 5 de `script.js`.
- **Google Maps:** el iframe usa la dirección `25 SW 9th St, Miami, FL 33130` sin
  API key. Para un mapa con estilo/API key, reemplazá el `src` del iframe.

## Despliegue

Al ser estático, se puede subir tal cual a:
- Netlify / Vercel (arrastrar la carpeta)
- GitHub Pages
- Cualquier hosting con soporte de archivos estáticos

## SEO incluido

- `<title>`, meta description, keywords, canonical
- Open Graph + Twitter Card
- JSON-LD (`Organization` con dirección y áreas de servicio)
- HTML semántico, favicon, `prefers-reduced-motion`
