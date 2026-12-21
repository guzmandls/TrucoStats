const PALETTE_SIZE = 16
// 7 y 16 son coprimos: al saltar de 7 en 7 se recorren los 16 colores sin
// repetir, y los primeros integrantes quedan con tonos bien separados.
const COLOR_STEP = 7

const INK = [0x1c, 0x1c, 0x1c]
const PAPER = [0xf7, 0xf4, 0xea]

function mix(amount: number): string {
  const channel = (index: number) =>
    Math.round(INK[index] + (PAPER[index] - INK[index]) * amount)
      .toString(16)
      .padStart(2, '0')
  return `#${channel(0)}${channel(1)}${channel(2)}`
}

// La app no usa colores de acento: los avatares sin foto son tinta en 16
// intensidades (de la tinta pura a una tinta aguada), y cada integrante se
// reconoce por sus iniciales. Todas las intensidades son lo bastante oscuras
// para que las iniciales en crema se lean (contraste de 5:1 o más).
const PALETTE = Array.from({ length: PALETTE_SIZE }, (_, index) =>
  mix((index * 0.34) / (PALETTE_SIZE - 1)),
)

// Iniciales para el avatar: la primera letra de las dos primeras palabras
// ("Maximiliano Fernández" → "MF") o, con una sola palabra, su primera letra.
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.slice(0, 2).map((word) => Array.from(word)[0] ?? '')
  return letters.join('').toLocaleUpperCase('es') || '?'
}

function hash(value: string): number {
  let result = 0
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0
  }
  return result
}

export function avatarColor(id: string): string {
  return PALETTE[hash(id) % PALETTE_SIZE]
}

/**
 * Color por defecto de cada integrante de un grupo, según su posición en la
 * lista: dentro del grupo no se repite ningún color (hasta 16 integrantes) y
 * los primeros quedan con tonos bien distintos. Agregar integrantes al final
 * no cambia el color de los anteriores.
 */
export function avatarColors(ids: string[]): Record<string, string> {
  const colors: Record<string, string> = {}
  ids.forEach((id, position) => {
    colors[id] = PALETTE[(position * COLOR_STEP) % PALETTE_SIZE]
  })
  return colors
}
