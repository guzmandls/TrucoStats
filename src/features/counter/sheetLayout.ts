// Dónde va cada cuadrado de un equipo en la hoja. La hoja se arma con el
// objetivo de la partida: hay un lugar para cada cuadrado (un cuadrado cada 5
// puntos), y la línea del medio separa la primera mitad de la segunda (las
// "malas" de las "buenas"). Con pocos cuadrados van en una columna; con muchos
// (partidas largas) van en dos: la primera mitad a la izquierda y la segunda a
// la derecha.
export interface SheetLayout {
  // Alto de cada lugar (tres renglones); el cuadrado ocupa dos.
  block: number
  // Cuadrados en total y en la primera mitad.
  total: number
  half: number
  columns: 1 | 2
}

// Posición (arriba y columna) del lugar `index`.
export function slotPosition(
  layout: SheetLayout,
  index: number,
): { top: number; column: 0 | 1 } {
  const row = layout.block / 3
  if (layout.columns === 2) {
    const second = index >= layout.half
    return {
      top: (second ? index - layout.half : index) * layout.block,
      column: second ? 1 : 0,
    }
  }
  // En una columna, la segunda mitad baja un renglón: ahí va la línea del medio.
  const gap = index >= layout.half && layout.half > 0 ? row : 0
  return { top: index * layout.block + gap, column: 0 }
}

// Tope del lugar de cada cuadrado: más grande ya no se lee mejor.
const MAX_BLOCK = 120
// Debajo de este alto los cuadrados se pasan a dos columnas por equipo.
const MIN_SINGLE_BLOCK = 60

// Arma la hoja para que entre la partida entera sin desplazarse: calcula el
// tamaño de cada lugar según el alto y el ancho disponibles.
export function sheetLayout(
  target: number,
  height: number,
  halfWidth: number,
): SheetLayout {
  const total = Math.max(1, Math.ceil(target / 5))
  const half = Math.min(total, Math.round(target / 2 / 5))
  // Una columna: todos los lugares, un renglón para la línea del medio y otro
  // de papel libre abajo (para que el último cuadrado no toque el borde).
  const single = Math.min(
    MAX_BLOCK,
    height / (total + (half > 0 ? 2 / 3 : 1 / 3)),
    halfWidth * 1.05,
  )
  if (single >= MIN_SINGLE_BLOCK || height <= 0) {
    return { block: Math.max(single, 0), total, half, columns: 1 }
  }
  const rows = Math.max(half, total - half)
  const double = Math.min(MAX_BLOCK, height / (rows + 1 / 3), halfWidth * 0.62)
  return { block: double, total, half, columns: 2 }
}
