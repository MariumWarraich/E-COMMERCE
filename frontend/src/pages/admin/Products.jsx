import { useEffect, useState } from 'react'
import api from '../../api/axios'
import AdminLayout from '../../components/AdminLayout'

const emptyForm = { name: '', description: '', price: '', discountPrice: '', stock: '', categoryId: '' }

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [files, setFiles] = useState([])
  const [meta, setMeta] = useState({})
  const [page, setPage] = useState(1)

  function loadProducts() {
    api.get(`/products?page=${page}&limit=10&sort=newest`).then((res) => {
      setProducts(res.data.data)
      setMeta(res.data.meta)
    })
  }
  useEffect(() => { loadProducts() }, [page])
  useEffect(() => { api.get('/categories').then((res) => setCategories(res.data.data)) }, [])

  function startEdit(p) {
    setEditingId(p.id)
    setForm({
      name: p.name, description: p.description || '', price: p.price,
      discountPrice: p.discountPrice || '', stock: p.stock, categoryId: p.categoryId || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null); setForm(emptyForm); setFiles([])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    files.forEach((f) => fd.append('images', f))

    if (editingId) {
      await api.put(`/products/${editingId}`, fd)
    } else {
      await api.post('/products', fd)
    }
    resetForm()
    loadProducts()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return
    await api.delete(`/products/${id}`)
    loadProducts()
  }

  return (
    <AdminLayout title="Products">
      <form onSubmit={handleSubmit} className="border border-line rounded-2xl p-5 mb-8 space-y-3">
        <div className="text-sm font-medium">{editingId ? 'Edit product' : 'Add a new product'}</div>
        <div className="grid md:grid-cols-2 gap-3">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-line rounded-lg px-3 py-2 text-sm" />
          <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="border border-line rounded-lg px-3 py-2 text-sm">
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required type="number" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border border-line rounded-lg px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Discount price (optional)" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="border border-line rounded-lg px-3 py-2 text-sm" />
          <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="border border-line rounded-lg px-3 py-2 text-sm" />
          <input type="file" multiple accept="image/*" onChange={(e) => setFiles(Array.from(e.target.files))} className="text-sm" />
        </div>
        <textarea placeholder="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button className="bg-ink text-white rounded-full px-5 py-2 text-sm hover:bg-pine transition-colors">{editingId ? 'Save changes' : 'Add product'}</button>
          {editingId && <button type="button" onClick={resetForm} className="border border-line rounded-full px-5 py-2 text-sm">Cancel</button>}
        </div>
      </form>

      <div className="border border-line rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-pine-light text-left">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Price</th>
              <th className="px-4 py-2.5">Stock</th>
              <th className="px-4 py-2.5">Rating</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="px-4 py-2.5">{p.name}</td>
                <td className="px-4 py-2.5 badge-price">${p.discountPrice || p.price}</td>
                <td className="px-4 py-2.5">{p.stock}</td>
                <td className="px-4 py-2.5">{p.rating?.toFixed(1) || '—'}</td>
                <td className="px-4 py-2.5 text-right space-x-3">
                  <button onClick={() => startEdit(p)} className="text-pine hover:underline">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-coral-dark hover:underline">Delete</button>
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
