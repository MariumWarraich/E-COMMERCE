import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })
  const [notice, setNotice] = useState('')
  const [pwNotice, setPwNotice] = useState('')

  async function saveProfile(e) {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    const res = await api.put('/auth/me', fd)
    updateUser(res.data.data)
    setNotice('Profile updated.')
  }

  async function changePassword(e) {
    e.preventDefault()
    setPwNotice('')
    try {
      await api.put('/auth/change-password', pwForm)
      setPwNotice('Password changed.')
      setPwForm({ currentPassword: '', newPassword: '' })
    } catch (err) {
      setPwNotice(err.response?.data?.message || 'Something went wrong')
    }
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-10">
      <h1 className="font-display text-3xl mb-8">Your profile</h1>

      <form onSubmit={saveProfile} className="space-y-4 mb-12">
        <h2 className="font-medium text-sm">Account details</h2>
        {notice && <div className="text-xs text-pine">{notice}</div>}
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input disabled value={user.email} className="w-full border border-line rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-mute" />
        </div>
        <div>
          <label className="block text-sm mb-1">Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="block text-sm mb-1">Address</label>
          <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
        </div>
        <button className="bg-ink text-white rounded-full px-5 py-2.5 text-sm hover:bg-pine transition-colors">Save changes</button>
      </form>

      <form onSubmit={changePassword} className="space-y-4">
        <h2 className="font-medium text-sm">Change password</h2>
        {pwNotice && <div className="text-xs text-pine">{pwNotice}</div>}
        <input required type="password" placeholder="Current password" value={pwForm.currentPassword}
          onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
        <input required type="password" placeholder="New password" minLength={6} value={pwForm.newPassword}
          onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full border border-line rounded-lg px-3 py-2.5 text-sm" />
        <button className="border border-line rounded-full px-5 py-2.5 text-sm hover:border-ink transition-colors">Update password</button>
      </form>
    </div>
  )
}
