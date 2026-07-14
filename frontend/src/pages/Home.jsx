import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import ProductCard from '../components/ProductCard'
import Hero3D from '../components/Hero3D'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data))
    api.get('/products?limit=8&sort=popularity').then((res) => setFeatured(res.data.data))
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 pt-14 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="uppercase tracking-widest text-xs text-pine font-medium mb-4">The Axorvian catalog</p>
          <h1 className="font-display text-4xl md:text-5xl leading-[1.1] mb-6">
            Everyday objects,<br /> made to last.
          </h1>
          <p className="text-mute max-w-md mb-8">
            A small, considered catalog of audio, wearables, and home goods —
            picked for materials that age well and details you'll notice on day 400, not just day one.
          </p>
          <div className="flex gap-3">
            <Link to="/products" className="bg-ink text-white rounded-full px-6 py-3 text-sm hover:bg-pine transition-colors">Shop all products</Link>
            <Link to="/products?sort=popularity" className="border border-line rounded-full px-6 py-3 text-sm hover:border-ink transition-colors">Most popular</Link>
          </div>
        </div>
        <Hero3D />
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl">Shop by category</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/products?category=${c.slug}`}
              className="border border-line rounded-2xl p-5 bg-surface hover:border-pine hover:shadow-card transition-all"
            >
              <div className="font-medium mb-1">{c.name}</div>
              <div className="text-xs text-mute">{c.productCount} items</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-6xl mx-auto px-5 pb-24">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl">Popular right now</h2>
          <Link to="/products" className="text-sm text-pine hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  )
}
