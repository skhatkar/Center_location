import { useState } from 'react'

export default function AdminModal({ onClose, onLogin }) {
    const [username, setUsername] = useState('superadmin')
    const [password, setPassword] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function submit(e) {
        e.preventDefault()
        setBusy(true)
        setError('')
        try {
            await onLogin(username, password)
        } catch (err) {
            setError(err.message || 'Login failed')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <h2>Admin Login</h2>
                <p className="modal-sub">Sign in to add, edit, or delete exam centers.</p>
                <form onSubmit={submit}>
                    <label>Username
                        <input className="input" value={username} onChange={e => setUsername(e.target.value)} autoFocus required />
                    </label>
                    <label>Password
                        <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                    </label>
                    {error && <div className="form-error">{error}</div>}
                    <div className="modal-actions">
                        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={busy}>
                            {busy ? 'Signing in…' : 'Sign In'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}