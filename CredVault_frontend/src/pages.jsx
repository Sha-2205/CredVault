import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FilePlus2, Search, BadgeCheck, ShieldCheck } from 'lucide-react'
import { submitApplication, findApplication, findCertificate } from './api'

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

export function RequestPage() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [appId, setAppId] = useState('')
  const set = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setAppId('') }

  function submit(e) {
    e.preventDefault()
    const found = {}
    for (const k in empty) if (!form[k].trim()) found[k] = `${k[0].toUpperCase() + k.slice(1)} is required`
    if (!found.phone && !/^\d{10}$/.test(form.phone.trim())) found.phone = 'Enter a 10-digit phone number'
    setErrors(found)
    if (Object.keys(found).length) return
    setAppId(submitApplication(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))).id)
    setForm(empty)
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
        <button className="btn">Submit</button>
      </form>
      {appId && <div className="success" role="status"><p>Application submitted successfully!</p><p><b>Application ID: #{appId}</b></p></div>}
    </Page>
  )
}

function Lookup({ title, label, button, find, rows, missing }) {
  const [id, setId] = useState('')
  const [result, setResult] = useState(null)
  function submit(e) {
    e.preventDefault()
    if (!id.trim()) return setResult({ error: `${label} is required` })
    const record = find(id)
    setResult(record ? { record } : { error: missing, notFound: true })
  }
  return (
    <Page title={title}>
      <form onSubmit={submit}>
        <label>{label}<input placeholder={title === 'Verify Certificate' ? 'e.g. CERT-0001' : 'e.g. #APP-0001'} value={id} onChange={(e) => { setId(e.target.value); setResult(null) }} /></label>
        <button className="btn">{button}</button>
      </form>
      {result?.error && <div className="fail" role="alert">{result.notFound && title === 'Verify Certificate' && <Badge s="Not Found" />} {result.error}</div>}
      {result?.record && <dl className="card">{rows(result.record).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </Page>
  )
}

export const TrackPage = () => (
  <Lookup key="track" title="Track Application" label="Application ID" button="Track" find={findApplication}
    missing="No application exists with this ID."
    rows={(a) => [['Name', a.name], ['Status', <Badge s={a.status} />], ['Submission Date', a.date]]} />
)
export const VerifyPage = () => (
  <Lookup key="verify" title="Verify Certificate" label="Certificate ID" button="Verify" find={findCertificate}
    missing="No certificate exists with this ID."
    rows={(c) => [['Name', c.name], ['Phone', c.phone], ['Issued on Date', c.issuedOn], ['Status', <Badge s={c.status} />]]} />
)
