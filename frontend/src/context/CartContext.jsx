import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../api/axios'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])

  const refreshCart = useCallback(async () => {
    if (!user) { setCart([]); return }
    const res = await api.get('/cart')
    setCart(res.data.data)
  }, [user])

  const refreshWishlist = useCallback(async () => {
    if (!user) { setWishlist([]); return }
    const res = await api.get('/wishlist')
    setWishlist(res.data.data)
  }, [user])

  useEffect(() => { refreshCart(); refreshWishlist() }, [user, refreshCart, refreshWishlist])

  async function addToCart(productId, quantity = 1) {
    const res = await api.post('/cart', { productId, quantity })
    setCart(res.data.data)
  }
  async function updateQuantity(productId, quantity) {
    const res = await api.put(`/cart/${productId}`, { quantity })
    setCart(res.data.data)
  }
  async function removeFromCart(productId) {
    const res = await api.delete(`/cart/${productId}`)
    setCart(res.data.data)
  }
  async function clearCart() {
    await api.delete('/cart')
    setCart([])
  }
  async function toggleWishlist(productId) {
    const inList = wishlist.some((w) => w.id === productId)
    const res = inList ? await api.delete(`/wishlist/${productId}`) : await api.post('/wishlist', { productId })
    setWishlist(res.data.data)
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0)
  const cartTotal = cart.reduce((sum, i) => sum + (i.discountPrice || i.price) * i.quantity, 0)

  return (
    <CartContext.Provider
      value={{ cart, wishlist, cartCount, cartTotal, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, refreshCart }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
