import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'
import loginPhoto from './assets/glam-room-login-photo.jpg'

import Dashboard from './pages/Dashboard'
import Agenda from './pages/Agenda'
import Clients from './pages/Clients'
import ClientDetails from './pages/ClientDetails'
import NewAppointment from './pages/NewAppointment'
import NewClient from './pages/NewClient'
import AppointmentDetails from './pages/AppointmentDetails'
import EditAppointment from './pages/EditAppointment'
import Settings from './pages/Settings'
function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession()

      if (data.session) {
        setLoggedIn(true)
      }
    }

    checkSession()
  }, [])

  const handleLogin = async (event) => {
    event.preventDefault()

    setError('')
    setMessage('')

    if (!email || !password) {
      setError('Veuillez remplir tous les champs.')
      return
    }

    setLoading(true)

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    setLoading(false)

    if (loginError) {
      setError('Email ou mot de passe incorrect.')
      return
    }

    setMessage('Connexion réussie.')
    setLoggedIn(true)
  }

  const handleForgotPassword = async () => {
    setError('')
    setMessage('')

    if (!email) {
      setError('Veuillez entrer votre email.')
      return
    }

    const { error: resetError } =
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })

    if (resetError) {
      setError(
        'Impossible d’envoyer le lien de réinitialisation.'
      )
      return
    }

    setMessage(
      'Un lien de réinitialisation a été envoyé à votre email.'
    )
  }

  /*
   * =========================
   * ROUTES
   * =========================
   */

  // Nouvelle cliente
  if (
    window.location.pathname === '/clients/new' &&
    loggedIn
  ) {
    return <NewClient />
  }

  // Détails d'une cliente
  if (
    window.location.pathname.startsWith('/clients/') &&
    loggedIn
  ) {
    return <ClientDetails />
  }

  // Liste des clientes
  if (
    window.location.pathname === '/clients' &&
    loggedIn
  ) {
    return <Clients />
  }

  // Agenda
  if (
    window.location.pathname === '/agenda' &&
    loggedIn
  ) {
    return <Agenda />
  }

  // Nouveau rendez-vous
  if (
    window.location.pathname === '/appointments/new' &&
    loggedIn
  ) {
    return <NewAppointment />
  }

// Modifier un rendez-vous
if (
  window.location.pathname.match(/^\/appointments\/[^/]+\/edit$/) &&
  loggedIn
) {
  return <EditAppointment />
}

// Détails d'un rendez-vous
if (
  window.location.pathname.match(/^\/appointments\/[^/]+$/) &&
  loggedIn
) {
  return <AppointmentDetails />
}
// Settings
if (
  window.location.pathname === '/settings' &&
  loggedIn
) {
  return <Settings />
}

// Dashboard
if (loggedIn) {
  return <Dashboard />
}
 
  /*
   * =========================
   * LOGIN
   * =========================
   */

  return (
    <main className="login-page">
      <section className="login-image-section">
        <img
          src={loginPhoto}
          alt="GLAM ROOM"
          className="login-image"
        />
      </section>

      <section className="login-form-section">
        <div className="login-content">

          <div className="brand">
            <h1>GLAM ROOM</h1>
            <p>Beauty & Hair</p>
          </div>

          <form
            onSubmit={handleLogin}
            className="login-form"
          >
            <div className="input-wrapper">
              <span className="input-icon">♙</span>

              <input
                type="email"
                placeholder="Email / Téléphone"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                autoComplete="email"
              />
            </div>

            <div className="input-wrapper">
              <span className="input-icon">♙</span>

              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading
                ? 'Connexion...'
                : 'Se connecter'}
            </button>
          </form>

          <button
            type="button"
            className="forgot-password"
            onClick={handleForgotPassword}
          >
            Mot de passe oublié ?
          </button>

          {error && (
            <p className="login-message login-error">
              {error}
            </p>
          )}

          {message && (
            <p className="login-message login-success">
              {message}
            </p>
          )}

        </div>
      </section>
    </main>
  )
}

export default App