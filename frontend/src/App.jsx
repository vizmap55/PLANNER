import { Routes, Route, Navigate } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import DayPage from './pages/DayPage.jsx'
import GuestOnly from './components/GuestOnly.jsx'
import RequireAuth from './components/RequireAuth.jsx'

function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="/" element={<CalendarPage />} />
        <Route path="/day/:date" element={<DayPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
