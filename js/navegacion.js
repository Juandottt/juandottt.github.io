// Navegación entre el índice y los proyectos.
//
// Los links son anclas comunes (#fulbouy): el navegador maneja solo el historial,
// atrás y adelante, abrir en otra pestaña y compartir la dirección. Este módulo
// escucha el cambio de hash, muestra la vista que corresponde y anima los nombres.

const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const proyectos = [...document.querySelectorAll('.caso')].map(caso => caso.id);
const tituloIndice = document.title;
const CURVA = 'cubic-bezier(.22, .8, .2, 1)';
let animaciones = [];

const vistaDelHash = () => proyectos.find(id => location.hash === '#' + id) ?? 'indice';
const fondoActual = () => getComputedStyle(raiz).getPropertyValue('--fondo');

function titular() {
  const caso = document.getElementById(raiz.dataset.vista);
  document.title = caso ? `${caso.querySelector('h2').textContent}, Juan Constantin` : tituloIndice;
}

// El nombre de un proyecto está escrito en varios lugares: índice, barra, título y
// "siguiente". El que cuenta para la animación es el más grande que esté a la vista.
function nombreALaVista(id) {
  return [...document.querySelectorAll(`[data-nombre="${id}"]`)]
    .map(elemento => {
      const { color, fontStretch } = getComputedStyle(elemento);
      return { elemento, caja: elemento.getBoundingClientRect(), color, fontStretch };
    })
    .filter(({ caja }) => caja.height > 0 && caja.bottom > 0 && caja.top < innerHeight)
    .sort((a, b) => b.caja.height - a.caja.height)[0];
}

function animar(elemento, cuadros, opciones) {
  if (elemento) animaciones.push(elemento.animate(cuadros, { easing: CURVA, fill: 'backwards', ...opciones }));
}

function cambiarVista() {
  const previa = raiz.dataset.vista;
  const vista = vistaDelHash();
  if (vista === previa) return;

  // 1. Medir dónde está cada nombre antes del cambio, aunque venga en movimiento.
  const antes = proyectos.map(nombreALaVista);
  const fondoAntes = fondoActual();
  animaciones.forEach(a => a.cancel());
  animaciones = [];

  // 2. Cambiar la vista de una vez.
  raiz.dataset.vista = vista;
  titular();
  scrollTo({ top: 0, behavior: 'instant' });
  // El foco sigue a la persona: al título del proyecto, o al volver, a su nombre en el índice.
  if (vista === 'indice') document.querySelector(`.indice a[href="#${previa}"]`).focus();
  else document.querySelector(`#${vista} h2`).focus({ preventScroll: true });

  // 3. Animar cada nombre desde donde estaba hasta donde quedó, ancho de letra incluido.
  if (quieto.matches) return;
  proyectos.forEach((id, i) => {
    const desde = antes[i];
    const hasta = nombreALaVista(id);
    if (!desde || !hasta) return;
    const x = desde.caja.left - hasta.caja.left;
    const y = desde.caja.top - hasta.caja.top;
    const escala = desde.caja.height / hasta.caja.height;
    animar(hasta.elemento, [
      { transform: `translate(${x}px, ${y}px) scale(${escala})`, fontStretch: desde.fontStretch, color: desde.color },
      { transform: 'none', fontStretch: hasta.fontStretch, color: hasta.color }
    ], { duration: 620 });
  });

  const fondo = [{ backgroundColor: fondoAntes }, { backgroundColor: fondoActual() }];
  const aparecer = [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }];
  if (vista === 'indice') {
    animar(document.body, fondo, { duration: 450 });
    document.querySelectorAll('.presentacion, .contacto, .perfil, .rotulo').forEach(el =>
      animar(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 260 }));
  } else {
    const [, resumen, figura] = document.querySelector(`#${vista} .cabeza`).children;
    animar(document.querySelector('.barra'), fondo, { duration: 450 });
    animar(document.querySelector(`#${vista} .cabeza`), fondo, { duration: 450 });
    animar(resumen, aparecer, { duration: 460, delay: 220 });
    animar(figura, aparecer, { duration: 520, delay: 300 });
  }
}

history.scrollRestoration = 'manual';
addEventListener('hashchange', cambiarVista);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && raiz.dataset.vista !== 'indice') location.hash = 'inicio';
});
titular();
