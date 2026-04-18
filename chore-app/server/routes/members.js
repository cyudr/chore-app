const express = require('express')
const db = require('../db/db')
const router = express.Router()

router.get('/', (req, res) => {
  res.json(db.getMembers())
})

router.post('/', (req, res) => {
  const { name } = req.body
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name required' })
  try {
    res.json(db.addMember(name.trim()))
  } catch (e) {
    if (e.code === 'UNIQUE') return res.status(409).json({ error: 'Member already exists' })
    throw e
  }
})

router.delete('/:id', (req, res) => {
  db.deleteMember(Number(req.params.id))
  res.json({ ok: true })
})

module.exports = router
