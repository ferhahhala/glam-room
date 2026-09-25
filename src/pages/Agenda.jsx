import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './Agenda.css'

function Agenda() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
 const getLocalDate = () => {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const [selectedDate, setSelectedDate] = useState(getLocalDate())

  useEffect(() => {
    const loadAppointments = async () => {
      setLoading(true)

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
        .eq('appointment_date', selectedDate)
        .order('start_time', { ascending: true })

      if (error) {
        console.error(error)
        setAppointments([])
        setLoading(false)
        return
      }

      setAppointments(data || [])
      setLoading(false)
    }

    loadAppointments()
  }, [selectedDate])

  const changeDate = (days) => {
  const date = new Date(`${selectedDate}T12:00:00`)
  date.setDate(date.getDate() + days)

  setSelectedDate(date.toISOString().split('T')[0])
}

const goToToday = () => {
  setSelectedDate(getLocalDate())
}
  const formatDate = (date) => {
    return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  }

  return (
    <main className="agenda-page">
      <header className="agenda-header">
        <div>
          <h1>Agenda</h1>
          <p>Vos rendez-vous</p>
        </div>
      </header>

      <section className="agenda-content">

       <div className="agenda-date-selector">
  <button
    type="button"
    onClick={() => changeDate(-1)}
  >
    ‹
  </button>

  <button
    type="button"
    className="today-button"
    onClick={goToToday}
  >
    Aujourd'hui
  </button>

  <div>
    <strong>{formatDate(selectedDate)}</strong>
  </div>

  <button
    type="button"
    onClick={() => changeDate(1)}
  >
    ›
  </button>
</div>
        {loading ? (
          <div className="agenda-placeholder">
            <span>📅</span>
            <h2>Chargement...</h2>
          </div>
        ) : appointments.length === 0 ? (
          <div className="agenda-placeholder">
            <span>📅</span>
            <h2>Aucun rendez-vous</h2>
            <p>Aucun rendez-vous pour cette journée.</p>
          </div>
        ) : (
          appointments.map((appointment) => (
            <div
  key={appointment.id}
  className="agenda-appointment"
  onClick={() => {
    window.location.href = `/appointments/${appointment.id}`
  }}
>
              <strong>
                {appointment.start_time.slice(0, 5)}
              </strong>

              <div>
                <h3>
                  {appointment.clients?.name}
                </h3>

                <p>
                  {appointment.service_name}
                </p>

                <span>
                  {appointment.category === 'bride'
                    ? '♙ Mariée'
                    : '♥ Invitée'}
                </span>
              </div>
            </div>
          ))
        )}

      </section>
    </main>
  )
}

export default Agenda