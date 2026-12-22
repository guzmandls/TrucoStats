import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HOLD_DELAY } from '../../lib/holdRepeat'
import { Counter } from './Counter'
import { CounterScreen } from './CounterScreen'
import { SWIPE_DISTANCE } from './useScoreGestures'

function renderCounter(target?: number) {
  return render(
    <MemoryRouter
      initialEntries={[
        { pathname: '/partida', state: target ? { target } : null },
      ]}
    >
      <CounterScreen />
    </MemoryRouter>,
  )
}

type Team = 'nos' | 'ellos'

const zone = (team: Team) => screen.getByTestId(`zone-${team}`)
const score = (team: Team) =>
  Number(screen.getByTestId(`score-${team}`).textContent)

function down(team: Team, x = 100, y = 200, pointerId = 1) {
  fireEvent.pointerDown(zone(team), { pointerId, clientX: x, clientY: y })
}
function move(team: Team, x: number, y: number, pointerId = 1) {
  fireEvent.pointerMove(zone(team), { pointerId, clientX: x, clientY: y })
}
function up(team: Team, x = 100, y = 200, pointerId = 1) {
  fireEvent.pointerUp(zone(team), { pointerId, clientX: x, clientY: y })
}
function tap(team: Team) {
  down(team)
  up(team)
}
// Desliza hacia abajo desde y = 200 la distancia pedida, en pasos.
function swipeDown(team: Team, distance = SWIPE_DISTANCE + 8) {
  down(team, 100, 200)
  for (let dy = 8; dy <= distance; dy += 8) {
    move(team, 100, 200 + dy)
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('gestos del contador: toques', () => {
  it('un toque suma exactamente un punto', () => {
    renderCounter()
    tap('nos')
    expect(score('nos')).toBe(1)
  })

  it('varios toques rápidos suman la cantidad correcta', () => {
    renderCounter()
    for (let i = 0; i < 7; i += 1) {
      tap('nos')
    }
    expect(score('nos')).toBe(7)
  })

  it('un toque en Nosotros no afecta a Ellos, ni al revés', () => {
    renderCounter()
    tap('nos')
    expect(score('ellos')).toBe(0)
    tap('ellos')
    tap('ellos')
    expect(score('nos')).toBe(1)
    expect(score('ellos')).toBe(2)
  })

  it('un temblor chico del dedo no le quita el toque', () => {
    renderCounter()
    down('nos', 100, 200)
    move('nos', 104, 203)
    up('nos', 104, 203)
    expect(score('nos')).toBe(1)
  })

  it('deslizar hacia un costado no anota nada', () => {
    renderCounter()
    down('nos', 100, 200)
    move('nos', 160, 205)
    up('nos', 160, 205)
    down('nos', 100, 200)
    move('nos', 40, 196)
    up('nos', 40, 196)
    expect(score('nos')).toBe(0)
  })

  it('un deslizamiento vertical demasiado corto no anota nada', () => {
    renderCounter()
    down('nos', 100, 200)
    move('nos', 100, 200 - SWIPE_DISTANCE + 12)
    up('nos', 100, 200 - SWIPE_DISTANCE + 12)
    down('nos', 100, 200)
    move('nos', 100, 200 + SWIPE_DISTANCE - 12)
    up('nos', 100, 200 + SWIPE_DISTANCE - 12)
    expect(score('nos')).toBe(0)
  })

  it('un segundo dedo apoyado sin querer no anota ni desarma el gesto', () => {
    renderCounter()
    down('nos', 100, 200, 1)
    down('nos', 150, 300, 2)
    up('nos', 150, 300, 2)
    up('nos', 100, 200, 1)
    expect(score('nos')).toBe(1)
  })
})

describe('gestos del contador: mantener apretado', () => {
  it('suma repetidamente y al soltar se detiene en el acto', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    down('nos')
    act(() => vi.advanceTimersByTime(HOLD_DELAY))
    expect(score('nos')).toBe(1)
    act(() => vi.advanceTimersByTime(1000))
    const held = score('nos')
    expect(held).toBeGreaterThan(3)
    up('nos')
    act(() => vi.advanceTimersByTime(2000))
    expect(score('nos')).toBe(held)
  })

  it('al llegar al objetivo deja de sumar y pide confirmar una sola vez', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter(10)
    down('nos')
    act(() => vi.advanceTimersByTime(10_000))
    expect(score('nos')).toBe(10)
    expect(screen.getAllByText(/el equipo ganador es/i)).toHaveLength(1)
    up('nos')
    expect(score('nos')).toBe(10)
  })

  it('cancelar el gesto no deja repeticiones andando', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    down('nos')
    act(() => vi.advanceTimersByTime(HOLD_DELAY + 300))
    fireEvent.pointerCancel(zone('nos'), { pointerId: 1 })
    const after = score('nos')
    act(() => vi.advanceTimersByTime(3000))
    expect(score('nos')).toBe(after)
  })

  it('salir de la pantalla mientras se mantiene apretado no deja repeticiones', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const view = renderCounter()
    down('nos')
    act(() => vi.advanceTimersByTime(HOLD_DELAY + 300))
    view.unmount()
    expect(() => act(() => vi.advanceTimersByTime(3000))).not.toThrow()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('ocultar la app corta la repetición', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    down('nos')
    act(() => vi.advanceTimersByTime(HOLD_DELAY + 200))
    act(() => {
      window.dispatchEvent(new Event('blur'))
    })
    const after = score('nos')
    act(() => vi.advanceTimersByTime(3000))
    expect(score('nos')).toBe(after)
  })
})

// Desliza hacia arriba desde y = 200 la distancia pedida, en pasos.
function swipeUp(team: Team, distance = SWIPE_DISTANCE + 8) {
  down(team, 100, 200)
  for (let dy = 8; dy <= distance; dy += 8) {
    move(team, 100, 200 - dy)
  }
}

describe('gestos del contador: deslizar hacia arriba', () => {
  it('suma exactamente un punto, como un toque', () => {
    renderCounter()
    swipeUp('nos')
    expect(score('nos')).toBe(1)
    up('nos', 100, 200 - SWIPE_DISTANCE - 8)
    expect(score('nos')).toBe(1)
    expect(score('ellos')).toBe(0)
  })

  it('mientras se desliza, el marcador anticipa el +1 sin cambiar el puntaje', () => {
    renderCounter()
    down('nos', 100, 200)
    move('nos', 100, 184)
    expect(screen.getByTestId('drag-nos')).toHaveTextContent('+1')
    expect(score('nos')).toBe(0)
    up('nos', 100, 184)
    expect(score('nos')).toBe(0)
  })

  it('deslizar y mantener suma repetidamente hasta soltar, en una sola jugada', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    tap('nos')
    swipeUp('nos')
    expect(score('nos')).toBe(2)
    act(() => vi.advanceTimersByTime(HOLD_DELAY + 1000))
    const held = score('nos')
    expect(held).toBeGreaterThan(4)
    up('nos', 100, 200 - SWIPE_DISTANCE - 8)
    act(() => vi.advanceTimersByTime(2000))
    expect(score('nos')).toBe(held)
    // Deshacer quita todo lo sumado con el deslizamiento y queda el toque.
    fireEvent.pointerDown(
      screen.getByRole('button', { name: 'Deshacer jugada de Nosotros' }),
    )
    expect(score('nos')).toBe(1)
  })

  it('no pasa del objetivo', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter(10)
    swipeUp('nos')
    act(() => vi.advanceTimersByTime(10_000))
    expect(score('nos')).toBe(10)
    expect(screen.getAllByText(/el equipo ganador es/i)).toHaveLength(1)
  })
})

describe('gestos del contador: deslizar hacia abajo', () => {
  it('resta exactamente un punto y no suma antes', () => {
    renderCounter()
    tap('nos')
    tap('nos')
    down('nos', 100, 200)
    move('nos', 100, 212)
    // A mitad del deslizamiento todavía no cambió nada (no sumó de más).
    expect(score('nos')).toBe(2)
    move('nos', 100, 200 + SWIPE_DISTANCE + 4)
    expect(score('nos')).toBe(1)
    up('nos', 100, 200 + SWIPE_DISTANCE + 4)
    expect(score('nos')).toBe(1)
  })

  it('mientras se desliza, el marcador anticipa el −1 sin cambiar el puntaje', () => {
    renderCounter()
    tap('nos')
    tap('nos')
    down('nos', 100, 200)
    move('nos', 100, 216)
    expect(screen.getByTestId('drag-nos')).toHaveTextContent('−1')
    expect(score('nos')).toBe(2)
    up('nos', 100, 216)
    expect(screen.queryByTestId('drag-nos')).toBeNull()
    expect(score('nos')).toBe(2)
  })

  it('deslizar y mantener resta repetidamente hasta soltar', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    for (let i = 0; i < 9; i += 1) {
      tap('nos')
    }
    swipeDown('nos')
    expect(score('nos')).toBe(8)
    act(() => vi.advanceTimersByTime(HOLD_DELAY + 1000))
    const held = score('nos')
    expect(held).toBeLessThan(6)
    up('nos')
    act(() => vi.advanceTimersByTime(2000))
    expect(score('nos')).toBe(held)
  })

  it('nunca baja de cero', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    swipeDown('nos')
    act(() => vi.advanceTimersByTime(5000))
    up('nos')
    expect(score('nos')).toBe(0)
  })

  it('cruzar la línea del medio sigue siendo del equipo donde empezó', () => {
    renderCounter()
    tap('nos')
    tap('ellos')
    // Empieza en Nosotros y baja en diagonal hacia el lado de Ellos.
    down('nos', 180, 200)
    move('nos', 190, 220)
    move('nos', 205, 245)
    up('nos', 205, 245)
    expect(score('nos')).toBe(0)
    expect(score('ellos')).toBe(1)
  })

  it('corrige un punto de una jugada larga y deshacer saca lo que queda de la jugada', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    renderCounter()
    // 10 puntos en toques sueltos.
    for (let i = 0; i < 10; i += 1) {
      tap('nos')
    }
    // Una jugada larga manteniendo apretado.
    down('nos')
    act(() => vi.advanceTimersByTime(HOLD_DELAY))
    while (score('nos') < 15) {
      act(() => vi.advanceTimersByTime(10))
    }
    up('nos')
    expect(score('nos')).toBe(15)
    // Se sumó uno de más: se corrige uno solo.
    swipeDown('nos')
    up('nos')
    expect(score('nos')).toBe(14)
    // Deshacer saca la jugada (los 4 que quedaron de ella), no 1.
    const undo = screen.getByRole('button', {
      name: 'Deshacer jugada de Nosotros',
    })
    fireEvent.pointerDown(undo)
    fireEvent.pointerUp(undo)
    expect(score('nos')).toBe(10)
  })
})

describe('gestos del contador: convivencia', () => {
  it('los botones de sumar no activan además la hoja', () => {
    renderCounter()
    const add = screen.getByRole('button', { name: 'Sumar a Nosotros' })
    fireEvent.pointerDown(add)
    fireEvent.pointerUp(add)
    expect(score('nos')).toBe(1)
  })

  it('con un diálogo abierto la hoja no anota', () => {
    renderCounter()
    fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Instrucciones de uso' }),
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    tap('nos')
    expect(score('nos')).toBe(0)
  })

  it('al llegar al objetivo con toques pide confirmar el ganador', () => {
    renderCounter(10)
    for (let i = 0; i < 12; i += 1) {
      tap('ellos')
    }
    expect(score('ellos')).toBe(10)
    expect(
      screen.getByText(/el equipo ganador es “Ellos”/i),
    ).toBeInTheDocument()
  })

  it('muestra cuánto se acaba de anotar', () => {
    renderCounter()
    tap('nos')
    tap('nos')
    tap('nos')
    expect(screen.getByTestId('run-nos')).toHaveTextContent('+3')
  })

  it('quien solo mira (sin gestos) no puede cambiar el marcador', () => {
    const points = vi.fn((team: Team) => (team === 'nos' ? 4 : 2))
    render(<Counter counter={{ target: 30, started: true, points }} />)
    const sheet = screen.getByTestId('zone-nos')
    fireEvent.pointerDown(sheet, { pointerId: 1, clientX: 10, clientY: 10 })
    fireEvent.pointerUp(sheet, { pointerId: 1, clientX: 10, clientY: 10 })
    expect(sheet).not.toHaveAttribute('aria-label')
    expect(sheet.className).not.toMatch(/interactive/)
  })
})

describe('gestos del contador: menú abierto', () => {
  it('tocar la hoja con el menú abierto solo cierra el menú', () => {
    renderCounter()
    fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
    expect(
      screen.getByRole('button', { name: 'Instrucciones de uso' }),
    ).toBeInTheDocument()
    tap('nos')
    expect(score('nos')).toBe(0)
    expect(
      screen.queryByRole('button', { name: 'Instrucciones de uso' }),
    ).toBeNull()
  })
})

describe('hoja: malas y buenas', () => {
  it('cada mitad dice solo la parte en la que está su equipo', () => {
    renderCounter()
    expect(screen.getByTestId('phase-nos')).toHaveTextContent(/^Malas$/)
    for (let i = 0; i < 16; i += 1) {
      tap('nos')
    }
    expect(screen.getByTestId('phase-nos')).toHaveTextContent(/^Buenas$/)
    expect(screen.getByTestId('phase-ellos')).toHaveTextContent(/^Malas$/)
  })

  it('al pasar a buenas, solo la mitad de ese equipo arranca de nuevo desde arriba', () => {
    renderCounter()
    expect(zone('nos').dataset.offset).toBe('0')
    for (let i = 0; i < 16; i += 1) {
      tap('nos')
    }
    expect(Number(zone('nos').dataset.offset)).toBeGreaterThan(0)
    expect(zone('ellos').dataset.offset).toBe('0')
    // Al volver a malas (deshacer), vuelve a mostrar las malas.
    swipeDown('nos')
    up('nos')
    expect(zone('nos').dataset.offset).toBe('0')
  })

  it('la hoja no se puede mover a mano', () => {
    renderCounter()
    expect(screen.queryByTestId('sheet-scroller')).not.toBeInTheDocument()
  })

  it('a 20, toda la partida entra en la hoja: al pasar a buenas no se corre nada', () => {
    renderCounter()
    fireEvent.click(
      screen.getByRole('button', { name: /Partida a 30\. Cambiar/ }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Bajar puntuación máxima' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Listo' }))
    for (let i = 0; i < 11; i += 1) {
      tap('nos')
    }
    expect(screen.getByTestId('phase-nos')).toHaveTextContent(/^Buenas$/)
    expect(zone('nos').dataset.offset).toBe('0')
  })

  it('con la partida entera en la hoja, la línea de la mitad aparece al pasar a buenas', () => {
    renderCounter()
    fireEvent.click(
      screen.getByRole('button', { name: /Partida a 30\. Cambiar/ }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Bajar puntuación máxima' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Listo' }))
    for (let i = 0; i < 10; i += 1) {
      tap('nos')
    }
    expect(screen.queryByTestId('half-line')).not.toBeInTheDocument()
    tap('nos')
    expect(screen.getByTestId('half-line')).toBeInTheDocument()
  })

  it('con la hoja partida en dos no hay línea de la mitad', () => {
    renderCounter()
    for (let i = 0; i < 16; i += 1) {
      tap('nos')
    }
    expect(screen.getByTestId('phase-nos')).toHaveTextContent(/^Buenas$/)
    expect(screen.queryByTestId('half-line')).not.toBeInTheDocument()
  })

  it('tocar el objetivo del marcador abre el cambio de puntuación máxima', () => {
    renderCounter()
    fireEvent.click(
      screen.getByRole('button', { name: /Partida a 30\. Cambiar/ }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Subir puntuación máxima' }),
    )
    expect(
      screen.getByRole('button', { name: /Partida a 40\. Cambiar/ }),
    ).toBeInTheDocument()
    // Con el cambio abierto, tocar la hoja no anota.
    tap('nos')
    expect(score('nos')).toBe(0)
  })
})
