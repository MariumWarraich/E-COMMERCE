import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import { Link } from 'react-router-dom'

export default function Wishlist() {
  const { wishlist } = useCart()

  if (wishlist.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Your wishlist is empty</h1>
        <p className="text-mute mb-8">Save things you're eyeing for later.</p>
        <Link to="/products" className="bg-ink text-white rounded-full px-6 py-3 text-sm hover:bg-pine transition-colors">Browse products</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-8">Your wishlist</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {wishlist.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  )
}
