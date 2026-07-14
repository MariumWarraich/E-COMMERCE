import { NavLink } from 'react-router-dom'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/users', label: 'Users' },
]

export default function AdminLayout({ children, title }) {
  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="md:w-48 shrink-0">
          <div className="font-display text-lg mb-4">Admin</div>
          <nav className="flex md:flex-col gap-1 flex-wrap">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-ink text-white' : 'text-mute hover:bg-pine-light'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="flex-1 min-w-0">
          {title && <h1 className="font-display text-2xl mb-6">{title}</h1>}
          {children}
        </div>
      </div>
    </div>
  )
}
