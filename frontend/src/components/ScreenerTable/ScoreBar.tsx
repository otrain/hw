import './ScoreBar.css'

interface Props {
  score: number
}

export function ScoreBar({ score }: Props) {
  const color = score >= 70 ? 'green' : score >= 40 ? 'yellow' : 'red'
  return (
    <div className="score-bar-wrap">
      <div className={`score-bar-fill score-bar--${color}`} style={{ width: `${score}%` }} />
      <span className="score-bar-label">{score.toFixed(0)}</span>
    </div>
  )
}
