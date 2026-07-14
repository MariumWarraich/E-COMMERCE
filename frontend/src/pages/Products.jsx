import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import ProductCard from '../components/ProductCard'

export default function Products() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 })
  const [loading, setLoading] = useState(true)

  const search = params.get('search') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)
  const minPrice = params.get('minPrice') || ''
  const maxPrice = params.get('maxPrice') || ''
  const inStock = params.get('inStock') || ''

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data))
  }, [])

  useEffect(() => {
    setLoading(true)
    const query = { page, limit: 12, sort }
    if (search) query.search = search
    if (category) query.category = category
    if (minPrice) query.minPrice = minPrice
    if (maxPrice) query.maxPrice = maxPrice
    if (inStock) query.inStock = inStock
    const qs = new URLSearchParams(query).toString()
    api.get(`/products?${qs}`).then((res) => {
      setProducts(res.data.data)
      setMeta(res.data.meta)
      setLoading(false)
    })
  }, [search, category, sort, page, minPrice, maxPrice, inStock])

  function updateParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    next.delete('page')
    setParams(next)
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-6">{search ? `Results for "${search}"` : category ? category.replace(/-/g, ' ') : 'All products'}</h1>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters */}
        <aside className="md:w-56 shrink-0 space-y-6">
          <div>
            <div className="text-sm font-medium mb-2">Category</div>
            <div className="space-y-1 text-sm">
              <button onClick={() => updateParam('category', '')} className={`block ${!category ? 'text-pine font-medium' : 'text-mute'}`}>All</button>
              {categories.map((c) => (
                <button key={c.id} onClick={() => updateParam('category', c.slug)} className={`block ${category === c.slug ? 'text-pine font-medium' : 'text-mute'}`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-sm font-medium mb-2">Price</div>
            <div className="flex gap-2">
              <input type="number" placeholder="Min" defaultValue={minPrice} onBlur={(e) => updateParam('minPrice', e.target.value)}
                className="w-full border border-line rounded-lg px-2 py-1.5 text-sm" />
              <input type="number" placeholder="Max" defaultValue={maxPrice} onBlur={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full border border-line rounded-lg px-2 py-1.5 text-sm" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={inStock === 'true'} onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')} />
            In stock only
          </label>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-5">
            <div className="text-sm text-mute">{meta.total ?? products.length} products</div>
            <select value={sort} onChange={(e) => updateParam('sort', e.target.value)} className="border border-line rounded-lg px-3 py-1.5 text-sm">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
              <option value="rating">Top rated</option>
              <option value="popularity">Most popular</option>
            </select>
          </div>

          {loading ? (
            <div className="text-mute text-sm">Loading…</div>
          ) : products.length === 0 ? (
            <div className="text-mute text-sm">No products match these filters.</div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => updateParam('page', String(p))}
                  className={`w-8 h-8 rounded-full text-sm ${p === page ? 'bg-ink text-white' : 'border border-line hover:border-ink'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
