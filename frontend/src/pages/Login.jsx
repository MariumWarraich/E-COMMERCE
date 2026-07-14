import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const user = await login(form.email, form.password)
      navigate(['admin', 'superadmin'].includes(user.role) ? '/admin' : (location.state?.from || '/'))
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-2">Welcome back</h1>
      <p className="text-mute text-sm mb-8">Sign in to your Axorvian account.</p>

      {error && <div className="bg-coral/10 text-coral-dark text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pine/30" />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pine/30" />
        </div>
        <div className="text-right">
          <Link to="/forgot-password" className="text-xs text-pine hover:underline">Forgot password?</Link>
        </div>
        <button disabled={loading} className="w-full bg-ink text-white rounded-full py-2.5 text-sm hover:bg-pine transition-colors disabled:opacity-50">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-sm text-mute mt-6">
        New here? <Link to="/register" className="text-pine hover:underline">Create an account</Link>
      </p>

      <div className="mt-10 text-xs text-mute border border-line rounded-lg p-4">
        <div className="font-medium mb-1">Demo accounts</div>
        <div>Admin — admin@axorvian.com / Admin@123</div>
        <div>Shopper — user@axorvian.com / User@123</div>
      </div>
    </div>
  )
}
