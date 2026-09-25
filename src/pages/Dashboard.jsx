import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './Dashboard.css'
function Dashboard() {
  const [todayAppointments, setTodayAppointments] = useState([])
  const [loading, setLoading] = useState(true)
const [todayCount, setTodayCount] = useState(0)
const [brideCount, setBrideCount] = useState(0)
const [guestCount, setGuestCount] = useState(0)
const [todayDeposits, setTodayDeposits] = useState(0)
   useEffect(() => {
    const loadTodayAppointments = async () => {
  const today = new Date().toLocaleDateString('en-CA')

   const { data, error } = await supabase
    .from('appointments')
    .select(`
      id,
      appointment_date,
      start_time,
      end_time,
      category,
      service_name,
      status,
      deposit,
      clients (
        name
      )
    `)
    .eq('appointment_date', today)
  .neq('status', 'cancelled')
    .order('start_time', { ascending: true })

 if (error) {
    console.error(error)
    setLoading(false)
    return
  }

  setTodayAppointments(data || [])
  setTodayCount(data?.length || 0)
  setBrideCount(
  data?.filter((appointment) => appointment.category === 'bride').length || 0
)
setGuestCount(
  data?.filter((appointment) => appointment.category === 'guest').length || 0
)
setTodayDeposits(
  data?.reduce((total, appointment) => total + (appointment.deposit || 0), 0) || 0
)
  setLoading(false)
}

    loadTodayAppointments()
  }, [])

  return (
    <main className="dashboard-page">

      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <button className="menu-button">☰</button>
          <span className="header-logo">GLAM ROOM</span>
        </div>

        <div className="header-avatar">
          👩🏻
        </div>
      </header>


      {/* Main content */}
      <section className="dashboard-content">

        {/* Greeting */}
        <div className="dashboard-greeting">
          <h1>Bonjour 👋</h1>
          <p>
  Aujourd'hui —{' '}
  {new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })}
</p>
        </div>


        {/* Statistics */}
        <div className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon">♙</div>

            <div className="stat-info">
              <strong>{brideCount}</strong>
              <span>Mariées</span>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon heart">♥</div>

            <div className="stat-info">
              <strong>{guestCount}</strong>
              <span>Invitées</span>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon">▣</div>

            <div className="stat-info">
             <strong>{todayCount}</strong>
              <span>Rendez-vous<br />aujourd'hui</span>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon">◉</div>

            <div className="stat-info">
              <strong>{todayDeposits.toLocaleString()} DA</strong>
              <span>Acomptes</span>
            </div>
          </div>

        </div>


        {/* Next appointment */}
        <section className="next-appointment">

          <div className="section-title">
            <h2>PROCHAIN RENDEZ-VOUS</h2>
          </div>

         <div className="appointment-card">
  {loading ? (
    <div className="appointment-loading">
      Chargement...
    </div>
  ) : todayAppointments.length === 0 ? (
    <div className="appointment-loading">
      Aucun rendez-vous aujourd'hui
    </div>
  ) : (
    <>
      <div className="appointment-time">
        <strong>
          {todayAppointments[0].start_time.slice(0, 5)}
        </strong>
      </div>

      <div className="appointment-client">
        <div className="client-avatar">👩🏻</div>

        <div>
          <strong>
            {todayAppointments[0].clients?.name}
          </strong>

          <div className="client-details">
            <span
              className={`badge ${
                todayAppointments[0].category === 'bride'
                  ? 'bride'
                  : 'guest'
              }`}
            >
              {todayAppointments[0].category === 'bride'
                ? '♙ Mariée'
                : '♥ Invitée'}
            </span>

            <span className="service">
              ✂ {todayAppointments[0].service_name}
            </span>
          </div>
        </div>
      </div>

      <span
        className={`status ${todayAppointments[0].status}`}
      >
        {todayAppointments[0].status === 'confirmed'
          ? '✓ Confirmé'
          : todayAppointments[0].status === 'pending'
          ? '⏳ En attente'
          : todayAppointments[0].status === 'completed'
          ? '✓ Terminé'
          : '✕ Annulé'}
      </span>
    </>
  )}
</div>

        </section>


        {/* Actions */}
        <div className="dashboard-actions">

         <button
  className="new-appointment-button"
  onClick={() => window.location.href = '/appointments/new'}
>
  + Nouveau rendez-vous
</button>

          <button
            className="secondary-action"
            onClick={() => window.location.href = '/agenda'}
          >
            Voir l'agenda
          </button>

        </div>

      </section>


      {/* Bottom navigation */}
      <nav className="bottom-navigation">

        <button className="nav-item active">
          <span>⌂</span>
          <small>Accueil</small>
        </button>

       <button
  className="nav-item"
  onClick={() => window.location.href = '/agenda'}
>
  <span>□</span>
  <small>Agenda</small>
</button>

       <button
  className="nav-item"
  onClick={() => window.location.href = '/clients'}
>
  <span>♙</span>
  <small>Clientes</small>
</button>

       <button
  className="nav-item"
  onClick={() => {
    window.location.href = '/settings'
  }}
>
  <span>⋯</span>
  <small>Plus</small>
</button>

      </nav>

    </main>
  )
}

export default Dashboard