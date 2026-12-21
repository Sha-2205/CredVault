import { ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function Header() {
  useLocation() // re-render on navigation so the login state stays current
  const go = useNavigate()
  const admin = sessionStorage.getItem('credvault-admin')
  const logout = () => { sessionStorage.removeItem('credvault-admin'); go('/admin/login') }
  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="CredVault"><ShieldCheck aria-hidden />CredVault</Link>
      <nav>
        <Link to="/">Home</Link>
        <Link to={admin ? '/admin/applications' : '/admin/login'}>Admin</Link>
        {admin && <button onClick={logout}>Logout</button>}
      </nav>
    </header>
  )
}
