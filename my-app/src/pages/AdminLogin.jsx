import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import './css/AdminLogin.css'

const AdminLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
      const { data } = await axios.post(`${API}/auth/login`, { email, password })

      if (!data.isAdmin) {
        setError('Access Denied: You are not an admin.')
        setLoading(false)
        return
      }

      localStorage.setItem('ishani_user', JSON.stringify(data))
      localStorage.setItem('ishani_token', data.token)

      window.location.href = '/admin'
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <h1>ANSHIÉ's GLAM</h1>
          <p>Admin Panel</p>
        </div>

        <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
          <h2>Admin Login</h2>
          <p className="admin-login-subtitle">Sign in to manage your store</p>

          {error && <div className="admin-login-error">{error}</div>}

          <div className="admin-input-group">
            <label htmlFor="adminEmail">Email Address</label>
            <input
              id="adminEmail"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-input-group">
            <label htmlFor="adminPassword">Password</label>
            <div className="admin-password-field">
              <input
                id="adminPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-toggle-password"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
          >
            {loading ? <span className="admin-spinner" /> : null}
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p className="admin-login-footer">
            © {new Date().getFullYear()} ANSHIÉ's GLAM. All rights reserved.
          </p>
        </form>
      </div>
    </div>
  )
}

export default AdminLogin