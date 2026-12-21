import type { ReactNode } from 'react'

// Iconos de la app: todos dibujados sobre la misma grilla de 24 × 24, con el
// mismo trazo (1,75), puntas y uniones redondeadas y sin rellenos. Así tienen el
// mismo peso que la letra y se ven como una familia, al lado de los textos y
// sobre el papel o la tinta (toman el color del texto: currentColor).

interface IconProps {
  size?: number
}

const STROKE = 1.75

function Icon({
  size,
  strokeWidth = STROKE,
  children,
}: {
  size: number
  strokeWidth?: number
  children: ReactNode
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function GroupPlusIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M3.5 19.5c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" />
      <path d="M18 8v6M15 11h6" />
    </Icon>
  )
}

export function BackIcon({ size = 24 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M15 5.5 8.5 12l6.5 6.5" />
    </Icon>
  )
}

export function PersonIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 20c.8-3.6 3.7-6 7.25-6s6.45 2.4 7.25 6" />
    </Icon>
  )
}

export function MenuIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  )
}

export function PeopleIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M3.5 19.5c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" />
      <path d="M15.5 5.6a3.25 3.25 0 0 1 0 5.8" />
      <path d="M17.5 14.9c1.6.7 2.7 2.4 3 4.6" />
    </Icon>
  )
}

export function ChartIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M4 20h16" />
      <path d="M7 16.5v-4M12 16.5V7M17 16.5v-7" />
    </Icon>
  )
}

// Silueta de los integrantes sin foto (se usa dentro del avatar).
export function AvatarSilhouette({ size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" />
    </svg>
  )
}

export function PauseIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.25}>
      <path d="M9 6v12M15 6v12" />
    </Icon>
  )
}

export function PlayIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M8 5.5v13l10-6.5z" />
    </Icon>
  )
}

export function ShareIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" />
      <path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13" />
    </Icon>
  )
}

export function DownloadIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5" />
      <path d="M5 17.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1.5" />
    </Icon>
  )
}

// Medalla del ranking (1º, 2º y 3º): en tinta, con el número de puesto adentro
// lo pone quien la usa. Los tres puestos se distinguen por el número, no por el
// color (la app no usa colores de acento).
export function TrophyIcon({
  place,
  size = 22,
}: {
  place: 1 | 2 | 3
  size?: number
}) {
  const fill = {
    1: 'var(--trophy-gold)',
    2: 'var(--trophy-silver)',
    3: 'var(--trophy-bronze)',
  }[place]
  return (
    <Icon size={size} strokeWidth={1.5}>
      <path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z" style={{ fill }} />
      <path d="M7.5 6H5v1.5A2.5 2.5 0 0 0 7.5 10M16.5 6H19v1.5a2.5 2.5 0 0 1-2.5 2.5" />
      <path d="M12 13.5V17M8.5 20h7" />
      <path d="M10 17h4v3h-4z" style={{ fill }} />
    </Icon>
  )
}

export function DotsIcon({ size = 22 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="5.5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="18.5" cy="12" r="1.6" />
    </svg>
  )
}

export function ChevronRightIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
    </Icon>
  )
}

export function CloseIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  )
}

export function SearchIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="m15.5 15.5 4.75 4.75" />
    </Icon>
  )
}

export function CloudOffIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M8.5 6.6A6 6 0 0 1 17.6 10a4 4 0 0 1 2.3 6.9" />
      <path d="M16 19H7a4.5 4.5 0 0 1-1-8.9" />
      <path d="M3.5 3.5l17 17" />
    </Icon>
  )
}

export function UserPlusIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <circle cx="9.5" cy="8.5" r="3.5" />
      <path d="M3.5 19.5c.7-3.3 3-5.5 6-5.5s5.3 2.2 6 5.5" />
      <path d="M18.5 8v6M15.5 11h6" />
    </Icon>
  )
}

export function PlusIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function MinusIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M5 12h14" />
    </Icon>
  )
}

export function PencilIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M14.5 5.5 18.5 9.5" />
      <path d="M4.5 19.5 5.5 15 16 4.5a1.4 1.4 0 0 1 2 0l1.5 1.5a1.4 1.4 0 0 1 0 2L9 18.5z" />
    </Icon>
  )
}

export function ShieldIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </Icon>
  )
}

export function LoginIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M13.5 4H18a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 18 20h-4.5" />
      <path d="M4 12h10.5M10.5 8l4 4-4 4" />
    </Icon>
  )
}

export function ExitIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M10.5 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h4.5" />
      <path d="M9.5 12H20M16 8l4 4-4 4" />
    </Icon>
  )
}

// Deshacer: una flecha que vuelve sobre sí misma, dibujada como un trazo de
// pluma (un arco limpio y una punta abierta).
export function UndoIcon({ size = 24 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M9 14 4.5 9.5 9 5" />
      <path d="M4.5 9.5h9.75a5 5 0 0 1 0 10H11" />
    </Icon>
  )
}

export function HistoryIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 4v3.5H8" />
      <path d="M12 8v4.25l2.75 1.75" />
    </Icon>
  )
}

// Ayuda: un signo de pregunta dentro de un círculo.
export function HelpIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.4a2.5 2.5 0 0 1 4.85.85c0 1.7-2.45 2.2-2.45 3.6" />
      <path d="M12 16.9v.1" strokeWidth={2.25} />
    </Icon>
  )
}

// Objetivo (puntos para ganar): una bandera de llegada.
export function FlagIcon({ size = 22 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M5.5 21V4" />
      <path d="M5.5 4.5h11l-2.5 4 2.5 4h-11" />
    </Icon>
  )
}
