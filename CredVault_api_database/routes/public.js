const router = require('express').Router()
const { db, nextId } = require('../db')
const { cleanId, today } = require('../utils')

const FIELDS = ['name', 'phone', 'gender', 'city', 'state']
const GENDERS = ['Male', 'Female', 'Other']

// 1. Request certificate
router.post('/applications', (req, res) => {
  const body = req.body || {}
  const data = {}
  for (const field of FIELDS) data[field] = typeof body[field] === 'string' ? body[field].trim() : ''

  const missing = FIELDS.filter((field) => !data[field])
  if (missing.length) {
    return res.status(400).json({ success: false, message: `Required fields: ${missing.join(', ')}` })
  }
  if (!/^\d{10}$/.test(data.phone)) {
    return res.status(400).json({ success: false, message: 'Phone must be a 10-digit number' })
  }
  if (!GENDERS.includes(data.gender)) {
    return res.status(400).json({ success: false, message: 'Gender must be Male, Female or Other' })
  }

  const applicationId = nextId('APP', 'applications')
  db.prepare(`
    INSERT INTO applications (applicationId, name, phone, gender, city, state, status, submittedAt)
    VALUES (@applicationId, @name, @phone, @gender, @city, @state, 'Pending', @submittedAt)
  `).run({ ...data, applicationId, submittedAt: today() })

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    applicationId,
    status: 'Pending'
  })
})

// 2. Track application
router.get('/applications/track/:applicationId', (req, res) => {
  const application = db
    .prepare('SELECT applicationId, name, status, submittedAt FROM applications WHERE applicationId = ?')
    .get(cleanId(req.params.applicationId))

  if (!application) return res.status(404).json({ success: false, message: 'Application not found' })
  res.json(application)
})

// 3. Verify certificate
router.get('/certificates/verify/:certificateId', (req, res) => {
  const certificate = db.prepare(`
    SELECT c.certificateId, a.name, a.phone, c.issuedOn, c.status
    FROM certificates c JOIN applications a ON a.applicationId = c.applicationId
    WHERE c.certificateId = ?
  `).get(cleanId(req.params.certificateId))

  if (!certificate) return res.status(404).json({ success: false, message: 'Certificate not found' })
  res.json(certificate)
})

module.exports = router
