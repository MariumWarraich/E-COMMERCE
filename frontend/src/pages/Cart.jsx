import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Cart() {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Your cart is empty</h1>
        <p className="text-mute mb-8">Nothing here yet — go find something you'll actually use.</p>
        <Link to="/products" className="bg-ink text-white rounded-full px-6 py-3 text-sm hover:bg-pine transition-colors">Browse products</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-8">Your cart</h1>
      <div className="grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2 space-y-5">
          {cart.map((item) => (
            <div key={item.id} className="flex gap-4 border-b border-line pb-5">
              <div className="w-20 h-20 bg-pine-light rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                {item.images?.[0] ? <img src={item.images[0]} alt="" className="w-full h-full object-cover" /> : <span className="font-display text-xl text-pine/40">{item.name[0]}</span>}
              </div>
              <div className="flex-1">
                <Link to={`/products/${item.slug}`} className="font-medium hover:text-pine">{item.name}</Link>
                <div className="badge-price text-sm text-mute mt-1">${item.discountPrice || item.price}</div>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center border border-line rounded-full">
                    <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} className="w-7 h-7 text-sm">−</button>
                    <span className="w-7 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 text-sm">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-xs text-coral-dark hover:underline">Remove</button>
                </div>
              </div>
              <div className="badge-price text-sm font-medium">${((item.discountPrice || item.price) * item.quantity).toFixed(2)}</div>
            </div>
          ))}
        </div>

        <div className="border border-line rounded-2xl p-6 h-fit">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-mute">Subtotal</span>
            <span className="badge-price">${cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm mb-4">
            <span className="text-mute">Shipping</span>
            <span className="badge-price">{cartTotal > 100 ? 'Free' : '$9.99'}</span>
          </div>
          <div className="flex justify-between font-medium mb-6 pt-4 border-t border-line">
            <span>Total</span>
            <span className="badge-price">${(cartTotal + (cartTotal > 100 ? 0 : 9.99)).toFixed(2)}</span>
          </div>
          <button
            onClick={() => (user ? navigate('/checkout') : navigate('/login', { state: { from: '/checkout' } }))}
            className="w-full bg-ink text-white rounded-full py-3 text-sm hover:bg-pine transition-colors"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  )
}
