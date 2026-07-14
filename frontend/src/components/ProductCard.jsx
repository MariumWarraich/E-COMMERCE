import { Link } from 'react-router-dom'
import { useRef } from 'react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function ProductCard({ product }) {
  const ref = useRef(null)
  const { addToCart, toggleWishlist, wishlist } = useCart()
  const { user } = useAuth()
  const inWishlist = wishlist.some((w) => w.id === product.id)
  const image = product.images && product.images[0]

  function handleMove(e) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`
  }
  function handleLeave() {
    if (ref.current) ref.current.style.transform = 'rotateY(0deg) rotateX(0deg)'
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="tilt-card bg-surface border border-line rounded-2xl overflow-hidden group"
    >
      <Link to={`/products/${product.slug}`} className="block aspect-[4/5] bg-pine-light relative overflow-hidden">
        {image ? (
          <img src={image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-pine/50 font-display text-3xl">{product.name[0]}</div>
        )}
        {product.discountPrice && (
          <span className="absolute top-3 left-3 bg-coral text-white text-xs px-2 py-1 rounded-full badge-price">
            -{Math.round((1 - product.discountPrice / product.price) * 100)}%
          </span>
        )}
        {user && (
          <button
            onClick={(e) => { e.preventDefault(); toggleWishlist(product.id) }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-card"
            aria-label="Toggle wishlist"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={inWishlist ? '#FF6B4A' : 'none'} stroke="#FF6B4A" strokeWidth="1.8">
              <path d="M12 21s-7.5-4.6-10-9.1C.5 8.4 2.3 5 5.8 5c1.9 0 3.4 1 4.2 2.4C10.8 6 12.3 5 14.2 5c3.5 0 5.3 3.4 3.8 6.9C19.5 16.4 12 21 12 21z" />
            </svg>
          </button>
        )}
      </Link>
      <div className="p-4">
        <Link to={`/products/${product.slug}`}>
          <div className="text-xs text-mute mb-1">{product.categoryName}</div>
          <div className="font-medium leading-snug mb-2 line-clamp-2">{product.name}</div>
        </Link>
        <div className="flex items-center justify-between">
          <div className="badge-price text-sm">
            {product.discountPrice ? (
              <>
                <span className="text-coral-dark font-medium">${product.discountPrice}</span>
                <span className="text-mute line-through ml-2">${product.price}</span>
              </>
            ) : (
              <span className="font-medium">${product.price}</span>
            )}
          </div>
          <button
            onClick={() => addToCart(product.id, 1)}
            className="text-xs bg-ink text-white rounded-full px-3 py-1.5 hover:bg-pine transition-colors"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
