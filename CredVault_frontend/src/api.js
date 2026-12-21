// Dummy data layer. In the next task, replace these functions with backend calls.
const KEY = 'credvault-v2'
const seed = { applications: [], certificates: [] }
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(seed) } catch { return structuredClone(seed) } }
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db))
const today = () => new Date().toLocaleDateString('en-CA')
const nextId = (prefix, list) => `${prefix}-${String(list.length + 1).padStart(4, '0')}`
const clean = (id) => id.trim().replace(/^#/, '').toUpperCase()

export const getApplications = () => load().applications
export const getCertificates = () => load().certificates
export const findApplication = (id) => load().applications.find((a) => a.id === clean(id))
export const findCertificate = (id) => load().certificates.find((c) => c.id === clean(id))

export function submitApplication(form) {
  const db = load()
  const app = { ...form, id: nextId('APP', db.applications), status: 'Pending', date: today() }
  db.applications.push(app); save(db)
  return app
}
export function issueCertificate(appId) {
  const db = load()
  const a = db.applications.find((x) => x.id === appId)
  if (!a || a.status !== 'Pending') return
  a.status = 'Approved'
  const { name, phone, city, state } = a
  db.certificates.push({ id: nextId('CERT', db.certificates), appId, name, phone, city, state, issuedOn: today(), status: 'Valid' })
  save(db)
}
export function rejectApplication(appId) {
  const db = load()
  const a = db.applications.find((x) => x.id === appId)
  if (a?.status === 'Pending') { a.status = 'Rejected'; save(db) }
}
export function revokeCertificate(id) {
  const db = load()
  const c = db.certificates.find((x) => x.id === id)
  if (c) { c.status = 'Revoked'; save(db) }
}
