import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [devToken, setDevToken] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      setSent(true)
      if (res.data.data?.resetToken) setDevToken(res.data.data.resetToken)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-2">Reset your password</h1>
      <p className="text-mute text-sm mb-8">We'll generate a secure reset link for your account.</p>

      {sent ? (
        <div className="border border-line rounded-lg p-4 text-sm">
          <p className="mb-3">If that email exists, a reset link has been generated.</p>
          {devToken && (
            <>
              <p className="text-xs text-mute mb-2">Demo mode (no email server configured) — use this link directly:</p>
              <button
                onClick={() => navigate(`/reset-password/${devToken}`)}
                className="text-pine underline text-xs break-all text-left"
              >
                Continue to reset password →
              </button>
            </>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pine/30" />
          </div>
          <button disabled={loading} className="w-full bg-ink text-white rounded-full py-2.5 text-sm hover:bg-pine transition-colors disabled:opacity-50">
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="text-sm text-mute mt-6"><Link to="/login" className="text-pine hover:underline">Back to sign in</Link></p>
    </div>
  )
}
