import { useState } from 'react'
import { api } from '../api'

const COLORS = ['#6366f1','#f59e0b','#10b981','#ef4444','#3b82f6','#8b5cf6','#ec4899','#14b8a6']
export function memberColor(index) {
  return COLORS[index % COLORS.length]
}

export default function MembersPanel({ members, onMembersChange }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  async function handleAdd(e) {
    e.preventDefault()
    if (!name.trim()) return
    try {
      await api.addMember(name.trim())
      setName('')
      setError('')
      onMembersChange()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    await api.deleteMember(id)
    onMembersChange()
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Team Members</h2>
      <ul className="space-y-2 mb-4">
        {members.map((m, i) => (
          <li key={m.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm text-gray-800">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: memberColor(i) }} />
              {m.name}
            </span>
            <button
              onClick={() => handleDelete(m.id)}
              className="text-gray-300 hover:text-red-400 transition-colors text-xs leading-none"
              title="Remove member"
            >✕</button>
          </li>
        ))}
        {members.length === 0 && <li className="text-sm text-gray-400 italic">No members yet</li>}
      </ul>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Add member..."
          className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <button
          type="submit"
          className="text-sm bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg transition-colors"
        >Add</button>
      </form>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}
