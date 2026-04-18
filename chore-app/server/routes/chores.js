const express = require('express')
const db = require('../db/db')
const router = express.Router()

function expandChores(start, end) {
  const chores = db.getChores()
  const completions = db.getCompletions(start, end)
  const completedSet = new Set(completions.map(c => `${c.chore_id}::${c.date}`))
  const instances = []

  for (const chore of chores) {
    if (!chore.recurrence) {
      if (chore.start_date >= start && chore.start_date <= end) {
        instances.push(makeInstance(chore, chore.start_date, completedSet))
      }
    } else if (chore.recurrence === 'daily') {
      const rangeStart = chore.start_date > start ? chore.start_date : start
      const rangeEnd = (!chore.end_date || chore.end_date > end) ? end : chore.end_date
      let cur = new Date(rangeStart + 'T00:00:00')
      const endDate = new Date(rangeEnd + 'T00:00:00')
      while (cur <= endDate) {
        const y = cur.getFullYear()
        const m = String(cur.getMonth() + 1).padStart(2, '0')
        const d = String(cur.getDate()).padStart(2, '0')
        instances.push(makeInstance(chore, `${y}-${m}-${d}`, completedSet))
        cur.setDate(cur.getDate() + 1)
      }
    }
  }
  return instances
}

function makeInstance(chore, date, completedSet) {
  return { ...chore, date, instanceId: `${chore.id}::${date}`, completed: completedSet.has(`${chore.id}::${date}`) }
}

router.get('/', (req, res) => {
  const { start, end } = req.query
  if (!start || !end) return res.status(400).json({ error: 'start and end required' })
  res.json(expandChores(start, end))
})

router.post('/', (req, res) => {
  const { title, member_id, start_date, recurrence, end_date } = req.body
  if (!title || !start_date) return res.status(400).json({ error: 'title and start_date required' })
  res.json(db.addChore({ title, member_id: member_id ? Number(member_id) : null, start_date, recurrence, end_date }))
})

router.put('/:id', (req, res) => {
  const { title, member_id, start_date, recurrence, end_date } = req.body
  db.updateChore(Number(req.params.id), { title, member_id: member_id ? Number(member_id) : null, start_date, recurrence, end_date })
  res.json({ ok: true })
})

router.delete('/:id', (req, res) => {
  db.deleteChore(Number(req.params.id))
  res.json({ ok: true })
})

router.post('/:id/complete', (req, res) => {
  const { date } = req.body
  if (!date) return res.status(400).json({ error: 'date required' })
  db.addCompletion(Number(req.params.id), date)
  res.json({ ok: true })
})

router.delete('/:id/complete/:date', (req, res) => {
  db.removeCompletion(Number(req.params.id), req.params.date)
  res.json({ ok: true })
})

module.exports = router
