const { DatabaseSync } = require('node:sqlite')
const { randomBytes, scryptSync, timingSafeEqual } = require('crypto')

// SQLite is built into Node.js, so nothing needs to be compiled
const db = new DatabaseSync(process.env.DB_FILE || 'database.sqlite')
db.exec('PRAGMA foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    applicationId TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    gender TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    submittedAt TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS certificates (
    certificateId TEXT PRIMARY KEY,
    applicationId TEXT NOT NULL UNIQUE REFERENCES applications(applicationId),
    issuedOn TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Valid' CHECK (status IN ('Valid', 'Revoked'))
  );
  CREATE TABLE IF NOT EXISTS admins (
    username TEXT PRIMARY KEY,
    password TEXT NOT NULL
  );
`)

// Passwords are stored as salt:hash, never as plain text
function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
}

function checkPassword(password, stored) {
  const salt = stored.split(':')[0]
  return timingSafeEqual(Buffer.from(hashPassword(password, salt)), Buffer.from(stored))
}

// Create the first admin if none exists
if (!db.prepare('SELECT 1 FROM admins').get()) {
  db.prepare('INSERT INTO admins (username, password) VALUES (?, ?)').run(
    process.env.ADMIN_USERNAME || 'admin',
    hashPassword(process.env.ADMIN_PASSWORD || 'admin')
  )
}

// IDs are sequential: APP-0001, CERT-0001. Rows are never deleted.
function nextId(prefix, table) {
  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get()
  return `${prefix}-${String(total + 1).padStart(4, '0')}`
}

module.exports = { db, nextId, checkPassword }
