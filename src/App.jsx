import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage    from './pages/LandingPage'
import AdminLogin     from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <Routes>
      <Route path="/"             element={<LandingPage />} />
      <Route path="/admin/login"  element={<AdminLogin />} />
      <Route path="/admin"        element={<AdminDashboard />} />
      <Route path="*"             element={<Navigate to="/" replace />} />
    </Routes>
  )
}
