const path = require('path')
const Database = require('better-sqlite3')
const bcrypt = require('bcryptjs')

const db = new Database(path.join(__dirname, 'credvault.db'))
db.pragma('foreign_keys = ON')
db.exec(`
CREATE TABLE IF NOT EXISTS applications (
  applicationId TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  gender TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected')),
  submittedAt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS certificates (
  certificateId TEXT PRIMARY KEY,
  applicationId TEXT NOT NULL UNIQUE REFERENCES applications(applicationId),
  issuedOn TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Valid' CHECK (status IN ('Valid','Revoked'))
);
CREATE TABLE IF NOT EXISTS admins (
  username TEXT PRIMARY KEY,
  password TEXT NOT NULL
);`)

// Default admin (admin / admin, as in Task 2). The password is stored hashed.
db.prepare('INSERT OR IGNORE INTO admins VALUES (?, ?)').run('admin', bcrypt.hashSync('admin', 10))

// Next sequential ID, e.g. APP-0001 or CERT-0001
db.nextId = (table, column, prefix) => {
  const { n } = db.prepare(`SELECT COALESCE(MAX(CAST(SUBSTR(${column}, ${prefix.length + 2}) AS INTEGER)), 0) + 1 AS n FROM ${table}`).get()
  return `${prefix}-${String(n).padStart(4, '0')}`
}

module.exports = db
