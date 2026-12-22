// Dónde va cada cuadrado de un equipo en la hoja. La hoja se arma con el
// objetivo de la partida: hay un lugar para cada cuadrado (un cuadrado cada 5
// puntos), todos en una columna, y la línea del medio separa la primera mitad
// de la segunda (las "malas" de las "buenas").
//
// El tamaño se calcula para que una parte entera (malas o buenas) entre en la
// pantalla. Cada parte empieza con un renglón libre, donde se lee "Malas" o
// "Buenas", y después sus cuadrados. Mientras un equipo está en malas, su mitad
// muestra las malas desde arriba; cuando pasa a buenas, su mitad se corre para
// mostrar las buenas desde arriba, exactamente igual que al empezar. La hoja
// completa es más alta que la pantalla, y se puede mover deslizando sobre la
// línea del medio.
export interface SheetLayout {
  // Alto de cada lugar (tres renglones).
  block: number
  // Cuadrados en total y en la primera mitad.
  total: number
  half: number
}

export type Phase = 'malas' | 'buenas'

// Tope del lugar de cada cuadrado: más grande ya no se lee mejor.
const MAX_BLOCK = 120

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

// Posición (arriba) del lugar `index` dentro de la hoja completa. Cada parte
// arranca con su renglón de título.
export function slotPosition(layout: SheetLayout, index: number): number {
  const row = layout.block / 3
  const buenas = index >= layout.half && layout.half > 0
  return row + index * layout.block + (buenas ? row : 0)
}

// Dónde va la línea del medio: donde terminan las malas y empieza el renglón de
// título de las buenas.
export function halfLinePosition(layout: SheetLayout): number {
  return layout.block / 3 + layout.half * layout.block
}

// Alto de la hoja completa: los dos renglones de título, todos los lugares y
// uno de papel libre abajo.
export function sheetHeight(layout: SheetLayout): number {
  const row = layout.block / 3
  return row + layout.total * layout.block + (layout.half > 0 ? row : 0) + row
}

// Dónde arranca la vista de cada parte: las malas desde el principio; las
// buenas desde la línea del medio, así se ven igual que las malas al empezar.
export function phaseOffset(layout: SheetLayout, phase: Phase): number {
  return phase === 'buenas' ? halfLinePosition(layout) : 0
}

// Cuánto se puede correr la hoja como máximo para un alto de pantalla dado.
// Siempre alcanza para mostrar las buenas desde arriba (debajo queda papel
// libre si la hoja es más corta que la pantalla).
export function maxOffset(layout: SheetLayout, height: number): number {
  return Math.max(
    0,
    sheetHeight(layout) - height,
    phaseOffset(layout, 'buenas'),
  )
}

// Arma la hoja para el alto y el ancho disponibles.
export function sheetLayout(
  target: number,
  height: number,
  halfWidth: number,
): SheetLayout {
  const total = Math.max(1, Math.ceil(target / 5))
  const half = halfPoints(target) / 5
  // La parte más larga (malas o buenas) entra entera, con su renglón de título
  // arriba, y llena la hoja justo (sin renglón sobrante abajo).
  const phaseSlots = Math.max(half, total - half, 1)
  const block = Math.min(
    MAX_BLOCK,
    height / (phaseSlots + 1 / 3),
    halfWidth * 1.05,
  )
  return { block: Math.max(block, 0), total, half }
}
