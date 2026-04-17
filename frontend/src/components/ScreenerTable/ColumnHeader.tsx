import { Tooltip } from '../common/Tooltip'
import { useScreenerStore } from '../../store/screenerStore'
import type { SortColumn } from '../../types'
import './ColumnHeader.css'

interface Props {
  col: SortColumn
  label: string
  tooltip: string
}

export function ColumnHeader({ col, label, tooltip }: Props) {
  const { sortColumn, sortDirection, setSort } = useScreenerStore()
  const active = sortColumn === col

  function handleClick() {
    if (!active) {
      setSort(col, 'desc')
    } else {
      setSort(col, sortDirection === 'desc' ? 'asc' : 'desc')
    }
  }

  return (
    <th className={`col-header ${active ? 'col-header--active' : ''}`} onClick={handleClick}>
      <span className="col-header-inner">
        {label}
        <span className="col-sort">
          {active ? (sortDirection === 'desc' ? ' ▼' : ' ▲') : ' ⇅'}
        </span>
        <Tooltip content={tooltip} />
      </span>
    </th>
  )
}
