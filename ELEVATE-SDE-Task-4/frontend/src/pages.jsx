import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FilePlus2, Search, BadgeCheck, ShieldCheck } from 'lucide-react'
import { submitApplication, trackApplication, verifyCertificate } from './api'

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal']

export const Badge = ({ s }) => <span className={`badge ${s.replace(' ', '')}`}>{s}</span>

const Page = ({ title, children }) => (
  <main className="page"><h1>{title}</h1>{children}</main>
)

export const Home = () => (
  <main className="home">
    <section>
      <h1>CredVault</h1>
      <p>Certificate Issuing &amp; Verification Platform</p>
      <nav>
        <Link to="/request"><FilePlus2 aria-hidden />Request Certificate</Link>
        <Link to="/track"><Search aria-hidden />Track Application</Link>
        <Link to="/verify"><BadgeCheck aria-hidden />Verify Certificate</Link>
      </nav>
    </section>
    <div className="art" aria-hidden="true">
      <div className="paper"><i /><i /><i /><ShieldCheck size={72} strokeWidth={1.4} /></div>
    </div>
  </main>
)

const empty = { name: '', phone: '', gender: '', city: '', state: '' }
const fmt = (iso) => new Date(iso).toLocaleDateString('en-CA')

export function RequestPage() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [appId, setAppId] = useState('')
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setAppId(''); setServerError('') }

  async function submit(e) {
    e.preventDefault()
    const found = {}
    for (const k in empty) if (!form[k].trim()) found[k] = `${k[0].toUpperCase() + k.slice(1)} is required`
    if (!found.phone && !/^\d{10}$/.test(form.phone.trim())) found.phone = 'Enter a 10-digit phone number'
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true); setServerError('')
    try {
      const res = await submitApplication(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])))
      setAppId(res.applicationId)
      setForm(empty)
    } catch (err) { setServerError(err.message) } finally { setLoading(false) }
  }
  const err = (k) => errors[k] && <small className="error">{errors[k]}</small>
  const input = (name, label, type = 'text') => (
    <div><label>{label}<input name={name} type={type} value={form[name]} onChange={set} /></label>{err(name)}</div>
  )

  return (
    <Page title="Request Certificate">
      <form onSubmit={submit} noValidate>
        {input('name', 'Name')}
        {input('phone', 'Phone', 'tel')}
        <fieldset><legend>Gender</legend>
          {['Male', 'Female', 'Other'].map((g) => (
            <label key={g} className="radio"><input type="radio" name="gender" value={g} checked={form.gender === g} onChange={set} />{g}</label>
          ))}
          {err('gender')}
        </fieldset>
        {input('city', 'City')}
        <div><label>State
          <select name="state" value={form.state} onChange={set}>
            <option value="">Select State</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select></label>{err('state')}
        </div>
        <button className="btn" disabled={loading}>{loading ? 'Submitting…' : 'Submit'}</button>
      </form>
      {serverError && <div className="fail" role="alert">{serverError}</div>}
      {appId && <div className="success" role="status"><p>Application submitted successfully!</p><p><b>Application ID: #{appId}</b></p></div>}
    </Page>
  )
}

function Lookup({ title, label, button, find, rows, missing }) {
  const [id, setId] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  async function submit(e) {
    e.preventDefault()
    if (!id.trim()) return setResult({ error: `${label} is required` })
    setLoading(true); setResult(null)
    try { setResult({ record: await find(id) }) }
    catch (err) { setResult(err.status === 404 ? { error: missing, notFound: true } : { error: err.message }) }
    finally { setLoading(false) }
  }
  return (
    <Page title={title}>
      <form onSubmit={submit}>
        <label>{label}<input placeholder={title === 'Verify Certificate' ? 'e.g. CERT-0001' : 'e.g. #APP-0001'} value={id} onChange={(e) => { setId(e.target.value); setResult(null) }} /></label>
        <button className="btn" disabled={loading}>{loading ? 'Checking…' : button}</button>
      </form>
      {result?.error && <div className="fail" role="alert">{result.notFound && title === 'Verify Certificate' && <Badge s="Not Found" />} {result.error}</div>}
      {result?.record && <dl className="card">{rows(result.record).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </Page>
  )
}

export const TrackPage = () => (
  <Lookup key="track" title="Track Application" label="Application ID" button="Track" find={trackApplication}
    missing="No application exists with this ID."
    rows={(a) => [['Name', a.name], ['Status', <Badge s={a.status} />], ['Submission Date', fmt(a.submittedAt)]]} />
)
export const VerifyPage = () => (
  <Lookup key="verify" title="Verify Certificate" label="Certificate ID" button="Verify" find={verifyCertificate}
    missing="No certificate exists with this ID."
    rows={(c) => [['Name', c.name], ['Phone', c.phone], ['Issued on Date', c.issuedOn], ['Status', <Badge s={c.status} />]]} />
)
