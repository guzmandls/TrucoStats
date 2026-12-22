// Dónde va cada cuadrado de un equipo en la hoja. La hoja se arma con el
// objetivo de la partida: hay un lugar para cada cuadrado (un cuadrado cada 5
// puntos), todos en una columna. Arriba hay un renglón libre, donde se lee
// "Malas" o "Buenas", y abajo queda un renglón libre.
//
// Si la partida entera entra en la pantalla con cuadrados casi del mismo
// tamaño (y siempre a 10 y a 20), todo va en una sola hoja y se anota de corrido: entre
// las malas y las buenas queda un renglón, donde va la línea de la mitad. Si
// no, la hoja se parte en dos: el tamaño se calcula para que una parte (malas
// o buenas) entre en la pantalla; mientras un equipo está en malas, su mitad
// muestra las malas, y cuando pasa a buenas, su mitad se corre sola para
// mostrar las buenas desde arriba, exactamente igual que al empezar.
export interface SheetLayout {
  // Alto de cada lugar (tres renglones).
  block: number
  // Cuadrados en total y en la primera mitad.
  total: number
  half: number
  // Si las malas y las buenas se muestran por separado (una parte por vez).
  split: boolean
}

export type Phase = 'malas' | 'buenas'

// Tope del lugar de cada cuadrado: más grande ya no se lee mejor.
const MAX_BLOCK = 120

// Hasta este objetivo la partida entera va siempre en una sola hoja (4
// cuadrados), aunque haya que achicarlos un poco.
const WHOLE_MAX_TARGET = 20

// Con más puntos, la partida entera va en una sola hoja si sus cuadrados
// quedan casi del mismo tamaño que mostrando una parte por vez (en una tablet,
// por ejemplo). El margen evita que la hoja cambie de forma en medio de la
// partida cuando aparece o se esconde la barra del navegador del celular.
const WHOLE_MIN_RATIO = 0.85

// Los puntos de las malas: la mitad del objetivo, redondeada a un cuadrado
// entero (a 30, 15; a 40, 20).
export function halfPoints(target: number): number {
  const total = Math.max(1, Math.ceil(target / 5))
  return Math.min(total, Math.round(target / 2 / 5)) * 5
}

// Un equipo está en buenas cuando pasó la mitad.
export function phaseOf(points: number, target: number): Phase {
  const half = halfPoints(target)
  return half > 0 && points > half ? 'buenas' : 'malas'
}

// Posición (arriba) del lugar `index` dentro de la hoja completa. Las buenas
// arrancan un renglón más abajo: con la hoja partida es su renglón de título;
// con la hoja entera, el renglón de la línea de la mitad.
export function slotPosition(layout: SheetLayout, index: number): number {
  const row = layout.block / 3
  const buenas = layout.half > 0 && index >= layout.half
  return row + index * layout.block + (buenas ? row : 0)
}

// Dónde termina la última de las malas: ahí va la línea de la mitad cuando la
// partida entera va en una sola hoja.
export function halfLinePosition(layout: SheetLayout): number {
  return layout.block / 3 + layout.half * layout.block
}

// Dónde arranca la vista de cada parte: las malas desde el principio; las
// buenas, si la hoja está partida, desde el final de las malas, así se ven
// igual que las malas al empezar.
export function phaseOffset(layout: SheetLayout, phase: Phase): number {
  if (phase === 'malas' || !layout.split) {
    return 0
  }
  return halfLinePosition(layout)
}

// Arma la hoja para el alto y el ancho disponibles.
export function sheetLayout(
  target: number,
  height: number,
  halfWidth: number,
): SheetLayout {
  const total = Math.max(1, Math.ceil(target / 5))
  const half = halfPoints(target) / 5
  // Los cuadrados entran con su renglón de título arriba y un renglón libre
  // abajo.
  const fit = (slots: number) =>
    Math.max(0, Math.min(MAX_BLOCK, height / (slots + 2 / 3), halfWidth * 1.05))
  // Entera: todos los cuadrados y el renglón de la línea de la mitad.
  const whole = fit(total + (half > 0 ? 1 / 3 : 0))
  const phase = fit(Math.max(half, total - half))
  if (
    half === 0 ||
    target <= WHOLE_MAX_TARGET ||
    whole >= phase * WHOLE_MIN_RATIO
  ) {
    return { block: whole, total, half, split: false }
  }
  return { block: phase, total, half, split: true }
}
