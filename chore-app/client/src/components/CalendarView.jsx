import { useCallback, useState, useEffect } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth, subDays, addDays } from 'date-fns'
import { enUS } from 'date-fns/locale'
import { api } from '../api'
import { memberColor } from './MembersPanel'

const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales: { 'en-US': enUS } })

function toCalendarEvents(instances) {
  return instances.map(inst => {
    const d = new Date(inst.date + 'T00:00:00')
    return {
      ...inst,
      start: d,
      end: d,
      allDay: true,
    }
  })
}

export default function CalendarView({ members, onSelectEvent, onSelectSlot, refreshKey }) {
  const [events, setEvents] = useState([])
  const [currentDate, setCurrentDate] = useState(new Date())

  const memberIndexMap = Object.fromEntries(members.map((m, i) => [m.id, i]))

  const loadChores = useCallback(async (date) => {
    const start = format(subDays(startOfMonth(date), 7), 'yyyy-MM-dd')
    const end = format(addDays(endOfMonth(date), 7), 'yyyy-MM-dd')
    const instances = await api.getChores(start, end)
    setEvents(toCalendarEvents(instances))
  }, [])

  useEffect(() => { loadChores(currentDate) }, [currentDate, loadChores, refreshKey])

  function handleNavigate(date) {
    setCurrentDate(date)
  }

  async function handleSelectEvent(event) {
    // Toggle completion on click, open edit on double-click via a short timer trick
    // Single click = toggle complete; pass full event to parent for editing via toolbar
    if (event.completed) {
      await api.uncompleteChore(event.id, event.date)
    } else {
      await api.completeChore(event.id, event.date)
    }
    await loadChores(currentDate)
  }

  function handleDoubleClickEvent(event) {
    onSelectEvent(event)
  }

  function handleSelectSlot(slotInfo) {
    const dateStr = format(slotInfo.start, 'yyyy-MM-dd')
    onSelectSlot(dateStr)
  }

  function eventPropGetter(event) {
    const idx = event.member_id != null ? (memberIndexMap[event.member_id] ?? 0) : -1
    const bg = idx >= 0 ? memberColor(idx) : '#94a3b8'
    return {
      style: {
        backgroundColor: bg,
        borderColor: bg,
        opacity: event.completed ? 0.45 : 1,
        textDecoration: event.completed ? 'line-through' : 'none',
        color: '#fff',
        borderRadius: '6px',
        fontSize: '0.75rem',
        cursor: 'pointer',
      }
    }
  }

  return (
    <div style={{ height: '100%' }}>
      <Calendar
        localizer={localizer}
        events={events}
        defaultView="month"
        views={['month']}
        date={currentDate}
        onNavigate={handleNavigate}
        onSelectEvent={handleSelectEvent}
        onDoubleClickEvent={handleDoubleClickEvent}
        onSelectSlot={handleSelectSlot}
        selectable
        eventPropGetter={eventPropGetter}
        popup
        tooltipAccessor={e => `${e.title}${e.member_name ? ` — ${e.member_name}` : ''}${e.completed ? ' ✓' : ''}`}
      />
    </div>
  )
}
