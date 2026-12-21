import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { GameContext } from './gameContext'
import { CounterScreen } from './CounterScreen'

const groupContext: GameContext = {
  type: 'group',
  groupId: 'g1',
  modality: '2v2',
  teams: {
    nos: [
      { id: 'p1', name: 'Juan' },
      { id: 'p2', name: 'Pedro' },
    ],
    ellos: [
      { id: 'p3', name: 'Luis' },
      { id: 'p4', name: 'Ana' },
    ],
  },
}

function renderCounter(context?: GameContext) {
  return render(
    <MemoryRouter
      initialEntries={[
        {
          pathname: '/partida',
          state: context ? { gameContext: context } : null,
        },
      ]}
    >
      <CounterScreen />
    </MemoryRouter>,
  )
}

function pressButton(label: string) {
  const button = screen.getByRole('button', { name: label })
  fireEvent.pointerDown(button)
  fireEvent.pointerUp(button)
}

describe('CounterScreen', () => {
  it('suma un punto a Nosotros al tocar N', () => {
    renderCounter()
    expect(screen.getByTestId('score-nos')).toHaveTextContent('0')
    pressButton('Sumar a Nosotros')
    expect(screen.getByTestId('score-nos')).toHaveTextContent('1')
  })

  it('mantiene marcadores independientes por equipo', () => {
    renderCounter()
    pressButton('Sumar a Nosotros')
    pressButton('Sumar a Ellos')
    pressButton('Sumar a Ellos')
    expect(screen.getByTestId('score-nos')).toHaveTextContent('1')
    expect(screen.getByTestId('score-ellos')).toHaveTextContent('2')
  })

  it('deshace un punto del equipo', () => {
    renderCounter()
    pressButton('Sumar a Nosotros')
    pressButton('Sumar a Nosotros')
    pressButton('Deshacer jugada de Nosotros')
    expect(screen.getByTestId('score-nos')).toHaveTextContent('1')
  })

  it('abre el menú con las mismas opciones que el inicio', () => {
    renderCounter()
    fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
    expect(
      screen.getByRole('link', { name: 'Crear grupo' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver perfil' })).toBeInTheDocument()
  })

  it('permite cambiar la puntuación máxima antes de empezar', () => {
    renderCounter()
    fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Subir puntuación máxima' }),
    )
    expect(screen.getByTestId('objective-value')).toHaveTextContent('35')
  })

  it('permite cambiar la puntuación máxima con la partida empezada', () => {
    renderCounter()
    pressButton('Sumar a Nosotros')
    fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Subir puntuación máxima' }),
    )
    expect(screen.getByTestId('objective-value')).toHaveTextContent('35')
  })

  it('no permite bajar la puntuación máxima por debajo del puntaje logrado', () => {
    renderCounter()
    for (let i = 0; i < 25; i += 1) {
      pressButton('Sumar a Nosotros')
    }
    fireEvent.click(screen.getByRole('button', { name: 'Menú' }))
    expect(
      screen.getByRole('button', { name: 'Bajar puntuación máxima' }),
    ).toBeDisabled()
  })

  it('pide confirmar el ganador al alcanzar el objetivo', () => {
    renderCounter()
    for (let i = 0; i < 30; i += 1) {
      pressButton('Sumar a Nosotros')
    }
    expect(screen.getByText(/el equipo ganador es/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^sí$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^no$/i })).toBeInTheDocument()
  })

  it('no permite sumar al perdedor con el aviso de confirmación', () => {
    renderCounter()
    for (let i = 0; i < 30; i += 1) {
      pressButton('Sumar a Nosotros')
    }
    pressButton('Sumar a Ellos')
    expect(screen.getByTestId('score-ellos')).toHaveTextContent('0')
  })

  it('el botón No descuenta el punto de la victoria y quita el aviso', () => {
    renderCounter()
    for (let i = 0; i < 30; i += 1) {
      pressButton('Sumar a Nosotros')
    }
    fireEvent.click(screen.getByRole('button', { name: /^no$/i }))
    expect(screen.getByTestId('score-nos')).toHaveTextContent('29')
    expect(screen.queryByText(/el equipo ganador es/i)).not.toBeInTheDocument()
  })

  it('confirmar inicia una partida nueva', () => {
    renderCounter()
    for (let i = 0; i < 30; i += 1) {
      pressButton('Sumar a Nosotros')
    }
    fireEvent.click(screen.getByRole('button', { name: /^sí$/i }))
    expect(screen.getByTestId('score-nos')).toHaveTextContent('0')
    expect(screen.getByTestId('score-ellos')).toHaveTextContent('0')
  })
})

describe('CounterScreen - etiquetas de equipos', () => {
  it('usa Nosotros y Ellos en una partida rápida', () => {
    renderCounter()
    expect(
      screen.getByRole('heading', { name: 'Nosotros' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ellos' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Deshacer jugada de Nosotros' }),
    ).toBeInTheDocument()
  })

  it('usa Nosotros y Ellos también en una partida de grupo', () => {
    renderCounter(groupContext)
    expect(
      screen.getByRole('heading', { name: 'Nosotros' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ellos' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Deshacer jugada de Nosotros' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Deshacer jugada de Ellos' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Juan/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Pedro/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Luis/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Ana/)).not.toBeInTheDocument()
  })

  it('pregunta por Nosotros al confirmar el ganador', () => {
    renderCounter(groupContext)
    for (let i = 0; i < 30; i += 1) {
      pressButton('Sumar a Nosotros')
    }
    expect(
      screen.getByText(/el equipo ganador es “Nosotros”/i),
    ).toBeInTheDocument()
  })
})
