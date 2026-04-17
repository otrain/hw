import { useScreenerStore } from '../../store/screenerStore'
import './FilterBar.css'

export function FilterBar() {
  const { filters, setFilters } = useScreenerStore()

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label>Min IV Rank</label>
        <input
          type="range" min={0} max={100} step={1}
          value={filters.minIVR}
          onChange={(e) => setFilters({ minIVR: +e.target.value })}
        />
        <span>{filters.minIVR}</span>
      </div>
      <div className="filter-group">
        <label>Min Score</label>
        <input
          type="range" min={0} max={100} step={1}
          value={filters.minScore}
          onChange={(e) => setFilters({ minScore: +e.target.value })}
        />
        <span>{filters.minScore}</span>
      </div>
      <div className="filter-group">
        <label>Max Price ($)</label>
        <input
          type="number" min={1} max={100000} step={10}
          value={filters.maxPrice}
          onChange={(e) => setFilters({ maxPrice: +e.target.value })}
        />
      </div>
      <div className="filter-group">
        <label>Min Open Interest</label>
        <input
          type="number" min={0} max={100000} step={50}
          value={filters.minOI}
          onChange={(e) => setFilters({ minOI: +e.target.value })}
        />
      </div>
    </div>
  )
}
