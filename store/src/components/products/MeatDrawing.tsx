import styles from './ProductImage.module.css'

/** Stands in for a photo, in the shape of the cut. */
export function MeatDrawing({ cut }: { cut: string }) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" className={styles.drawing}>
      <ellipse cx="100" cy="128" rx="72" ry="8" fill="#2b1512" opacity="0.08" />
      {drawingOf(cut)}
    </svg>
  )
}

function drawingOf(cut: string) {
  if (cut.includes('مفروم')) return <Mince />
  if (cut.includes('مكعبات') || cut.includes('كباب')) return <Cubes />
  if (cut.includes('شرايح')) return <Slices />
  return <Steak />
}

function Steak() {
  return (
    <>
      <path
        d="M42 88c-8-30 14-58 52-60 40-2 70 16 72 46 1 26-20 46-52 48-18 1-26-8-40-10-16-2-28-8-32-24Z"
        fill="#f4d9cb"
      />
      <path
        d="M51 86c-6-25 13-48 45-50 35-2 60 13 61 38 1 21-17 38-44 40-15 1-22-7-35-9-14-2-24-7-27-19Z"
        fill="#b5312c"
      />
      <path
        d="M70 62c12-10 26-12 40-8M66 80c16-8 30-6 42 2s24 6 34-2M84 98c10-4 20-2 30 2M122 56c8 2 14 6 18 12"
        fill="none"
        stroke="#f1c4b4"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  )
}

const MINCE = [
  [62, 108], [84, 112], [106, 112], [128, 110], [146, 104], [72, 92], [94, 94], [116, 94], [136, 90],
  [84, 76], [106, 76], [124, 76], [96, 60], [113, 60], [104, 47],
] as const

function Mince() {
  return MINCE.map(([x, y], index) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="14" fill={index % 3 ? '#b5312c' : '#c64a41'} />
      <path d={`M${x - 7} ${y - 3}q7 -7 14 0`} fill="none" stroke="#eab3a4" strokeWidth="3" strokeLinecap="round" />
    </g>
  ))
}

const CUBES = [
  [44, 82], [86, 88], [128, 80], [64, 48], [106, 44],
] as const

function Cubes() {
  return CUBES.map(([x, y], index) => (
    <g key={`${x}-${y}`} transform={`rotate(${index % 2 ? 7 : -6} ${x + 18} ${y + 18})`}>
      <rect x={x} y={y} width="38" height="36" rx="8" fill={index % 2 ? '#c64a41' : '#b5312c'} />
      <path d={`M${x + 8} ${y + 12}q10 -6 22 0M${x + 8} ${y + 24}q10 5 20 0`} fill="none" stroke="#f1c4b4" strokeWidth="3" strokeLinecap="round" />
    </g>
  ))
}

function Slices() {
  return [38, 62, 86, 110].map((x, index) => (
    <g key={x}>
      <path d={`M${x} 112C${x - 6} 78 ${x + 18} 42 ${x + 46} 34c10 -2 14 8 8 16C${x + 38} 70 ${x + 30} 92 ${x + 24} 114c-4 10 -22 10 -24 -2Z`} fill="#f4d9cb" />
      <path d={`M${x + 5} 109C${x} 80 ${x + 20} 50 ${x + 44} 40c6 -1 7 4 3 9C${x + 32} 68 ${x + 24} 90 ${x + 19} 111c-3 6 -13 6 -14 -2Z`} fill={index % 2 ? '#c64a41' : '#b5312c'} />
    </g>
  ))
}
