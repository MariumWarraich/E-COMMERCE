import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../api/axios'

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart()
  const [address, setAddress] = useState({ line1: '', city: '', zip: '', country: '' })
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const shipping = cartTotal > 100 ? 0 : 9.99
  const total = cartTotal + shipping

  async function placeOrder(e) {
    e.preventDefault()
    setError(''); setPlacing(true)
    try {
      const shippingAddress = `${address.line1}, ${address.city}, ${address.zip}, ${address.country}`
      const res = await api.post('/orders', { shippingAddress, paymentMethod })
      await clearCart()
      navigate(`/orders/${res.data.data.id}`, { state: { justPlaced: true } })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order')
    } finally {
      setPlacing(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-2xl mb-3">Nothing to check out</h1>
        <Link to="/products" className="text-pine hover:underline">Back to shop</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-8">Checkout</h1>
      <div className="grid md:grid-cols-3 gap-10">
        <form onSubmit={placeOrder} className="md:col-span-2 space-y-6">
          {error && <div className="bg-coral/10 text-coral-dark text-sm rounded-lg px-4 py-3">{error}</div>}

          <div>
            <h2 className="font-medium mb-3">Shipping address</h2>
            <div className="space-y-3">
              <input required placeholder="Street address" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="border border-line rounded-lg px-3 py-2.5 text-sm" />
                <input required placeholder="ZIP / Postal code" value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                  className="border border-line rounded-lg px-3 py-2.5 text-sm" />
              </div>
              <input required placeholder="Country" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })}
                className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
            </div>
          </div>

          <div>
            <h2 className="font-medium mb-3">Payment method</h2>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2 border border-line rounded-lg px-3 py-2.5 cursor-pointer">
                <input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                Cash on delivery
              </label>
              <label className="flex items-center gap-2 border border-line rounded-lg px-3 py-2.5 cursor-pointer opacity-60">
                <input type="radio" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                Card (Stripe) — connect STRIPE_SECRET_KEY to enable in production
              </label>
            </div>
          </div>

          <button disabled={placing} className="w-full bg-ink text-white rounded-full py-3 text-sm hover:bg-pine transition-colors disabled:opacity-50">
            {placing ? 'Placing order…' : `Place order — $${total.toFixed(2)}`}
          </button>
        </form>

        <div className="border border-line rounded-2xl p-6 h-fit">
          <h2 className="font-medium mb-4">Order summary</h2>
          <div className="space-y-3 mb-4">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-mute">{item.name} × {item.quantity}</span>
                <span className="badge-price">${((item.discountPrice || item.price) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm border-t border-line pt-3">
            <span className="text-mute">Shipping</span>
            <span className="badge-price">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-medium mt-3 pt-3 border-t border-line">
            <span>Total</span>
            <span className="badge-price">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
