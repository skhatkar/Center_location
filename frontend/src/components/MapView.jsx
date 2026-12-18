import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { occupancyColor } from '../utils'

function FlyTo({ selectedId, centers }) {
    const map = useMap()
    useEffect(() => {
        if (!selectedId) return
        const c = centers.find(x => x.id === selectedId)
        if (c?.latitude && c?.longitude) {
            map.flyTo([c.latitude, c.longitude], Math.max(map.getZoom(), 10), { duration: 0.8 })
        }
    }, [selectedId, centers, map])
    return null
}

export default function MapView({ centers, selectedId, onSelect, isAdmin, onEdit, onDelete, showSize, setShowSize }) {
    return (
        <div className="map-wrap">
            <MapContainer center={[31.5, 77.0]} zoom={8} className="map" scrollWheelZoom>
                <TileLayer
                    attribution='&copy; OpenStreetMap &copy; CARTO'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                />
                <FlyTo selectedId={selectedId} centers={centers} />
                {centers.map(c => {
                    if (!c.latitude || !c.longitude) return null
                    const baseR = Math.max(6, Math.sqrt(c.totalSeats || 100) * 0.9)
                    const radius = showSize ? baseR : 7
                    const color = occupancyColor(c)
                    const selected = c.id === selectedId
                    return (
                        <CircleMarker
                            key={c.id}
                            center={[c.latitude, c.longitude]}
                            radius={radius}
                            pathOptions={{
                                color: selected ? '#2563eb' : color,
                                weight: selected ? 3 : 2,
                                fillColor: color,
                                fillOpacity: selected ? 0.85 : 0.65
                            }}
                            eventHandlers={{ click: () => onSelect(c.id) }}
                        >
                            <Popup>
                                <div className="popup">
                                    <div className="popup-head">
                                        <strong>{c.name}</strong>
                                        <span className="popup-code">{c.centerCode}</span>
                                    </div>
                                    <div className="popup-status">
                                        <span className="badge" style={{ background: color }}>{c.status}</span>
                                        <span className="badge badge-type">{c.type}</span>
                                    </div>
                                    <div className="popup-grid">
                                        <Field label="District" value={c.district} />
                                        <Field label="Address" value={c.address} full />
                                        <Field label="Total Seats" value={c.totalSeats} />
                                        <Field label="Computers" value={c.computers} />
                                        <Field label="Labs" value={c.labs} />
                                        <Field label="Seats/Shift" value={c.seatsPerShift} />
                                        <Field label="Shifts/Day" value={c.shiftsPerDay} />
                                        <Field label="Internet" value={c.internetMbps ? c.internetMbps + ' Mbps' : '—'} />
                                        <Field label="Exam" value={c.examName} full />
                                        <Field label="Date" value={c.examDate} />
                                        <Field label="Slots" value={c.slots} full />
                                        <Field label="Registered" value={c.registeredCandidates} />
                                        <Field label="Occupancy" value={(c.occupancyPercent || 0) + '%'} />
                                        <Field label="Coordinator" value={c.coordinatorName} />
                                        <Field label="Phone" value={c.coordinatorPhone} />
                                    </div>
                                    <div className="popup-facilities">
                                        {c.powerBackup && <span>⚡ Power</span>}
                                        {c.generator && <span>🔋 Generator</span>}
                                        {c.cctv && <span>📹 CCTV</span>}
                                        {c.biometric && <span>🔒 Biometric</span>}
                                        {c.ups && <span>🔌 UPS</span>}
                                        {c.accessible && <span>♿ Accessible</span>}
                                    </div>
                                    {isAdmin && (
                                        <div className="popup-admin">
                                            <button onClick={() => onEdit(c)}>✎ Edit</button>
                                            <button className="danger" onClick={() => onDelete(c)}>🗑 Delete</button>
                                        </div>
                                    )}
                                </div>
                            </Popup>
                        </CircleMarker>
                    )
                })}
            </MapContainer>
            <div className="map-legend">
                <div className="legend-title">Occupancy</div>
                <div className="legend-item"><span style={{ background: '#10b981' }} /> &lt; 50%</div>
                <div className="legend-item"><span style={{ background: '#f59e0b' }} /> 50–80%</div>
                <div className="legend-item"><span style={{ background: '#ef4444' }} /> &gt; 80%</div>
                <div className="legend-item"><span style={{ background: '#94a3b8' }} /> Inactive</div>
                <hr />
                <label className="legend-toggle">
                    <input type="checkbox" checked={showSize} onChange={e => setShowSize(e.target.checked)} />
                    Size by seats
                </label>
            </div>
        </div>
    )
}

function Field({ label, value, full }) {
    return (
        <div className={`field ${full ? 'field-full' : ''}`}>
            <div className="field-label">{label}</div>
            <div className="field-value">{value ?? '—'}</div>
        </div>
    )
}