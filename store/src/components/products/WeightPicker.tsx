import { formatWeight, STEP_GRAMS } from '../../lib/weight.ts'
import styles from './WeightPicker.module.css'

type Props = { label: string; weightGrams: number; maxGrams: number; onWeightChange: (grams: number) => void }

export function WeightPicker({ label, weightGrams, maxGrams, onWeightChange }: Props) {
  return (
    <fieldset aria-label={label} className={styles.picker}>
      <button
        type="button"
        aria-label="زود ربع كيلو"
        disabled={weightGrams + STEP_GRAMS > maxGrams}
        onClick={() => onWeightChange(weightGrams + STEP_GRAMS)}
        className={styles.step}
      >
        +
      </button>
      <output className={styles.weight}>{formatWeight(weightGrams)}</output>
      <button
        type="button"
        aria-label="قلل ربع كيلو"
        disabled={weightGrams <= STEP_GRAMS}
        onClick={() => onWeightChange(weightGrams - STEP_GRAMS)}
        className={styles.step}
      >
        −
      </button>
    </fieldset>
  )
}
