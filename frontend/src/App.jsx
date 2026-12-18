import { useEffect, useMemo, useState } from 'react'
import SummaryBar from './components/SummaryBar'
import Sidebar from './components/Sidebar'
import MapView from './components/MapView'
import AdminModal from './components/AdminModal'
import CenterForm from './components/CenterForm'
import { api, getToken, getAdminUser, setAuth, clearAuth } from './api'

export default function App() {
    const [centers, setCenters] = useState([])
    const [summary, setSummary] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedId, setSelectedId] = useState(null)
    const [showSize, setShowSize] = useState(true)
    const [filters, setFilters] = useState({ search: '', district: '', status: '', type: '', minSeats: '' })
    const [admin, setAdmin] = useState({ token: getToken(), user: getAdminUser() })
    const [showLogin, setShowLogin] = useState(false)
    const [showForm, setShowForm] = useState(null)

    async function reload() {
        try {
            setLoading(true)
            setError('')
            const [list, sum] = await Promise.all([api.getCenters(), api.getSummary()])
            setCenters(list)
            setSummary(sum)
        } catch (e) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { reload() }, [])

    const districts = useMemo(() => {
        const s = new Set(centers.map(c => c.district).filter(Boolean))
        return [...s].sort()
    }, [centers])

    const filteredCenters = useMemo(() => centers.filter(c => {
        if (filters.search) {
            const q = filters.search.toLowerCase()
            if (!c.name?.toLowerCase().includes(q) && !c.centerCode?.toLowerCase().includes(q)) return false
        }
        if (filters.district && c.district !== filters.district) return false
        if (filters.status && c.status !== filters.status) return false
        if (filters.type && c.type !== filters.type) return false
        if (filters.minSeats && (c.totalSeats || 0) < Number(filters.minSeats)) return false
        return true
    }), [centers, filters])

    async function handleLogin(username, password) {
        const res = await api.login(username, password)
        setAuth(res.token, res.username)
        setAdmin({ token: res.token, user: res.username })
        setShowLogin(false)
    }

    function handleLogout() {
        clearAuth()
        setAdmin({ token: null, user: null })
    }

    async function handleSave(center) {
        try {
            if (showForm.mode === 'add') await api.createCenter(center)
            else await api.updateCenter(showForm.center.id, center)
            setShowForm(null)
            await reload()
        } catch (e) {
            if (e.message.includes('Unauthorized')) handleLogout()
            throw e
        }
    }

    async function handleDelete(center) {
        if (!confirm(`Delete "${center.name}"?`)) return
        try {
            await api.deleteCenter(center.id)
            if (selectedId === center.id) setSelectedId(null)
            await reload()
        } catch (e) {
            alert('Delete failed: ' + e.message)
            if (e.message.includes('Unauthorized')) handleLogout()
        }
    }

    function exportCSV() {
        const cols = ['centerCode', 'name', 'type', 'district', 'state', 'totalSeats', 'computers', 'labs',
            'seatsPerShift', 'shiftsPerDay', 'status', 'examName', 'examDate', 'registeredCandidates',
            'occupancyPercent', 'coordinatorName', 'coordinatorPhone']
        const rows = filteredCenters.map(c => cols.map(k => {
            const s = String(c[k] ?? '').replace(/"/g, '""')
            return /[",\n]/.test(s) ? `"${s}"` : s
        }).join(','))
        const csv = [cols.join(','), ...rows].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `hp-exam-centers-${new Date().toISOString().slice(0, 10)}.csv`
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="app">
            <SummaryBar
                summary={summary}
                admin={admin}
                onLoginClick={() => setShowLogin(true)}
                onLogout={handleLogout}
                onAddCenter={() => setShowForm({ mode: 'add', center: null })}
                onExport={exportCSV}
            />
            <div className="main">
                <Sidebar
                    centers={filteredCenters}
                    filters={filters}
                    setFilters={setFilters}
                    districts={districts}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    isAdmin={!!admin.token}
                    onEdit={(c) => setShowForm({ mode: 'edit', center: c })}
                    onDelete={handleDelete}
                    loading={loading}
                />
                <MapView
                    centers={filteredCenters}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    isAdmin={!!admin.token}
                    onEdit={(c) => setShowForm({ mode: 'edit', center: c })}
                    onDelete={handleDelete}
                    showSize={showSize}
                    setShowSize={setShowSize}
                />
            </div>
            {error && <div className="error-toast">{error}</div>}
            {showLogin && <AdminModal onClose={() => setShowLogin(false)} onLogin={handleLogin} />}
            {showForm && (
                <CenterForm
                    mode={showForm.mode}
                    center={showForm.center}
                    onClose={() => setShowForm(null)}
                    onSave={handleSave}
                />
            )}
        </div>
    )
}