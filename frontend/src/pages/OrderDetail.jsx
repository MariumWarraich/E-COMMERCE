import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import api from '../api/axios'

export default function OrderDetail() {
  const { id } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    api.get(`/orders/${id}`).then((res) => setOrder(res.data.data))
  }, [id])

  if (!order) return <div className="max-w-3xl mx-auto px-5 py-20 text-mute text-sm">Loading…</div>

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      {location.state?.justPlaced && (
        <div className="bg-pine-light text-pine-dark rounded-lg px-4 py-3 text-sm mb-6">
          Order placed — we'll email you when it ships.
        </div>
      )}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="font-display text-2xl">Order #{order.id}</h1>
          <div className="text-sm text-mute">{new Date(order.createdAt).toLocaleString()}</div>
        </div>
        <span className="text-xs px-3 py-1.5 rounded-full bg-pine-light text-pine-dark capitalize">{order.status}</span>
      </div>

      <div className="border border-line rounded-2xl p-5 mb-6">
        <h2 className="font-medium mb-3 text-sm">Items</h2>
        <div className="space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span className="badge-price">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-line mt-4 pt-4 space-y-1 text-sm">
          <div className="flex justify-between"><span className="text-mute">Subtotal</span><span className="badge-price">${order.subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-mute">Shipping</span><span className="badge-price">${order.shipping.toFixed(2)}</span></div>
          <div className="flex justify-between font-medium"><span>Total</span><span className="badge-price">${order.total.toFixed(2)}</span></div>
        </div>
      </div>

      <div className="border border-line rounded-2xl p-5 text-sm">
        <h2 className="font-medium mb-2">Shipping address</h2>
        <p className="text-mute">{order.shippingAddress}</p>
        <h2 className="font-medium mt-4 mb-1">Payment</h2>
        <p className="text-mute capitalize">{order.paymentMethod} · {order.paymentStatus}</p>
      </div>

      <Link to="/orders" className="inline-block mt-6 text-sm text-pine hover:underline">← Back to orders</Link>
    </div>
  )
}
