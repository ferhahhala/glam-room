import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './EditAppointment.css'

function EditAppointment() {
  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const appointmentId = window.location.pathname.split('/')[2]

  const [form, setForm] = useState({
    appointment_date: '',
    start_time: '',
    end_time: '',
    category: 'guest',
    service_name: '',
    deposit: '',
    status: 'confirmed',
    notes: '',
  })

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
          deposit,
          status,
          notes,
          clients (
            name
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

      setForm({
        appointment_date: data.appointment_date || '',
        start_time: data.start_time?.slice(0, 5) || '',
        end_time: data.end_time?.slice(0, 5) || '',
        category: data.category || 'guest',
        service_name: data.service_name || '',
        deposit: data.deposit || '',
        status: data.status || 'confirmed',
        notes: data.notes || '',
      })

      setLoading(false)
    }

    loadAppointment()
  }, [appointmentId])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)

    const { error } = await supabase
      .from('appointments')
      .update({
        appointment_date: form.appointment_date,
        start_time: form.start_time,
        end_time: form.end_time || null,
        category: form.category,
        service_name: form.service_name || null,
        deposit: Number(form.deposit || 0),
        status: form.status,
        notes: form.notes || null,
      })
      .eq('id', appointmentId)

    if (error) {
      console.error(error)
      alert('Erreur lors de la modification.')
      setSaving(false)
      return
    }

    alert('Rendez-vous modifié avec succès.')

    window.location.href = `/appointments/${appointmentId}`
  }

  if (loading) {
    return (
      <main className="edit-appointment-page">
        <div className="edit-appointment-card">
          <h2>Chargement...</h2>
        </div>
      </main>
    )
  }

  if (!appointment) {
    return (
      <main className="edit-appointment-page">
        <div className="edit-appointment-card">
          <h2>Rendez-vous introuvable</h2>
        </div>
      </main>
    )
  }

  return (
    <main className="edit-appointment-page">
      <header className="edit-appointment-header">
        <button
          type="button"
          onClick={() => {
            window.location.href = `/appointments/${appointmentId}`
          }}
        >
          ‹ Retour
        </button>

        <h1>Modifier le rendez-vous</h1>
        <p>{appointment.clients?.name}</p>
      </header>

      <form
        className="edit-appointment-form"
        onSubmit={handleSubmit}
      >
        <div className="form-group">
          <label>Date</label>

          <input
            type="date"
            name="appointment_date"
            value={form.appointment_date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Heure début</label>

            <input
              type="time"
              name="start_time"
              value={form.start_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Heure fin</label>

            <input
              type="time"
              name="end_time"
              value={form.end_time}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Type de rendez-vous</label>

          <div className="category-options">
            <button
              type="button"
              className={form.category === 'bride' ? 'active' : ''}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  category: 'bride',
                }))
              }
            >
              ♙ Mariée
            </button>

            <button
              type="button"
              className={form.category === 'guest' ? 'active' : ''}
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  category: 'guest',
                }))
              }
            >
              ♥ Invitée
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Service</label>

          <input
            type="text"
            name="service_name"
            value={form.service_name}
            onChange={handleChange}
            placeholder="Ex : Chignon"
          />
        </div>

        <div className="form-group">
          <label>Acompte</label>

          <input
            type="number"
            name="deposit"
            value={form.deposit}
            onChange={handleChange}
            min="0"
          />
        </div>

        <div className="form-group">
          <label>Statut</label>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="confirmed">Confirmé</option>
            <option value="pending">En attente</option>
            <option value="completed">Terminé</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>

        <div className="form-group">
          <label>Notes</label>

          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Notes supplémentaires..."
            rows="4"
          />
        </div>

        <button
          type="submit"
          className="save-edit-button"
          disabled={saving}
        >
          {saving
            ? 'Enregistrement...'
            : 'Enregistrer les modifications'}
        </button>
      </form>
    </main>
  )
}

export default EditAppointment