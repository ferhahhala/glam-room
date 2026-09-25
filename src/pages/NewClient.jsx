import { useState } from 'react'
import { supabase } from '../lib/supabase'
import './NewClient.css'

function NewClient() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const returnTo =
    new URLSearchParams(window.location.search).get('returnTo') ||
    '/appointments/new'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)

    const { data: sessionData } = await supabase.auth.getSession()
    const user = sessionData.session?.user

    if (!user) {
      alert('Session expirée. Veuillez vous reconnecter.')
      setSaving(false)
      return
    }

    const { data, error } = await supabase
      .from('clients')
      .insert({
        owner_id: user.id,
        name: name.trim(),
        phone: phone.trim() || null,
        notes: notes.trim() || null,
      })
      .select('id, name')
      .single()

    if (error) {
      console.error(error)
      alert('Erreur lors de l’ajout de la cliente.')
      setSaving(false)
      return
    }

    // If we came from the new-appointment form, keep whatever the user had
    // already typed and pre-select the client we just created.
    if (returnTo === '/appointments/new') {
      const savedDraft = sessionStorage.getItem('glamroom_appointment_draft')
      let draft = {}

      if (savedDraft) {
        try {
          draft = JSON.parse(savedDraft)
        } catch (parseError) {
          console.error(parseError)
        }
      }

      sessionStorage.setItem(
        'glamroom_appointment_draft',
        JSON.stringify({ ...draft, newClient: data })
      )
    }

    alert('Cliente ajoutée avec succès.')

    window.location.href = returnTo
  }

  return (
    <main className="new-client-page">
      <header className="new-client-header">
        <button
          type="button"
          onClick={() => window.location.href = returnTo}
        >
          ‹ Retour
        </button>

        <h1>Nouvelle cliente</h1>
        <p>Ajouter une cliente</p>
      </header>

      <form
        className="new-client-form"
        onSubmit={handleSubmit}
      >
        <div className="form-group">
          <label>Nom complet</label>

          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex : Amel Benali"
            required
          />
        </div>

        <div className="form-group">
          <label>Téléphone</label>

          <input
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Ex : 0550000000"
          />
        </div>

        <div className="form-group">
          <label>Notes</label>

          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Notes supplémentaires..."
            rows="4"
          />
        </div>

        <button
          type="submit"
          className="save-client-button"
          disabled={saving}
        >
          {saving ? 'Ajout...' : 'Ajouter la cliente'}
        </button>
      </form>
    </main>
  )
}

export default NewClient