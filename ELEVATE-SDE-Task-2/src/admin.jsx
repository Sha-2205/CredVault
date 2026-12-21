import { useState } from 'react'
import { NavLink, Navigate, useNavigate } from 'react-router-dom'
import { getApplications, getCertificates, issueCertificate, rejectApplication, revokeCertificate } from './api'
import { Badge } from './pages'

const AUTH = 'credvault-admin'

export function Login() {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [error, setError] = useState('')
  const go = useNavigate()
  function submit(e) {
    e.preventDefault()
    if (!u.trim() || !p) return setError('Username and password are required')
    if (u !== 'admin' || p !== 'admin') return setError('Invalid username or password')
    sessionStorage.setItem(AUTH, '1')
    go('/admin/applications')
  }
  return (
    <main className="page"><h1>Admin Login</h1>
      <form onSubmit={submit}>
        <label>Username<input value={u} onChange={(e) => setU(e.target.value)} /></label>
        <label>Password<input type="password" value={p} onChange={(e) => setP(e.target.value)} /></label>
        {error && <small className="error" role="alert">{error}</small>}
        <button className="btn">Login</button>
      </form>
    </main>
  )
}

function AdminPage({ title, heads, children, count }) {
  if (!sessionStorage.getItem(AUTH)) return <Navigate to="/admin/login" replace />
  return (
    <main className="dash">
      <div className="dashhead">
        <div><h1>Admin Dashboard</h1><h2>{title}</h2></div>
        <nav className="tabs">
          <NavLink to="/admin/applications">Applications</NavLink>
          <NavLink to="/admin/certificates">Certificates</NavLink>
        </nav>
      </div>
      <div className="scroll"><table>
        <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{count ? children : <tr><td colSpan={heads.length}>No {title.toLowerCase()} yet.</td></tr>}</tbody>
      </table></div>
    </main>
  )
}

export function Applications() {
  const [list, setList] = useState(getApplications)
  const act = (question, fn, id) => { if (!window.confirm(question)) return; fn(id); setList(getApplications()) }
  return (
    <AdminPage title="Applications" count={list.length} heads={['Application ID','Name','Phone','Gender','City','State','Status','Action']}>
      {list.map((a) => (
        <tr key={a.id}>
          <td>#{a.id}</td><td>{a.name}</td><td>{a.phone}</td><td>{a.gender}</td><td>{a.city}</td><td>{a.state}</td>
          <td><Badge s={a.status} /></td>
          <td>
            <button disabled={a.status !== 'Pending'} onClick={() => act('Approve this application?', issueCertificate, a.id)}>Issue</button>
            <button className="danger" disabled={a.status !== 'Pending'} onClick={() => act('Reject this application?', rejectApplication, a.id)}>Reject</button>
          </td>
        </tr>
      ))}
    </AdminPage>
  )
}

export function Certificates() {
  const [list, setList] = useState(getCertificates)
  return (
    <AdminPage title="Certificates" count={list.length} heads={['Certificate ID','Application ID','Name','Phone','City','State','Issued On','Status','Action']}>
      {list.map((c) => (
        <tr key={c.id}>
          <td>{c.id}</td><td>#{c.appId}</td><td>{c.name}</td><td>{c.phone}</td><td>{c.city}</td><td>{c.state}</td><td>{c.issuedOn}</td>
          <td><Badge s={c.status} /></td>
          <td><button className="danger" disabled={c.status === 'Revoked'} onClick={() => { if (!window.confirm('Revoke this certificate?')) return; revokeCertificate(c.id); setList(getCertificates()) }}>Revoke</button></td>
        </tr>
      ))}
    </AdminPage>
  )
}
