// Dónde va cada cuadrado de un equipo en la hoja. La hoja se arma con el
// objetivo de la partida: hay un lugar para cada cuadrado (un cuadrado cada 5
// puntos), todos en una columna. Arriba hay un renglón libre, donde se lee
// "Malas" o "Buenas", y abajo queda un renglón libre.
//
// A 10 y a 20 la partida entera va en una sola hoja y se anota de corrido.
// Desde 30 la hoja se parte en dos: el tamaño se calcula para que una parte (malas o
// buenas) entre en la pantalla; mientras un equipo está en malas, su mitad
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

// Hasta este objetivo la partida entera va en una sola hoja (4 cuadrados).
// Depende solo del objetivo, no del alto de la pantalla, así la hoja no cambia
// de forma en medio de la partida si aparece o se esconde la barra del
// navegador.
const WHOLE_MAX_TARGET = 20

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

// Posición (arriba) del lugar `index` dentro de la hoja completa. Partida en
// dos, cada parte arranca con su renglón de título.
export function slotPosition(layout: SheetLayout, index: number): number {
  const row = layout.block / 3
  const buenas = layout.split && index >= layout.half
  return row + index * layout.block + (buenas ? row : 0)
}

// Dónde arranca la vista de cada parte: las malas desde el principio; las
// buenas, si la hoja está partida, desde el final de las malas, así se ven
// igual que las malas al empezar.
export function phaseOffset(layout: SheetLayout, phase: Phase): number {
  if (phase === 'malas' || !layout.split) {
    return 0
  }
  return layout.block / 3 + layout.half * layout.block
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
  if (half === 0 || target <= WHOLE_MAX_TARGET) {
    return { block: fit(total), total, half, split: false }
  }
  return { block: fit(Math.max(half, total - half)), total, half, split: true }
}
