// Ritmo de repetición al mantener apretado (los botones de sumar y deshacer, y
// los gestos de la hoja del contador): una espera para distinguir un toque de
// una pulsación y después repeticiones cada vez más rápidas.

// Un toque normal dura menos de 250 ms; con 380 ms no se confunden.
export const HOLD_DELAY = 380
// La primera pausa es larga (para poder soltar en el número justo) y se acorta
// un 12% en cada paso hasta un mínimo. Con estos valores se llega a 3 puntos en
// ~0,9 s, a 5 en ~1,3 s y a 7 en ~1,6 s.
export const REPEAT_START = 260
export const REPEAT_MIN = 90
export const REPEAT_FACTOR = 0.88

export function nextInterval(current: number): number {
  return Math.max(REPEAT_MIN, current * REPEAT_FACTOR)
}
