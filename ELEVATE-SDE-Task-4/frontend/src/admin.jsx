import { useCallback, useEffect, useState } from 'react'
import { NavLink, Navigate, useNavigate } from 'react-router-dom'
import * as api from './api'
import { Badge } from './pages'

export function Login() {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const go = useNavigate()
  async function submit(e) {
    e.preventDefault()
    if (!u.trim() || !p) return setError('Username and password are required')
    setLoading(true); setError('')
    try {
      api.setToken((await api.login(u.trim(), p)).token)
      go('/admin/applications')
    } catch (err) { setError(err.status === 401 ? 'Invalid username or password' : err.message) } finally { setLoading(false) }
  }
  return (
    <main className="page"><h1>Admin Login</h1>
      <form onSubmit={submit}>
        <label>Username<input value={u} onChange={(e) => setU(e.target.value)} /></label>
        <label>Password<input type="password" value={p} onChange={(e) => setP(e.target.value)} /></label>
        {error && <small className="error" role="alert">{error}</small>}
        <button className="btn" disabled={loading}>{loading ? 'Logging in…' : 'Login'}</button>
      </form>
    </main>
  )
}

// Loads a list from the API and runs confirmed admin actions. A 401 sends the admin back to login.
function useAdminList(fetcher) {
  const go = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const handle = useCallback((err) => {
    if (err.status === 401) { api.clearToken(); go('/admin/login') } else setError(err.message)
  }, [go])
  const reload = useCallback(() => fetcher().then((d) => { setList(d); setError('') }).catch(handle).finally(() => setLoading(false)), [fetcher, handle])
  useEffect(() => { if (api.getToken()) reload() }, [reload])
  async function run(question, action, success) {
    if (!window.confirm(question)) return
    setError(''); setNotice('')
    try { setNotice(success(await action())); await reload() } catch (err) { handle(err) }
  }
  return { list, loading, error, notice, run }
}

function AdminPage({ title, heads, data, children }) {
  if (!api.getToken()) return <Navigate to="/admin/login" replace />
  const { list, loading, error, notice } = data
  return (
    <main className="dash">
      <div className="dashhead">
        <div><h1>Admin Dashboard</h1><h2>{title}</h2></div>
        <nav className="tabs">
          <NavLink to="/admin/applications">Applications</NavLink>
          <NavLink to="/admin/certificates">Certificates</NavLink>
        </nav>
      </div>
      {notice && <div className="success" role="status">{notice}</div>}
      {error && <div className="fail" role="alert">{error}</div>}
      <div className="scroll"><table>
        <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{list.length ? children : <tr><td colSpan={heads.length}>{loading ? 'Loading…' : `No ${title.toLowerCase()} yet.`}</td></tr>}</tbody>
      </table></div>
    </main>
  )
}

export function Applications() {
  const data = useAdminList(api.getApplications)
  const { run } = data
  return (
    <AdminPage title="Applications" data={data} heads={['Application ID','Name','Phone','Gender','City','State','Status','Action']}>
      {data.list.map((a) => (
        <tr key={a.applicationId}>
          <td>#{a.applicationId}</td><td>{a.name}</td><td>{a.phone}</td><td>{a.gender}</td><td>{a.city}</td><td>{a.state}</td>
          <td><Badge s={a.status} /></td>
          <td>
            <button disabled={a.status !== 'Pending'} onClick={() => run('Approve this application?', () => api.approveApplication(a.applicationId), (r) => `Application #${a.applicationId} approved. Certificate ID: ${r.certificateId}`)}>Issue</button>
            <button className="danger" disabled={a.status !== 'Pending'} onClick={() => run('Reject this application?', () => api.rejectApplication(a.applicationId), () => `Application #${a.applicationId} rejected.`)}>Reject</button>
          </td>
        </tr>
      ))}
    </AdminPage>
  )
}

export function Certificates() {
  const data = useAdminList(api.getCertificates)
  const { run } = data
  return (
    <AdminPage title="Certificates" data={data} heads={['Certificate ID','Application ID','Name','Phone','City','State','Issued On','Status','Action']}>
      {data.list.map((c) => (
        <tr key={c.certificateId}>
          <td>{c.certificateId}</td><td>#{c.applicationId}</td><td>{c.name}</td><td>{c.phone}</td><td>{c.city}</td><td>{c.state}</td><td>{c.issuedOn}</td>
          <td><Badge s={c.status} /></td>
          <td><button className="danger" disabled={c.status === 'Revoked'} onClick={() => run('Revoke this certificate?', () => api.revokeCertificate(c.certificateId), () => `Certificate ${c.certificateId} revoked.`)}>Revoke</button></td>
        </tr>
      ))}
    </AdminPage>
  )
}
