import { useState, useEffect } from 'react'
import { api } from '../api'

export default function ChoreModal({ chore, defaultDate, members, onClose, onSaved }) {
  const isEdit = !!chore

  const [title, setTitle] = useState(chore?.title || '')
  const [memberId, setMemberId] = useState(chore?.member_id ? String(chore.member_id) : '')
  const [startDate, setStartDate] = useState(chore?.start_date || defaultDate || '')
  const [recurrence, setRecurrence] = useState(chore?.recurrence || '')
  const [endDate, setEndDate] = useState(chore?.end_date || '')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !startDate) return
    setSaving(true)
    const data = {
      title: title.trim(),
      member_id: memberId ? Number(memberId) : null,
      start_date: startDate,
      recurrence: recurrence || null,
      end_date: recurrence && endDate ? endDate : null,
    }
    try {
      if (isEdit) await api.updateChore(chore.id, data)
      else await api.createChore(data)
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this chore?')) return
    await api.deleteChore(chore.id)
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-800">{isEdit ? 'Edit Chore' : 'Add Chore'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Clean kitchen"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign to</label>
            <select
              value={memberId}
              onChange={e => setMemberId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">Unassigned</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Recurrence</label>
            <select
              value={recurrence}
              onChange={e => setRecurrence(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="">None (one-off)</option>
              <option value="daily">Daily</option>
            </select>
          </div>

          {recurrence && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End date <span className="text-gray-400 font-normal">(optional)</span></label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-medium py-2 rounded-lg transition-colors text-sm"
            >{saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add chore'}</button>
            {isEdit && (
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >Delete</button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
