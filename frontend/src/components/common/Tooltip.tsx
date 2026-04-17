import { useState } from 'react'
import './Tooltip.css'

interface Props {
  content: string
  children?: React.ReactNode
}

export function Tooltip({ content, children }: Props) {
  const [visible, setVisible] = useState(false)
  return (
    <span
      className="tooltip-wrap"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children ?? <span className="tooltip-icon">?</span>}
      {visible && <div className="tooltip-box">{content}</div>}
    </span>
  )
}
