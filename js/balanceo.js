// Balanceo de equipos de FulboUY, sin DOM.
// Es la misma lógica que AssignTeams en TeamBalancingService.cs, escrita en JavaScript.

export const suma = equipo => equipo.reduce((total, jugador) => total + jugador.nivel, 0);

export function armarEquipos(jugadores) {
  // De mayor a menor nivel. sort es estable: si dos empatan, queda primero el que ya
  // estaba primero. La API desempata por id, con el mismo fin: que no cambie al repetir.
  const orden = [...jugadores].sort((a, b) => b.nivel - a.nivel);

  // Primer reparto, de ida y vuelta: 1, 2, 2, 1, 1, 2, 2, 1...
  const equipoDe = new Map(orden.map((jugador, i) => [jugador, i % 4 === 0 || i % 4 === 3 ? 1 : 2]));

  while (true) {
    const equipo1 = orden.filter(jugador => equipoDe.get(jugador) === 1);
    const equipo2 = orden.filter(jugador => equipoDe.get(jugador) === 2);
    const diferencia = suma(equipo1) - suma(equipo2);

    // De todos los cambios de uno por uno, el que deja la menor diferencia.
    let mejor = { diferencia: Math.abs(diferencia) };
    for (const uno of equipo1) {
      for (const otro of equipo2) {
        const queda = Math.abs(diferencia - 2 * (uno.nivel - otro.nivel));
        if (queda < mejor.diferencia) mejor = { uno, otro, diferencia: queda };
      }
    }

    // Si ningún cambio mejora, estos son los equipos.
    if (!mejor.uno) return { equipo1, equipo2, diferencia: mejor.diferencia };
    equipoDe.set(mejor.uno, 2);
    equipoDe.set(mejor.otro, 1);
  }
}
