import { useState, useEffect, useCallback } from 'react'
import CalendarView from './components/CalendarView'
import ChoreModal from './components/ChoreModal'
import MembersPanel from './components/MembersPanel'
import { api } from './api'

export default function App() {
  const [members, setMembers] = useState([])
  const [modal, setModal] = useState(null) // null | { chore, defaultDate }
  const [refreshKey, setRefreshKey] = useState(0)

  const loadMembers = useCallback(async () => {
    const data = await api.getMembers()
    setMembers(data)
  }, [])

  useEffect(() => { loadMembers() }, [loadMembers])

  function handleSaved() {
    setModal(null)
    setRefreshKey(k => k + 1)
  }

  function handleSelectEvent(event) {
    setModal({ chore: event, defaultDate: null })
  }

  function handleSelectSlot(dateStr) {
    setModal({ chore: null, defaultDate: dateStr })
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Office Chores</h1>
        <button
          onClick={() => setModal({ chore: null, defaultDate: null })}
          className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >+ Add Chore</button>
      </header>

      <div className="flex flex-1 overflow-hidden gap-0">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 p-4 overflow-y-auto border-r border-gray-200 bg-white">
          <MembersPanel members={members} onMembersChange={() => { loadMembers(); setRefreshKey(k => k + 1) }} />
          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-gray-200 text-xs text-gray-500 space-y-1">
            <p><strong>Click</strong> a chore to toggle done</p>
            <p><strong>Double-click</strong> a chore to edit</p>
            <p><strong>Click</strong> an empty day to add</p>
          </div>
        </aside>

        {/* Calendar */}
        <main className="flex-1 p-4 overflow-hidden">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full p-4">
            <CalendarView
              members={members}
              onSelectEvent={handleSelectEvent}
              onSelectSlot={handleSelectSlot}
              refreshKey={refreshKey}
            />
          </div>
        </main>
      </div>

      {modal && (
        <ChoreModal
          chore={modal.chore}
          defaultDate={modal.defaultDate}
          members={members}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
