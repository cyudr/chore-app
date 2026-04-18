const fs = require('fs')
const path = require('path')

const dataDir = path.join(__dirname, '..', 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const DB_PATH = path.join(dataDir, 'db.json')

const EMPTY = { members: [], chores: [], completions: [], _seq: { members: 0, chores: 0, completions: 0 } }

function read() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
  } catch {
    return structuredClone(EMPTY)
  }
}

function write(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

function nextId(data, table) {
  data._seq[table] = (data._seq[table] || 0) + 1
  return data._seq[table]
}

const db = {
  // Members
  getMembers() {
    return read().members.sort((a, b) => a.name.localeCompare(b.name))
  },
  addMember(name) {
    const data = read()
    if (data.members.find(m => m.name.toLowerCase() === name.toLowerCase())) {
      throw Object.assign(new Error('Member already exists'), { code: 'UNIQUE' })
    }
    const member = { id: nextId(data, 'members'), name }
    data.members.push(member)
    write(data)
    return member
  },
  deleteMember(id) {
    const data = read()
    data.chores = data.chores.map(c => c.member_id === id ? { ...c, member_id: null } : c)
    data.members = data.members.filter(m => m.id !== id)
    write(data)
  },

  // Chores
  getChores() {
    const data = read()
    return data.chores.map(c => {
      const member = data.members.find(m => m.id === c.member_id) || null
      return { ...c, member_name: member ? member.name : null }
    })
  },
  addChore({ title, member_id, start_date, recurrence, end_date }) {
    const data = read()
    const chore = { id: nextId(data, 'chores'), title, member_id: member_id || null, start_date, recurrence: recurrence || null, end_date: end_date || null }
    data.chores.push(chore)
    write(data)
    return chore
  },
  updateChore(id, { title, member_id, start_date, recurrence, end_date }) {
    const data = read()
    const idx = data.chores.findIndex(c => c.id === id)
    if (idx === -1) throw new Error('Not found')
    data.chores[idx] = { ...data.chores[idx], title, member_id: member_id || null, start_date, recurrence: recurrence || null, end_date: end_date || null }
    write(data)
  },
  deleteChore(id) {
    const data = read()
    data.chores = data.chores.filter(c => c.id !== id)
    data.completions = data.completions.filter(c => c.chore_id !== id)
    write(data)
  },

  // Completions
  getCompletions(start, end) {
    return read().completions.filter(c => c.date >= start && c.date <= end)
  },
  addCompletion(chore_id, date) {
    const data = read()
    if (data.completions.find(c => c.chore_id === chore_id && c.date === date)) return
    data.completions.push({ id: nextId(data, 'completions'), chore_id, date })
    write(data)
  },
  removeCompletion(chore_id, date) {
    const data = read()
    data.completions = data.completions.filter(c => !(c.chore_id === chore_id && c.date === date))
    write(data)
  },
}

module.exports = db
