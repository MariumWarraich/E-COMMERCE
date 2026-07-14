import { useEffect, useState } from 'react'
import api from '../../api/axios'
import AdminLayout from '../../components/AdminLayout'
import { useAuth } from '../../context/AuthContext'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState({})
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const { user: me } = useAuth()

  function load() {
    const qs = new URLSearchParams({ page, limit: 15, ...(search ? { search } : {}) })
    api.get(`/admin/users?${qs}`).then((res) => { setUsers(res.data.data); setMeta(res.data.meta) })
  }
  useEffect(() => { load() }, [page, search])

  async function setRole(id, role) {
    await api.put(`/admin/users/${id}/role`, { role })
    load()
  }
  async function remove(id) {
    if (!confirm('Delete this user?')) return
    await api.delete(`/admin/users/${id}`)
    load()
  }

  return (
    <AdminLayout title="Users">
      <input placeholder="Search users…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} className="border border-line rounded-lg px-3 py-2 text-sm mb-5 w-64" />

      <div className="border border-line rounded-2xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-pine-light text-left">
            <tr><th className="px-4 py-2.5">Name</th><th className="px-4 py-2.5">Email</th><th className="px-4 py-2.5">Role</th><th className="px-4 py-2.5"></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <td className="px-4 py-2.5">{u.name}</td>
                <td className="px-4 py-2.5 text-mute">{u.email}</td>
                <td className="px-4 py-2.5">
                  <select disabled={u.id === me.id} value={u.role} onChange={(e) => setRole(u.id, e.target.value)} className="border border-line rounded-lg px-2 py-1 text-xs">
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                    <option value="superadmin">superadmin</option>
                  </select>
                </td>
                <td className="px-4 py-2.5 text-right">
                  {u.id !== me.id && <button onClick={() => remove(u.id)} className="text-coral-dark hover:underline">Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-full text-sm ${p === page ? 'bg-ink text-white' : 'border border-line'}`}>{p}</button>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
