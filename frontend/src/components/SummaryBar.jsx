export default function SummaryBar({ summary, admin, onLoginClick, onLogout, onAddCenter, onExport }) {
    return (
        <header className="summary-bar">
            <div className="brand">
                <span className="brand-icon">📍</span>
                <div>
                    <div className="brand-title">HP Exam Center Monitoring</div>
                    <div className="brand-subtitle">Himachal Pradesh · Live Dashboard</div>
                </div>
            </div>
            <div className="stats">
                <Stat label="Centers" value={summary?.totalCenters ?? '—'} />
                <Stat label="Total Seats" value={summary?.totalSeats?.toLocaleString() ?? '—'} />
                <Stat label="Active" value={summary?.activeCount ?? '—'} accent="success" />
                <Stat label="Maintenance" value={summary?.maintenanceCount ?? '—'} accent="warning" />
                <Stat label="Registered" value={summary?.totalRegisteredCandidates?.toLocaleString() ?? '—'} />
                <Stat label="Avg Occupancy" value={(summary?.avgOccupancyPercent ?? '—') + '%'} />
            </div>
            <div className="actions">
                <button className="btn-ghost" onClick={onExport} title="Export CSV">⬇ Export</button>
                {admin.token ? (
                    <>
                        <button className="btn-primary" onClick={onAddCenter}>+ Add Center</button>
                        <span className="admin-user">👤 {admin.user}</span>
                        <button className="btn-ghost" onClick={onLogout}>Logout</button>
                    </>
                ) : (
                    <button className="btn-primary" onClick={onLoginClick}>🔒 Admin</button>
                )}
            </div>
        </header>
    )
}

function Stat({ label, value, accent }) {
    return (
        <div className={`stat ${accent ? 'stat-' + accent : ''}`}>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
        </div>
    )
}