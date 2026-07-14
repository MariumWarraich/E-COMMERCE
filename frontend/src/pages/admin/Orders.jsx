import { useEffect, useState } from 'react'
import api from '../../api/axios'
import AdminLayout from '../../components/AdminLayout'

const statuses = ['processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [meta, setMeta] = useState({})
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')

  function load() {
    const qs = new URLSearchParams({ page, limit: 15, ...(statusFilter ? { status: statusFilter } : {}) })
    api.get(`/orders?${qs}`).then((res) => { setOrders(res.data.data); setMeta(res.data.meta) })
  }
  useEffect(() => { load() }, [page, statusFilter])

  async function updateStatus(id, status) {
    await api.put(`/orders/${id}/status`, { status })
    load()
  }

  return (
    <AdminLayout title="Orders">
      <div className="mb-5">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="border border-line rounded-lg px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="border border-line rounded-2xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-pine-light text-left">
            <tr>
              <th className="px-4 py-2.5">Order</th>
              <th className="px-4 py-2.5">Customer</th>
              <th className="px-4 py-2.5">Total</th>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-line">
                <td className="px-4 py-2.5">#{o.id}</td>
                <td className="px-4 py-2.5">{o.userName}<div className="text-xs text-mute">{o.userEmail}</div></td>
                <td className="px-4 py-2.5 badge-price">${o.total.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-mute">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-2.5">
                  <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="border border-line rounded-lg px-2 py-1 text-xs capitalize">
                    {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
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
