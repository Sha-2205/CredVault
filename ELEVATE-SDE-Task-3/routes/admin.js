const router = require('express').Router()
const { db, nextId, checkPassword } = require('../db')
const { createToken, requireAdmin } = require('../auth')
const { cleanId, today } = require('../utils')

const findApplication = (id) =>
  db.prepare('SELECT * FROM applications WHERE applicationId = ?').get(cleanId(id))

const setApplicationStatus = (status, id) =>
  db.prepare('UPDATE applications SET status = ? WHERE applicationId = ?').run(status, id)

// Sends 404 or 409 unless the application exists and is still Pending
function requirePending(req, res, next) {
  const application = findApplication(req.params.applicationId)
  if (!application) return res.status(404).json({ success: false, message: 'Application not found' })
  if (application.status !== 'Pending') {
    return res.status(409).json({ success: false, message: `Application is already ${application.status}` })
  }
  req.application = application
  next()
}

// Both writes succeed together or not at all
function approve(applicationId) {
  db.exec('BEGIN')
  try {
    const certificateId = nextId('CERT', 'certificates')
    setApplicationStatus('Approved', applicationId)
    db.prepare("INSERT INTO certificates (certificateId, applicationId, issuedOn, status) VALUES (?, ?, ?, 'Valid')")
      .run(certificateId, applicationId, today())
    db.exec('COMMIT')
    return certificateId
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

// 4. Admin login
router.post('/login', (req, res) => {
  const { username, password } = req.body || {}
  const admin = typeof username === 'string' && typeof password === 'string'
    ? db.prepare('SELECT * FROM admins WHERE username = ?').get(username)
    : null

  if (!admin || !checkPassword(password, admin.password)) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' })
  }
  res.json({ success: true, message: 'Login successful', token: createToken(admin.username) })
})

// Every route below needs a valid token
router.use(requireAdmin)

// 5. List applications
router.get('/applications', (req, res) => {
  res.json(db.prepare('SELECT * FROM applications ORDER BY rowid').all())
})

// 6. Approve application
router.patch('/applications/:applicationId/approve', requirePending, (req, res) => {
  const { applicationId } = req.application
  const certificateId = approve(applicationId)
  res.json({ success: true, message: 'Application approved', applicationId, certificateId, status: 'Approved' })
})

// 7. Reject application (reason is optional and returned, not stored)
router.patch('/applications/:applicationId/reject', requirePending, (req, res) => {
  const { applicationId } = req.application
  setApplicationStatus('Rejected', applicationId)
  res.json({
    success: true,
    message: 'Application rejected',
    applicationId,
    status: 'Rejected',
    reason: req.body?.reason
  })
})

// 8. List certificates, with applicant details for the admin table
router.get('/certificates', (req, res) => {
  res.json(db.prepare(`
    SELECT c.certificateId, c.applicationId, a.name, a.phone, a.city, a.state, c.issuedOn, c.status
    FROM certificates c JOIN applications a ON a.applicationId = c.applicationId
    ORDER BY c.rowid
  `).all())
})

// 9. Revoke certificate (GET, as given in the task document)
router.get('/certificates/:certificateId/revoke', (req, res) => {
  const certificateId = cleanId(req.params.certificateId)
  const certificate = db.prepare('SELECT status FROM certificates WHERE certificateId = ?').get(certificateId)

  if (!certificate) return res.status(404).json({ success: false, message: 'Certificate not found' })
  if (certificate.status === 'Revoked') {
    return res.status(409).json({ success: false, message: 'Certificate is already Revoked' })
  }

  db.prepare("UPDATE certificates SET status = 'Revoked' WHERE certificateId = ?").run(certificateId)
  res.json({ success: true, message: 'Certificate revoked', certificateId, status: 'Revoked' })
})

module.exports = router
