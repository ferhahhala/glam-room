import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './ClientDetails.css'

function ClientDetails() {
  const [client, setClient] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const clientId = window.location.pathname.split('/')[2]

  useEffect(() => {
    const loadClient = async () => {
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select(`
          id,
          name,
          phone,
          notes,
          created_at
        `)
        .eq('id', clientId)
        .single()

      if (clientError) {
        console.error(clientError)
        setLoading(false)
        return
      }

      const { data: appointmentData, error: appointmentError } =
        await supabase
          .from('appointments')
          .select(`
            id,
            appointment_date,
            start_time,
            end_time,
            category,
            service_name,
            status,
            deposit
          `)
          .eq('client_id', clientId)
          .order('appointment_date', { ascending: false })
          .order('start_time', { ascending: false })

      if (appointmentError) {
        console.error(appointmentError)
      }

      setClient(clientData)
      setAppointments(appointmentData || [])
      setLoading(false)
    }

    loadClient()
  }, [clientId])

  if (loading) {
    return (
      <main className="client-details-page">
        <div className="client-details-card">
          <h2>Chargement...</h2>
        </div>
      </main>
    )
  }

  if (!client) {
    return (
      <main className="client-details-page">
        <div className="client-details-card">
          <h2>Cliente introuvable</h2>
        </div>
      </main>
    )
  }

  return (
    <main className="client-details-page">
      <header className="client-details-header">
        <button
          type="button"
          onClick={() => window.location.href = '/clients'}
        >
          ‹ Retour
        </button>

        <h1>{client.name}</h1>
        <p>Fiche cliente</p>
      </header>

      <section className="client-details-card">
        <div className="client-details-avatar">
          👩🏻
        </div>

        <h2>{client.name}</h2>

        {client.phone && (
          <p>{client.phone}</p>
        )}
      </section>

      <section className="client-history">
        <h2>Historique des rendez-vous</h2>

        {appointments.length === 0 ? (
          <p className="empty-history">
            Aucun rendez-vous.
          </p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="history-card"
            >
              <div>
                <strong>
                  {new Date(
                    `${appointment.appointment_date}T12:00:00`
                  ).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </strong>

                <p>
                  {appointment.start_time.slice(0, 5)}
                  {appointment.end_time
                    ? ` — ${appointment.end_time.slice(0, 5)}`
                    : ''}
                </p>
              </div>

              <div>
                <strong>
                  {appointment.service_name || 'Service'}
                </strong>

                <p>
                  {appointment.category === 'bride'
                    ? '♙ Mariée'
                    : '♥ Invitée'}
                </p>

                <p>
                  Acompte : {Number(appointment.deposit || 0)} DA
                </p>
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  )
}

export default ClientDetails