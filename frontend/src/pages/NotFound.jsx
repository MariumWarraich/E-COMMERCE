import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-5 py-32 text-center">
      <h1 className="font-display text-4xl mb-3">Page not found</h1>
      <p className="text-mute mb-8">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="bg-ink text-white rounded-full px-6 py-3 text-sm hover:bg-pine transition-colors">Back to home</Link>
    </div>
  )
}
