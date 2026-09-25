import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './NewAppointment.css'

// Restore a draft (and a client just created via "+ Nouvelle cliente")
// so switching to the new-client screen doesn't lose the in-progress form.
// Read once, synchronously, before the first render.
const readSavedDraft = () => {
  const savedDraft = sessionStorage.getItem('glamroom_appointment_draft')

  if (!savedDraft) {
    return null
  }

  sessionStorage.removeItem('glamroom_appointment_draft')

  try {
    return JSON.parse(savedDraft)
  } catch (error) {
    console.error(error)
    return null
  }
}

function NewAppointment() {
  const [clients, setClients] = useState([])
  const [loadingClients, setLoadingClients] = useState(true)

  const [savedDraft] = useState(readSavedDraft)

  const [clientSearch, setClientSearch] = useState(
    savedDraft?.newClient?.name || savedDraft?.clientSearch || ''
  )
  const [form, setForm] = useState({
    appointment_date: '',
    start_time: '',
    end_time: '',
    category: 'guest',
    service_name: '',
    deposit: '',
    notes: '',
    ...savedDraft?.form,
    client_id: savedDraft?.newClient?.id || savedDraft?.form?.client_id || '',
  })

  useEffect(() => {
    const loadClients = async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('id, name')
        .order('name', { ascending: true })

      if (error) {
        console.error(error)
        setLoadingClients(false)
        return
      }

      setClients(data || [])
      setLoadingClients(false)
    }

    loadClients()
  }, [])

  const goToNewClient = () => {
    sessionStorage.setItem(
      'glamroom_appointment_draft',
      JSON.stringify({ form, clientSearch })
    )

    window.location.href = '/clients/new?returnTo=/appointments/new'
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
  event.preventDefault()

  if (!form.client_id) {
    alert('Veuillez sélectionner une cliente.')
    return
  }

  const { data: sessionData } = await supabase.auth.getSession()

  const user = sessionData.session?.user

  if (!user) {
    alert('Session expirée. Veuillez vous reconnecter.')
    return
  }

  const { error } = await supabase
    .from('appointments')
    .insert({
      owner_id: user.id,
      client_id: form.client_id,
      appointment_date: form.appointment_date,
      start_time: form.start_time,
      end_time: form.end_time || null,
      category: form.category,
      service_name: form.service_name || null,
      deposit: Number(form.deposit || 0),
      notes: form.notes || null,
      status: 'confirmed',
    })

  if (error) {
    console.error(error)
    alert('Erreur lors de l’enregistrement.')
    return
  }

  alert('Rendez-vous enregistré avec succès.')

  window.location.href = '/agenda'
}

  return (
    <main className="new-appointment-page">
      <header className="new-appointment-header">
        <button
          type="button"
          onClick={() => window.location.href = '/'}
        >
          ‹ Retour
        </button>

        <h1>Nouveau rendez-vous</h1>
        <p>Ajouter un rendez-vous</p>
      </header>

      <form
        className="new-appointment-form"
        onSubmit={handleSubmit}
      >
       <div className="form-group">
  <label>Cliente</label>

  <input
    type="text"
    placeholder={
      loadingClients
        ? 'Chargement des clientes...'
        : 'Rechercher une cliente...'
    }
    value={clientSearch}
    disabled={loadingClients}
    onChange={(event) => {
      setClientSearch(event.target.value)

      setForm((current) => ({
        ...current,
        client_id: '',
      }))
    }}
  />

  <button
    type="button"
    className="new-client-button"
    onClick={goToNewClient}
  >
    + Nouvelle cliente
  </button>

  {clientSearch && (
    <div className="client-search-results">
      {clients
        .filter((client) =>
          client.name
            .toLowerCase()
            .includes(clientSearch.toLowerCase())
        )
        .map((client) => (
          <button
            type="button"
            key={client.id}
            onClick={() => {
              setClientSearch(client.name)

              setForm((current) => ({
                ...current,
                client_id: client.id,
              }))
            }}
          >
            {client.name}
          </button>
        ))}
    </div>
  )}
</div>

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
            placeholder="0"
            min="0"
          />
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
          className="save-appointment-button"
        >
          Enregistrer le rendez-vous
        </button>
      </form>
    </main>
  )
}

export default NewAppointment