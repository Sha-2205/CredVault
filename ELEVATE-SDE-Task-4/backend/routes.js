const router = require('express').Router()
const bcrypt = require('bcryptjs')
const db = require('./db')
const { createToken, requireAdmin } = require('./auth')

const fail = (res, code, message) => res.status(code).json({ success: false, message })
const findApplication = (id) => db.prepare('SELECT * FROM applications WHERE applicationId = ?').get(id)

// 1. Request Certificate
router.post('/applications', (req, res) => {
  const fields = ['name', 'phone', 'gender', 'city', 'state']
  const body = req.body || {}
  const missing = fields.filter((f) => typeof body[f] !== 'string' || !body[f].trim())
  if (missing.length) return fail(res, 400, `Missing required fields: ${missing.join(', ')}`)

  const applicationId = db.nextId('applications', 'applicationId', 'APP')
  db.prepare(`INSERT INTO applications (applicationId, name, phone, gender, city, state, submittedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(applicationId, ...fields.map((f) => body[f].trim()), new Date().toISOString())
  res.status(201).json({ success: true, message: 'Application submitted successfully!', applicationId, status: 'Pending' })
})

// 2. Track Application
router.get('/applications/track/:applicationId', (req, res) => {
  const a = findApplication(req.params.applicationId)
  if (!a) return fail(res, 404, 'Application not found')
  const { applicationId, name, status, submittedAt } = a
  res.json({ applicationId, name, status, submittedAt })
})

// 3. Verify Certificate
router.get('/certificates/verify/:certificateId', (req, res) => {
  const c = db.prepare(`SELECT c.certificateId, a.name, a.phone, c.issuedOn, c.status
    FROM certificates c JOIN applications a USING (applicationId) WHERE c.certificateId = ?`).get(req.params.certificateId)
  if (!c) return fail(res, 404, 'Certificate not found')
  res.json(c)
})

// 4. Admin Login
router.post('/admin/login', (req, res) => {
  const { username, password } = req.body || {}
  if (typeof username !== 'string' || typeof password !== 'string') return fail(res, 401, 'Invalid login')
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username)
  if (!admin || !bcrypt.compareSync(password, admin.password)) return fail(res, 401, 'Invalid login')
  res.json({ success: true, message: 'Login successful', token: createToken(username) })
})

// 5. Admin List Applications
router.get('/admin/applications', requireAdmin, (req, res) => {
  res.json(db.prepare('SELECT * FROM applications ORDER BY submittedAt').all())
})

// 6. Admin Approve Application
router.patch('/admin/applications/:applicationId/approve', requireAdmin, (req, res) => {
  const a = findApplication(req.params.applicationId)
  if (!a) return fail(res, 404, 'Application not found')
  if (a.status !== 'Pending') return fail(res, 409, `Application is already ${a.status}`)

  // Both changes succeed together or not at all
  const certificateId = db.transaction(() => {
    const id = db.nextId('certificates', 'certificateId', 'CERT')
    db.prepare("UPDATE applications SET status = 'Approved' WHERE applicationId = ?").run(a.applicationId)
    db.prepare('INSERT INTO certificates (certificateId, applicationId, issuedOn) VALUES (?, ?, ?)')
      .run(id, a.applicationId, new Date().toISOString().slice(0, 10))
    return id
  })()
  res.json({ success: true, message: 'Application approved', certificateId })
})

// 7. Admin Reject Application (reason is optional and is not stored: the model has no field for it)
router.patch('/admin/applications/:applicationId/reject', requireAdmin, (req, res) => {
  const a = findApplication(req.params.applicationId)
  if (!a) return fail(res, 404, 'Application not found')
  if (a.status !== 'Pending') return fail(res, 409, `Application is already ${a.status}`)
  db.prepare("UPDATE applications SET status = 'Rejected' WHERE applicationId = ?").run(a.applicationId)
  res.json({ success: true, message: 'Application rejected', reason: req.body?.reason })
})

// 8. Admin List Certificates
router.get('/admin/certificates', requireAdmin, (req, res) => {
  res.json(db.prepare(`SELECT c.certificateId, c.applicationId, a.name, a.phone, a.city, a.state, c.issuedOn, c.status
    FROM certificates c JOIN applications a USING (applicationId) ORDER BY c.certificateId`).all())
})

// 9. Admin Revoke Certificate (GET, as given in the task document)
router.get('/admin/certificates/:certificateId/revoke', requireAdmin, (req, res) => {
  const c = db.prepare('SELECT status FROM certificates WHERE certificateId = ?').get(req.params.certificateId)
  if (!c) return fail(res, 404, 'Certificate not found')
  if (c.status === 'Revoked') return fail(res, 409, 'Certificate is already Revoked')
  db.prepare("UPDATE certificates SET status = 'Revoked' WHERE certificateId = ?").run(req.params.certificateId)
  res.json({ success: true, message: 'Certificate revoked' })
})

module.exports = router
