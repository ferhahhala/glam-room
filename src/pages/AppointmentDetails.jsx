import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './AppointmentDetails.css'

function AppointmentDetails() {
  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  const appointmentId = window.location.pathname.split('/')[2]

  useEffect(() => {
    const loadAppointment = async () => {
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
          notes,
          clients (
            id,
            name,
            phone
          )
        `)
        .eq('id', appointmentId)
        .single()

      if (error) {
        console.error(error)
        setLoading(false)
        return
      }

      setAppointment(data)
      setLoading(false)
    }

    loadAppointment()
  }, [appointmentId])

  const handleCancel = async () => {
    const confirmed = window.confirm(
      'Voulez-vous vraiment annuler ce rendez-vous ?'
    )

    if (!confirmed) {
      return
    }

    setCancelling(true)

    const { error } = await supabase
      .from('appointments')
      .update({
        status: 'cancelled',
      })
      .eq('id', appointmentId)

    if (error) {
      console.error(error)
      alert('Erreur lors de l’annulation.')
      setCancelling(false)
      return
    }

    setAppointment((current) => ({
      ...current,
      status: 'cancelled',
    }))

    setCancelling(false)

    alert('Rendez-vous annulé avec succès.')
  }

  if (loading) {
    return (
      <main className="appointment-details-page">
        <div className="appointment-details-card">
          <h2>Chargement...</h2>
        </div>
      </main>
    )
  }

  if (!appointment) {
    return (
      <main className="appointment-details-page">
        <div className="appointment-details-card">
          <h2>Rendez-vous introuvable</h2>
        </div>
      </main>
    )
  }

  return (
    <main className="appointment-details-page">
      <header className="appointment-details-header">
        <button
          type="button"
          onClick={() => {
            window.location.href = '/agenda'
          }}
        >
          ‹ Retour
        </button>

        <h1>Rendez-vous</h1>
        <p>Détails du rendez-vous</p>
      </header>

      <section className="appointment-details-card">
        <div className="appointment-details-client">
          <div className="appointment-details-avatar">
            👩🏻
          </div>

          <div>
            <h2>{appointment.clients?.name}</h2>

            {appointment.clients?.phone && (
              <p>{appointment.clients.phone}</p>
            )}
          </div>
        </div>

        <div className="appointment-details-section">
          <h3>Informations</h3>

          <div className="appointment-info-row">
            <span>Date</span>
            <strong>
              {new Date(
                `${appointment.appointment_date}T12:00:00`
              ).toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </strong>
          </div>

          <div className="appointment-info-row">
            <span>Horaire</span>
            <strong>
              {appointment.start_time.slice(0, 5)}
              {appointment.end_time
                ? ` — ${appointment.end_time.slice(0, 5)}`
                : ''}
            </strong>
          </div>

          <div className="appointment-info-row">
            <span>Type</span>
            <strong>
              {appointment.category === 'bride'
                ? '♙ Mariée'
                : '♥ Invitée'}
            </strong>
          </div>

          <div className="appointment-info-row">
            <span>Service</span>
            <strong>
              {appointment.service_name || '—'}
            </strong>
          </div>

          <div className="appointment-info-row">
            <span>Acompte</span>
            <strong>
              {Number(appointment.deposit || 0)} DA
            </strong>
          </div>

          <div className="appointment-info-row">
            <span>Statut</span>
            <strong>
              {appointment.status === 'confirmed'
                ? '✓ Confirmé'
                : appointment.status === 'pending'
                ? '⏳ En attente'
                : appointment.status === 'completed'
                ? '✓ Terminé'
                : '✕ Annulé'}
            </strong>
          </div>
        </div>

        {appointment.notes && (
          <div className="appointment-details-section">
            <h3>Notes</h3>

            <p className="appointment-notes">
              {appointment.notes}
            </p>
          </div>
        )}
      </section>

      <div className="appointment-actions">
        {appointment.status !== 'cancelled' && (
          <>
            <button
              type="button"
              className="edit-appointment-button"
              onClick={() => {
                window.location.href = `/appointments/${appointment.id}/edit`
              }}
            >
              Modifier le rendez-vous
            </button>

            <button
              type="button"
              className="cancel-appointment-button"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling
                ? 'Annulation...'
                : 'Annuler le rendez-vous'}
            </button>
          </>
        )}
      </div>
    </main>
  )
}

export default AppointmentDetails