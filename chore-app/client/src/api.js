const BASE = '/api'

async function json(res) {
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export const api = {
  getMembers: () => fetch(`${BASE}/members`).then(json),
  addMember: (name) => fetch(`${BASE}/members`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) }).then(json),
  deleteMember: (id) => fetch(`${BASE}/members/${id}`, { method: 'DELETE' }).then(json),

  getChores: (start, end) => fetch(`${BASE}/chores?start=${start}&end=${end}`).then(json),
  createChore: (data) => fetch(`${BASE}/chores`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
  updateChore: (id, data) => fetch(`${BASE}/chores/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
  deleteChore: (id) => fetch(`${BASE}/chores/${id}`, { method: 'DELETE' }).then(json),

  completeChore: (id, date) => fetch(`${BASE}/chores/${id}/complete`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date }) }).then(json),
  uncompleteChore: (id, date) => fetch(`${BASE}/chores/${id}/complete/${date}`, { method: 'DELETE' }).then(json),
}
