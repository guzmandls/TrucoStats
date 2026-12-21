import { TallyMark } from './TallyMark'
import { useJustDrawn } from './useJustDrawn'
import { slotPosition, type SheetLayout } from './sheetLayout'
import styles from './ScoreMarks.module.css'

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

  const mark = (layout.block * 2) / 3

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
              top: top + layout.block / 3,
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
