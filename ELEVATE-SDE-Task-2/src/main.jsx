import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Home, RequestPage, TrackPage, VerifyPage } from './pages'
import { Login, Applications, Certificates } from './admin'
import Header from './Header'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Header />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/request" element={<RequestPage />} />
      <Route path="/track" element={<TrackPage />} />
      <Route path="/verify" element={<VerifyPage />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin/applications" element={<Applications />} />
      <Route path="/admin/certificates" element={<Certificates />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
)
