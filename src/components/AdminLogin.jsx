import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import bcrypt from 'bcryptjs'
import { supabase } from '../supabaseClient'

function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data: admin, error: adminError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', username)
        .maybeSingle()

      if (adminError) {
        throw adminError
      }

      if (!admin) {
        setError('Invalid username or password')
        setLoading(false)
        return
      }

      const passwordMatch = bcrypt.compareSync(password, admin.password_hash)

      if (!passwordMatch) {
        setError('Invalid username or password')
        setLoading(false)
        return
      }

      localStorage.setItem('adminLoggedIn', 'true')
      navigate('/admin/dashboard')
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <div className="header-dark">
        <div className="container">
          Dept. of Marine Administration, Myanmar - Admin Panel
        </div>
      </div>

      <div className="login-container">
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Admin Login</h2>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div style={{ color: '#dc3545', marginBottom: '15px', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '4px' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <a href="/" style={{ color: '#007bff' }}>Back to Verification</a>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
