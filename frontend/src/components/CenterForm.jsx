import { useState } from 'react'

const BLANK = {
    centerCode: '', name: '', type: 'GOVERNMENT', address: '', district: '', state: 'Himachal Pradesh',
    latitude: '', longitude: '', totalSeats: 100, computers: 100, labs: 2, seatsPerShift: 50, shiftsPerDay: 2,
    powerBackup: false, generator: false, cctv: false, biometric: false, ups: false, accessible: false,
    internetMbps: 100, status: 'ACTIVE', examName: '', examDate: '', slots: '', registeredCandidates: 0,
    occupancyPercent: 0, coordinatorName: '', coordinatorPhone: ''
}

export default function CenterForm({ mode, center, onClose, onSave }) {
    const [form, setForm] = useState(center ? { ...BLANK, ...center } : { ...BLANK })
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
    const num = (k, v) => set(k, v === '' ? null : Number(v))

    async function submit(e) {
        e.preventDefault()
        setBusy(true)
        setError('')
        try {
            await onSave(form)
        } catch (err) {
            setError(err.message || 'Save failed')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
                <h2>{mode === 'add' ? 'Add Exam Center' : 'Edit Exam Center'}</h2>
                <form onSubmit={submit}>
                    <div className="form-grid">
                        <Section title="Identity">
                            <Input label="Center Code" value={form.centerCode} onChange={v => set('centerCode', v)} required />
                            <Input label="Name" value={form.name} onChange={v => set('name', v)} required />
                            <Select label="Type" value={form.type} onChange={v => set('type', v)} options={['GOVERNMENT', 'PRIVATE']} />
                            <Select label="Status" value={form.status} onChange={v => set('status', v)} options={['ACTIVE', 'MAINTENANCE', 'INACTIVE']} />
                        </Section>
                        <Section title="Location">
                            <Input label="Address" value={form.address} onChange={v => set('address', v)} full />
                            <Input label="District" value={form.district} onChange={v => set('district', v)} required />
                            <Input label="State" value={form.state} onChange={v => set('state', v)} />
                            <Input label="Latitude" type="number" value={form.latitude} onChange={v => num('latitude', v)} />
                            <Input label="Longitude" type="number" value={form.longitude} onChange={v => num('longitude', v)} />
                        </Section>
                        <Section title="Capacity">
                            <Input label="Total Seats" type="number" value={form.totalSeats} onChange={v => num('totalSeats', v)} />
                            <Input label="Computers" type="number" value={form.computers} onChange={v => num('computers', v)} />
                            <Input label="Labs" type="number" value={form.labs} onChange={v => num('labs', v)} />
                            <Input label="Seats/Shift" type="number" value={form.seatsPerShift} onChange={v => num('seatsPerShift', v)} />
                            <Input label="Shifts/Day" type="number" value={form.shiftsPerDay} onChange={v => num('shiftsPerDay', v)} />
                            <Input label="Internet Mbps" type="number" value={form.internetMbps} onChange={v => num('internetMbps', v)} />
                        </Section>
                        <Section title="Exam Info">
                            <Input label="Exam Name" value={form.examName} onChange={v => set('examName', v)} full />
                            <Input label="Exam Date" type="date" value={form.examDate} onChange={v => set('examDate', v)} />
                            <Input label="Slots" value={form.slots} onChange={v => set('slots', v)} full />
                            <Input label="Registered" type="number" value={form.registeredCandidates} onChange={v => num('registeredCandidates', v)} />
                            <Input label="Occupancy %" type="number" value={form.occupancyPercent} onChange={v => num('occupancyPercent', v)} />
                        </Section>
                        <Section title="Facilities">
                            <Checkbox label="Power Backup" checked={form.powerBackup} onChange={v => set('powerBackup', v)} />
                            <Checkbox label="Generator" checked={form.generator} onChange={v => set('generator', v)} />
                            <Checkbox label="CCTV" checked={form.cctv} onChange={v => set('cctv', v)} />
                            <Checkbox label="Biometric" checked={form.biometric} onChange={v => set('biometric', v)} />
                            <Checkbox label="UPS" checked={form.ups} onChange={v => set('ups', v)} />
                            <Checkbox label="Accessible" checked={form.accessible} onChange={v => set('accessible', v)} />
                        </Section>
                        <Section title="Coordinator">
                            <Input label="Name" value={form.coordinatorName} onChange={v => set('coordinatorName', v)} />
                            <Input label="Phone" value={form.coordinatorPhone} onChange={v => set('coordinatorPhone', v)} />
                        </Section>
                    </div>
                    {error && <div className="form-error">{error}</div>}
                    <div className="modal-actions">
                        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={busy}>
                            {busy ? 'Saving…' : mode === 'add' ? 'Create Center' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

function Section({ title, children }) {
    return (
        <div className="form-section">
            <h4>{title}</h4>
            <div className="form-section-grid">{children}</div>
        </div>
    )
}
function Input({ label, value, onChange, type = 'text', required, full }) {
    return (
        <label className={`form-field ${full ? 'full' : ''}`}>
            <span>{label}{required ? ' *' : ''}</span>
            <input className="input" type={type} value={value ?? ''} onChange={e => onChange(e.target.value)} required={required} />
        </label>
    )
}
function Select({ label, value, onChange, options }) {
    return (
        <label className="form-field">
            <span>{label}</span>
            <select className="input" value={value ?? ''} onChange={e => onChange(e.target.value)}>
                {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
        </label>
    )
}
function Checkbox({ label, checked, onChange }) {
    return (
        <label className="form-check">
            <input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} />
            <span>{label}</span>
        </label>
    )
}