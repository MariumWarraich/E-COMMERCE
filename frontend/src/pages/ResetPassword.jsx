import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

export default function ResetPassword() {
  const { token } = useParams()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    setLoading(true)
    try {
      await api.post(`/auth/reset-password/${token}`, { password })
      setDone(true)
      setTimeout(() => navigate('/login'), 1800)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-2">Set a new password</h1>
      <p className="text-mute text-sm mb-8">Choose a new password for your account.</p>

      {done ? (
        <div className="bg-pine-light text-pine-dark text-sm rounded-lg px-4 py-3">Password updated — redirecting to sign in…</div>
      ) : (
        <>
          {error && <div className="bg-coral/10 text-coral-dark text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1">New password</label>
              <input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pine/30" />
            </div>
            <div>
              <label className="block text-sm mb-1">Confirm password</label>
              <input required minLength={6} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
                className="w-full border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pine/30" />
            </div>
            <button disabled={loading} className="w-full bg-ink text-white rounded-full py-2.5 text-sm hover:bg-pine transition-colors disabled:opacity-50">
              {loading ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </>
      )}
      <p className="text-sm text-mute mt-6"><Link to="/login" className="text-pine hover:underline">Back to sign in</Link></p>
    </div>
  )
}
