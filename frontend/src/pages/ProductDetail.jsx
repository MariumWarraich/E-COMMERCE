import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axios'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import Stars from '../components/Stars'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [notice, setNotice] = useState('')
  const { addToCart, toggleWishlist, wishlist } = useCart()
  const { user } = useAuth()

  function load() {
    api.get(`/products/${slug}`).then((res) => setProduct(res.data.data))
  }
  useEffect(() => { load() }, [slug])

  if (!product) return <div className="max-w-6xl mx-auto px-5 py-20 text-mute text-sm">Loading…</div>

  const inWishlist = wishlist.some((w) => w.id === product.id)

  async function submitReview(e) {
    e.preventDefault()
    await api.post(`/products/${product.id}/reviews`, reviewForm)
    setNotice('Thanks — your review has been posted.')
    setReviewForm({ rating: 5, comment: '' })
    load()
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <div className="aspect-square bg-pine-light rounded-2xl overflow-hidden flex items-center justify-center">
            {product.images?.length ? (
              <img src={product.images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <span className="font-display text-6xl text-pine/40">{product.name[0]}</span>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 mt-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={`w-16 h-16 rounded-lg overflow-hidden border ${i === activeImage ? 'border-pine' : 'border-line'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link to={`/products?category=${product.categorySlug}`} className="text-xs uppercase tracking-wide text-pine">{product.categoryName}</Link>
          <h1 className="font-display text-3xl mt-2 mb-3">{product.name}</h1>
          <div className="flex items-center gap-2 mb-4">
            <Stars rating={product.rating} />
            <span className="text-xs text-mute">({product.numReviews} reviews)</span>
          </div>

          <div className="badge-price text-2xl mb-6">
            {product.discountPrice ? (
              <>
                <span className="text-coral-dark font-medium">${product.discountPrice}</span>
                <span className="text-mute line-through ml-3 text-lg">${product.price}</span>
              </>
            ) : (
              <span className="font-medium">${product.price}</span>
            )}
          </div>

          <p className="text-mute leading-relaxed mb-6">{product.description}</p>

          <div className="text-sm mb-6">
            {product.stock > 0 ? (
              <span className="text-pine">In stock — {product.stock} available</span>
            ) : (
              <span className="text-coral-dark">Out of stock</span>
            )}
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center border border-line rounded-full">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9">−</button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="w-9 h-9">+</button>
            </div>
            <button
              disabled={product.stock === 0}
              onClick={() => addToCart(product.id, qty)}
              className="flex-1 bg-ink text-white rounded-full py-3 text-sm hover:bg-pine transition-colors disabled:opacity-40"
            >
              Add to cart
            </button>
            {user && (
              <button onClick={() => toggleWishlist(product.id)} className="w-11 h-11 rounded-full border border-line flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill={inWishlist ? '#FF6B4A' : 'none'} stroke="#FF6B4A" strokeWidth="1.8">
                  <path d="M12 21s-7.5-4.6-10-9.1C.5 8.4 2.3 5 5.8 5c1.9 0 3.4 1 4.2 2.4C10.8 6 12.3 5 14.2 5c3.5 0 5.3 3.4 3.8 6.9C19.5 16.4 12 21 12 21z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 max-w-2xl">
        <h2 className="font-display text-2xl mb-6">Reviews</h2>

        {user && (
          <form onSubmit={submitReview} className="border border-line rounded-xl p-5 mb-8 space-y-3">
            <div className="text-sm font-medium">Leave a review</div>
            {notice && <div className="text-xs text-pine">{notice}</div>}
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => setReviewForm({ ...reviewForm, rating: n })}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill={n <= reviewForm.rating ? '#FF6B4A' : '#E7E5DE'}>
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
                  </svg>
                </button>
              ))}
            </div>
            <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="What did you think?" rows={3} className="w-full border border-line rounded-lg px-3 py-2 text-sm" />
            <button className="bg-ink text-white rounded-full px-5 py-2 text-sm hover:bg-pine transition-colors">Post review</button>
          </form>
        )}

        {product.reviews?.length === 0 && <p className="text-sm text-mute">No reviews yet — be the first.</p>}
        <div className="space-y-5">
          {product.reviews?.map((r) => (
            <div key={r.id} className="border-b border-line pb-5">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm">{r.userName}</span>
                <Stars rating={r.rating} size={12} />
              </div>
              <p className="text-sm text-mute">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
