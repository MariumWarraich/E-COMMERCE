import { useEffect, useState } from 'react'
import api from '../../api/axios'
import AdminLayout from '../../components/AdminLayout'

function StatCard({ label, value }) {
  return (
    <div className="border border-line rounded-2xl p-5">
      <div className="text-xs text-mute mb-1">{label}</div>
      <div className="font-display text-2xl">{value}</div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => { api.get('/admin/stats').then((res) => setStats(res.data.data)) }, [])

  if (!stats) return <AdminLayout title="Dashboard"><div className="text-mute text-sm">Loading…</div></AdminLayout>

  const maxRevenue = Math.max(...stats.revenueByDay.map((d) => d.revenue), 1)

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total revenue" value={`$${stats.totalRevenue.toFixed(2)}`} />
        <StatCard label="Total orders" value={stats.totalOrders} />
        <StatCard label="Registered users" value={stats.totalUsers} />
        <StatCard label="Products" value={stats.totalProducts} />
        <StatCard label="Orders processing" value={stats.pendingOrders} />
        <StatCard label="Low stock (≤5)" value={stats.lowStock} />
      </div>

      <div className="border border-line rounded-2xl p-6 mb-8">
        <h2 className="font-medium mb-4 text-sm">Revenue — last 14 active days</h2>
        <div className="flex items-end gap-1.5 h-32">
          {stats.revenueByDay.map((d) => (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-pine rounded-t"
                style={{ height: `${Math.max(6, (d.revenue / maxRevenue) * 100)}%` }}
                title={`${d.day}: $${d.revenue.toFixed(2)}`}
              />
            </div>
          ))}
        </div>
        {stats.revenueByDay.length === 0 && <div className="text-sm text-mute">No orders yet.</div>}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="border border-line rounded-2xl p-6">
          <h2 className="font-medium mb-4 text-sm">Top products</h2>
          <div className="space-y-3">
            {stats.topProducts.map((p) => (
              <div key={p.id} className="flex justify-between text-sm">
                <span>{p.name}</span>
                <span className="text-mute badge-price">{p.popularity} sold</span>
              </div>
            ))}
          </div>
        </div>
        <div className="border border-line rounded-2xl p-6">
          <h2 className="font-medium mb-4 text-sm">Orders by status</h2>
          <div className="space-y-3">
            {stats.ordersByStatus.map((s) => (
              <div key={s.status} className="flex justify-between text-sm capitalize">
                <span>{s.status}</span>
                <span className="text-mute">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
