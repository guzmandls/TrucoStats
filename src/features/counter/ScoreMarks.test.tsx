import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ScoreMarks } from './ScoreMarks'
import {
  halfLinePosition,
  halfPoints,
  maxOffset,
  phaseOf,
  phaseOffset,
  sheetHeight,
  sheetLayout,
  slotPosition,
  type SheetLayout,
} from './sheetLayout'

const LAYOUT: SheetLayout = { block: 90, total: 6, half: 3 }

// Los trazos del cuadrado, en el orden en que se dibujan.
function paths(container: HTMLElement): SVGPathElement[] {
  return [...container.querySelectorAll('path')]
}

function animated(container: HTMLElement): number[] {
  return paths(container)
    .map((path, index) =>
      path.getAttribute('class')?.includes('drawing') ? index : -1,
    )
    .filter((index) => index >= 0)
}

describe('ScoreMarks', () => {
  it('dibuja un cuadrado de cinco trazos por cada cinco puntos', () => {
    const { container } = render(<ScoreMarks points={7} layout={LAYOUT} />)

    const squares = container.querySelectorAll('svg')
    expect(squares).toHaveLength(2)
    expect(paths(container)).toHaveLength(10)
  })

  it('no anima nada al abrir una partida que ya tenía puntos', () => {
    const { container } = render(<ScoreMarks points={13} layout={LAYOUT} />)

    expect(animated(container)).toEqual([])
  })

  it('anima solo el trazo que se acaba de sumar', () => {
    const { container, rerender } = render(
      <ScoreMarks points={2} layout={LAYOUT} />,
    )

    rerender(<ScoreMarks points={3} layout={LAYOUT} />)

    // El tercer trazo del primer cuadrado.
    expect(animated(container)).toEqual([2])
  })

  it('anima el primer trazo de un cuadrado nuevo y la diagonal que lo completa', () => {
    const { container, rerender } = render(
      <ScoreMarks points={4} layout={LAYOUT} />,
    )

    rerender(<ScoreMarks points={5} layout={LAYOUT} />)
    expect(animated(container)).toEqual([4])

    rerender(<ScoreMarks points={6} layout={LAYOUT} />)
    // Primer trazo del segundo cuadrado (índice 5 de los dibujados).
    expect(animated(container)).toEqual([5])
  })

  it('no anima al deshacer ni cuando los puntos saltan de golpe', () => {
    const { container, rerender } = render(
      <ScoreMarks points={6} layout={LAYOUT} />,
    )

    rerender(<ScoreMarks points={5} layout={LAYOUT} />)
    expect(animated(container)).toEqual([])

    rerender(<ScoreMarks points={9} layout={LAYOUT} />)
    expect(animated(container)).toEqual([])
  })
})

describe('hoja del contador', () => {
  it('a 30, las malas entran enteras: renglón de título y 3 cuadrados', () => {
    const layout = sheetLayout(30, 600, 195)
    expect(layout.total).toBe(6)
    expect(layout.half).toBe(3)
    // El primer cuadrado va después del renglón de título.
    expect(slotPosition(layout, 0)).toBeCloseTo(layout.block / 3)
    expect(slotPosition(layout, 2) + layout.block).toBeLessThanOrEqual(600)
  })

  it('las buenas también empiezan con su renglón de título', () => {
    const layout = sheetLayout(30, 600, 195)
    const before = slotPosition(layout, 2)
    const after = slotPosition(layout, 3)
    expect(after - before).toBeCloseTo(layout.block + layout.block / 3)
  })

  it('una partida larga sigue en una sola columna, más alta que la pantalla', () => {
    const layout = sheetLayout(100, 600, 195)
    expect(layout.total).toBe(20)
    expect(sheetHeight(layout)).toBeGreaterThan(600)
    expect(maxOffset(layout, 600)).toBeGreaterThan(0)
    // Cada parte (título y 10 cuadrados) entra entera.
    expect(slotPosition(layout, 9) + layout.block).toBeLessThanOrEqual(600)
  })

  it('en buenas la mitad se ve exactamente igual que las malas al empezar', () => {
    const layout = sheetLayout(30, 600, 195)
    const offset = phaseOffset(layout, 'buenas')
    // El primer cuadrado de buenas queda donde estaba el primero de malas.
    expect(slotPosition(layout, layout.half) - offset).toBeCloseTo(
      slotPosition(layout, 0),
    )
    // La línea del medio queda en el borde de arriba, no a la vista.
    expect(halfLinePosition(layout) - offset).toBe(0)
    expect(phaseOffset(layout, 'malas')).toBe(0)
  })

  it('malas hasta la mitad y buenas después', () => {
    expect(halfPoints(30)).toBe(15)
    expect(halfPoints(40)).toBe(20)
    expect(phaseOf(0, 30)).toBe('malas')
    expect(phaseOf(15, 30)).toBe('malas')
    expect(phaseOf(16, 30)).toBe('buenas')
    expect(phaseOf(20, 40)).toBe('malas')
    expect(phaseOf(21, 40)).toBe('buenas')
  })
})
