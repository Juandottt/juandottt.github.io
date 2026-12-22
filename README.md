# juandottt.github.io

Portfolio de Juan Constantin: https://juandottt.github.io

HTML, CSS y JavaScript, sin librerías ni compilación. Lo único externo es la tipografía Archivo, de Google Fonts.

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | Todo el contenido, incluidos los datos de ejemplo de la demo |
| `estilos.css` | Estilos, de celular a escritorio |
| `js/navegacion.js` | Muestra el índice o un proyecto según el hash y anima el cambio |
| `js/balanceo.js` | Algoritmo de balanceo de FulboUY, sin DOM |
| `js/demo.js` | Interfaz de la demo |
| `img/` | Capturas en WebP y la imagen para compartir |

Sin JavaScript se ve todo el contenido en una sola página.

## Verlo en local

Los módulos de JavaScript necesitan un servidor:

```bash
python -m http.server 8000
```

## Publicar

GitHub Pages publica lo que llega a `main`.

La versión anterior quedó en el tag `v1`.
