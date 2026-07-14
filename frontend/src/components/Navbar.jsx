import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cartCount, wishlist } = useCart()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  function handleSearch(e) {
    e.preventDefault()
    navigate(`/products?search=${encodeURIComponent(query)}`)
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex items-center justify-between h-16 gap-6">
          <Link to="/" className="font-display text-xl tracking-tight text-ink shrink-0">
            Axorvian
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="text"
              placeholder="Search products…"
              className="w-full bg-surface border border-line rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pine/30"
            />
          </form>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link to="/products" className="hover:text-pine transition-colors">Shop</Link>
            <Link to="/wishlist" className="hover:text-pine transition-colors relative">
              Wishlist
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-3 bg-coral text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{wishlist.length}</span>
              )}
            </Link>
            <Link to="/cart" className="hover:text-pine transition-colors relative">
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-coral text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{cartCount}</span>
              )}
            </Link>
            {user ? (
              <div className="relative group">
                <button className="hover:text-pine transition-colors">{user.name.split(' ')[0]}</button>
                <div className="absolute right-0 top-full pt-2 hidden group-hover:block">
                  <div className="bg-surface border border-line rounded-xl shadow-card py-2 w-44">
                    <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-pine-light">Profile</Link>
                    <Link to="/orders" className="block px-4 py-2 text-sm hover:bg-pine-light">Orders</Link>
                    {['admin', 'superadmin'].includes(user.role) && (
                      <Link to="/admin" className="block px-4 py-2 text-sm hover:bg-pine-light">Admin dashboard</Link>
                    )}
                    <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm hover:bg-pine-light text-coral-dark">Log out</button>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/login" className="bg-ink text-white rounded-full px-4 py-2 text-sm hover:bg-pine transition-colors">Sign in</Link>
            )}
          </nav>

          <button className="md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-3 text-sm">
            <form onSubmit={handleSearch}>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" className="w-full bg-surface border border-line rounded-full px-4 py-2 text-sm" />
            </form>
            <Link to="/products" onClick={() => setMenuOpen(false)}>Shop</Link>
            <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist ({wishlist.length})</Link>
            <Link to="/cart" onClick={() => setMenuOpen(false)}>Cart ({cartCount})</Link>
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
                <Link to="/orders" onClick={() => setMenuOpen(false)}>Orders</Link>
                {['admin', 'superadmin'].includes(user.role) && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin dashboard</Link>}
                <button onClick={logout} className="text-left text-coral-dark">Log out</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
