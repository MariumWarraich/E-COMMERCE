import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('axorvian_token')
    if (!token) { setLoading(false); return }
    api.get('/auth/me')
      .then((res) => setUser(res.data.data))
      .catch(() => localStorage.removeItem('axorvian_token'))
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('axorvian_token', res.data.data.token)
    setUser(res.data.data.user)
    return res.data.data.user
  }

  async function register(name, email, password) {
    const res = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('axorvian_token', res.data.data.token)
    setUser(res.data.data.user)
    return res.data.data.user
  }

  function logout() {
    localStorage.removeItem('axorvian_token')
    setUser(null)
  }

  function updateUser(u) { setUser(u) }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
