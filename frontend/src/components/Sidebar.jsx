import { useEffect } from 'react'
import { occupancyColor } from '../utils'

export default function Sidebar({ centers, filters, setFilters, districts, selectedId, onSelect, isAdmin, onEdit, onDelete, loading }) {
    useEffect(() => {
        if (!selectedId) return
        const el = document.querySelector(`[data-center-id="${selectedId}"]`)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, [selectedId])

    return (
        <aside className="sidebar">
            <div className="filters">
                <input
                    className="input"
                    placeholder="🔍 Search name or code…"
                    value={filters.search}
                    onChange={e => setFilters({ ...filters, search: e.target.value })}
                />
                <div className="filter-row">
                    <select className="input" value={filters.district} onChange={e => setFilters({ ...filters, district: e.target.value })}>
                        <option value="">All districts</option>
                        {districts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select className="input" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                        <option value="">All status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="MAINTENANCE">Maintenance</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
                <div className="filter-row">
                    <select className="input" value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
                        <option value="">All types</option>
                        <option value="GOVERNMENT">Government</option>
                        <option value="PRIVATE">Private</option>
                    </select>
                    <input
                        className="input"
                        type="number"
                        placeholder="Min seats"
                        min="0"
                        value={filters.minSeats}
                        onChange={e => setFilters({ ...filters, minSeats: e.target.value })}
                    />
                </div>
            </div>

            <div className="results-count">
                {loading ? 'Loading…' : `${centers.length} center${centers.length === 1 ? '' : 's'}`}
            </div>

            <div className="center-list">
                {centers.length === 0 && !loading && <div className="empty">No centers match your filters.</div>}
                {centers.map(c => {
                    const color = occupancyColor(c)
                    const active = c.id === selectedId
                    return (
                        <div
                            key={c.id}
                            data-center-id={c.id}
                            className={`center-card ${active ? 'active' : ''}`}
                            onClick={() => onSelect(c.id)}
                        >
                            <div className="card-head">
                                <span className="card-code">{c.centerCode}</span>
                                <span className="card-status" style={{ background: color }}>{c.status}</span>
                            </div>
                            <div className="card-name">{c.name}</div>
                            <div className="card-meta">
                                <span>📍 {c.district}</span>
                                <span>💺 {c.totalSeats}</span>
                                <span>🏛 {c.type === 'GOVERNMENT' ? 'Govt' : 'Pvt'}</span>
                            </div>
                            <div className="card-occ">
                                <div className="occ-bar">
                                    <div className="occ-fill" style={{ width: `${c.occupancyPercent || 0}%`, background: color }} />
                                </div>
                                <span>{c.occupancyPercent || 0}%</span>
                            </div>
                            {isAdmin && (
                                <div className="card-admin" onClick={e => e.stopPropagation()}>
                                    <button onClick={() => onEdit(c)}>✎ Edit</button>
                                    <button className="danger" onClick={() => onDelete(c)}>🗑 Delete</button>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </aside>
    )
}