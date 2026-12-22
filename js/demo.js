// Interfaz de la demo de FulboUY. El cálculo está en balanceo.js; acá solo se lee
// lo que hace la persona y se muestra el resultado.
import { armarEquipos, suma } from './balanceo.js';

const demo = document.querySelector('.demo');
const listas = [...demo.querySelectorAll('.jugadores ul')];
const control = demo.querySelector('.nivel input');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

// Los datos de ejemplo viven en el HTML, así no hay dos copias. El orden de data-orden
// hace de id: decide los empates.
const jugadores = [...demo.querySelectorAll('.jugadores li')]
  .sort((a, b) => a.dataset.orden - b.dataset.orden)
  .map(fila => ({ fila, nombre: fila.querySelector('b').textContent, ejemplo: Number(fila.querySelector('span').textContent) }));
let elegido = jugadores[0];

function cargarEjemplo() {
  for (const jugador of jugadores) jugador.nivel = jugador.ejemplo;
}

function mostrarControl() {
  demo.querySelector('#elegido').textContent = elegido.nombre;
  control.value = elegido.nivel;
  demo.querySelector('.nivel output').value = elegido.nivel;
}

function mostrarEquipos() {
  const resultado = armarEquipos(jugadores);
  const antes = new Map(jugadores.map(j => [j, j.fila.getBoundingClientRect()]));

  [resultado.equipo1, resultado.equipo2].forEach((equipo, n) => {
    equipo.forEach((jugador, i) => {
      // Solo se mueve lo que cambió de lugar.
      if (listas[n].children[i] !== jugador.fila) listas[n].insertBefore(jugador.fila, listas[n].children[i] ?? null);
      jugador.fila.querySelector('span').textContent = jugador.nivel;
      // De 1 a 10 en nivel, de 62% a 125% en ancho de letra.
      jugador.fila.style.setProperty('--ancho', `${62 + (jugador.nivel - 1) * 7}%`);
    });
  });

  demo.querySelector('#suma1').textContent = suma(resultado.equipo1);
  demo.querySelector('#suma2').textContent = suma(resultado.equipo2);
  demo.querySelector('#diferencia').textContent = resultado.diferencia;

  if (!quieto.matches) deslizar(antes);
  return resultado;
}

// Cada fila que cambió de lugar viaja desde donde estaba.
function deslizar(antes) {
  for (const [{ fila }, desde] of antes) {
    const hasta = fila.getBoundingClientRect();
    const x = desde.left - hasta.left;
    const y = desde.top - hasta.top;
    if (x || y) fila.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
}

// El lector de pantalla espera a que se suelte el control: un aviso, no uno por paso.
let espera;
function avisar({ equipo1, equipo2, diferencia }) {
  clearTimeout(espera);
  espera = setTimeout(() => {
    demo.querySelector('#aviso').textContent =
      `${elegido.nombre}, equipo ${equipo1.includes(elegido) ? 1 : 2}. ` +
      `Sumas: ${suma(equipo1)} y ${suma(equipo2)}. Diferencia: ${diferencia}.`;
  }, 700);
}

for (const jugador of jugadores) {
  jugador.fila.querySelector('input').addEventListener('change', () => {
    elegido = jugador;
    mostrarControl();
  });
}

control.addEventListener('input', () => {
  elegido.nivel = Number(control.value);
  mostrarControl();
  avisar(mostrarEquipos());
});

demo.querySelector('#reiniciar').addEventListener('click', () => {
  cargarEjemplo();
  mostrarControl();
  avisar(mostrarEquipos());
});

cargarEjemplo();
elegido.fila.querySelector('input').checked = true;
mostrarControl();
mostrarEquipos();
