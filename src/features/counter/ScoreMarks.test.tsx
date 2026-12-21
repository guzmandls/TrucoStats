import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ScoreMarks } from './ScoreMarks'
import { sheetLayout, slotPosition, type SheetLayout } from './sheetLayout'

const LAYOUT: SheetLayout = { block: 90, total: 6, half: 3, columns: 1 }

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
  it('a 30, en un celular, entran los 6 cuadrados en una columna', () => {
    const layout = sheetLayout(30, 600, 195)
    expect(layout.columns).toBe(1)
    expect(layout.total).toBe(6)
    expect(layout.half).toBe(3)
    // Seis lugares y el renglón de la línea del medio caben en el alto.
    const last = slotPosition(layout, 5)
    expect(last.top + layout.block).toBeLessThanOrEqual(600)
  })

  it('la segunda mitad baja un renglón para dejar lugar a la línea del medio', () => {
    const layout = sheetLayout(30, 600, 195)
    const before = slotPosition(layout, 2)
    const after = slotPosition(layout, 3)
    expect(after.top - before.top).toBeCloseTo(layout.block + layout.block / 3)
  })

  it('una partida larga pasa a dos columnas: la primera mitad y la segunda', () => {
    const layout = sheetLayout(100, 600, 195)
    expect(layout.columns).toBe(2)
    expect(slotPosition(layout, 0).column).toBe(0)
    expect(slotPosition(layout, 10).column).toBe(1)
    expect(slotPosition(layout, 19).top + layout.block).toBeLessThanOrEqual(600)
  })
})
