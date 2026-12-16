import { Routes, Route, Navigate } from 'react-router'
import Login from './components/Login'
import Todos from './components/Todos'
import Users from './components/Users'
import ProtectedRoute from './routes/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import type { User } from './types/user'
import '@fontsource-variable/inter'
import '@fontsource-variable/raleway'
import './App.css'

const getHomePath = (user: Pick<User, 'userType'>) =>
  user.userType === 'admin' ? '/users' : '/todos'

function LoginPage() {
  const { signIn, user: loggedInUser } = useAuth()

  if (loggedInUser) return <Navigate to={getHomePath(loggedInUser)} replace />

  return <Login onSuccess={signIn} />
}

function App() {
  return (
    <Routes>
      <Route path='/' element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path='/todos' element={<Todos />} />
        <Route path='/users' element={<Users />} />
      </Route>
    </Routes>
  )
}

export default App
