import { Navigate, Route, Routes } from 'react-router-dom'
import { Box, CircularProgress } from '@mui/material'
import { SessionProvider, useSession } from './lib/session'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MyPicks from './pages/MyPicks'
import Board from './pages/Board'
import Consensus from './pages/Consensus'
import SideBets from './pages/SideBets'
import Admin from './pages/Admin'

function Protected({ children, adminOnly = false }) {
  const { isAuthed, member, config } = useSession()
  if (!isAuthed) return <Navigate to="/login" replace />
  if (!config) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    )
  }
  if (adminOnly && !member?.isAdmin) return <Navigate to="/" replace />
  return children
}

function Shell() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/picks" element={<MyPicks />} />
        <Route path="/board" element={<Board />} />
        <Route path="/consensus" element={<Consensus />} />
        <Route path="/side-bets" element={<SideBets />} />
        <Route
          path="/admin"
          element={
            <Protected adminOnly>
              <Admin />
            </Protected>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <SessionProvider>
      <Shell />
    </SessionProvider>
  )
}
