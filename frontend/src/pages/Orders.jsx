import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const statusColor = {
  processing: 'bg-amber-100 text-amber-700',
  shipped: 'bg-blue-100 text-blue-700',
  delivered: 'bg-pine-light text-pine-dark',
  cancelled: 'bg-coral/10 text-coral-dark',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [meta, setMeta] = useState({})
  const [page, setPage] = useState(1)

  useEffect(() => {
    api.get(`/orders/my?page=${page}&limit=10`).then((res) => {
      setOrders(res.data.data)
      setMeta(res.data.meta)
    })
  }, [page])

  if (orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">No orders yet</h1>
        <Link to="/products" className="text-pine hover:underline">Start shopping</Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-8">Order history</h1>
      <div className="space-y-4">
        {orders.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="block border border-line rounded-xl p-5 hover:border-pine transition-colors">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">Order #{o.id}</span>
              <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor[o.status] || 'bg-gray-100'}`}>{o.status}</span>
            </div>
            <div className="text-sm text-mute">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item(s)</div>
            <div className="badge-price text-sm font-medium mt-2">${o.total.toFixed(2)}</div>
          </Link>
        ))}
      </div>
      {meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-full text-sm ${p === page ? 'bg-ink text-white' : 'border border-line'}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  )
}
