import { TallyMark } from './TallyMark'
import { useJustDrawn } from './useJustDrawn'
import { slotPosition, type SheetLayout } from './sheetLayout'
import styles from './ScoreMarks.module.css'

// Qué parte del alto de su lugar ocupa cada cuadrado.
export const MARK_SIZE = 0.78

interface ScoreMarksProps {
  points: number
  layout: SheetLayout
}

export function ScoreMarks({ points, layout }: ScoreMarksProps) {
  const justDrawn = useJustDrawn(points)
  const fullMarks = Math.floor(points / 5)
  const partial = points % 5

  const filled: number[] = []
  for (let i = 0; i < fullMarks; i += 1) {
    filled.push(5)
  }
  if (partial > 0) {
    filled.push(partial)
  }

  // El cuadrado ocupa casi todo su lugar y se apoya sobre el renglón de abajo.
  const mark = layout.block * MARK_SIZE

  return (
    <div className={styles.marks} aria-hidden="true">
      {filled.map((segments, index) => {
        const { top, column } = slotPosition(layout, index)
        return (
          <div
            key={index}
            className={styles.block}
            data-column={column}
            style={{
              top: top + layout.block - mark,
              width: mark,
              height: mark,
              left:
                layout.columns === 2
                  ? `calc(${column === 0 ? 25 : 75}% - ${mark / 2}px)`
                  : `calc(50% - ${mark / 2}px)`,
            }}
          >
            <TallyMark
              filled={segments}
              drawing={
                justDrawn !== null && index === Math.floor((justDrawn - 1) / 5)
                  ? (justDrawn - 1) % 5
                  : null
              }
            />
          </div>
        )
      })}
    </div>
  )
}
