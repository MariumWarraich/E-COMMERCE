import { useEffect, useState } from 'react'
import api from '../../api/axios'
import AdminLayout from '../../components/AdminLayout'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ name: '', description: '' })
  const [editingId, setEditingId] = useState(null)

  function load() { api.get('/categories').then((res) => setCategories(res.data.data)) }
  useEffect(() => { load() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (editingId) {
      await api.put(`/categories/${editingId}`, form)
    } else {
      await api.post('/categories', form)
    }
    setForm({ name: '', description: '' })
    setEditingId(null)
    load()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this category? Products in it will become uncategorized.')) return
    await api.delete(`/categories/${id}`)
    load()
  }

  return (
    <AdminLayout title="Categories">
      <form onSubmit={handleSubmit} className="border border-line rounded-2xl p-5 mb-8 space-y-3 max-w-md">
        <div className="text-sm font-medium">{editingId ? 'Edit category' : 'Add a new category'}</div>
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2 text-sm" />
        <textarea placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button className="bg-ink text-white rounded-full px-5 py-2 text-sm hover:bg-pine transition-colors">{editingId ? 'Save changes' : 'Add category'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', description: '' }) }} className="border border-line rounded-full px-5 py-2 text-sm">Cancel</button>}
        </div>
      </form>

      <div className="border border-line rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-pine-light text-left">
            <tr><th className="px-4 py-2.5">Name</th><th className="px-4 py-2.5">Products</th><th className="px-4 py-2.5"></th></tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-t border-line">
                <td className="px-4 py-2.5">{c.name}</td>
                <td className="px-4 py-2.5">{c.productCount}</td>
                <td className="px-4 py-2.5 text-right space-x-3">
                  <button onClick={() => { setEditingId(c.id); setForm({ name: c.name, description: c.description || '' }) }} className="text-pine hover:underline">Edit</button>
                  <button onClick={() => handleDelete(c.id)} className="text-coral-dark hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
