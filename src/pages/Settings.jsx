import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './Settings.css'

function Settings() {
  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [salonName, setSalonName] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      const { data: sessionData } =
        await supabase.auth.getSession()

      const user = sessionData.session?.user

      if (!user) {
        window.location.href = '/'
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, phone, salon_name')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error(error)
        return
      }

      setProfile(data)
      setName(data.name || '')
      setPhone(data.phone || '')
      setSalonName(data.salon_name || '')
    }

    loadProfile()
  }, [])

  const handleSave = async (event) => {
    event.preventDefault()

    if (!profile) return

    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .update({
        name: name.trim() || null,
        phone: phone.trim() || null,
        salon_name: salonName.trim() || null,
      })
      .eq('id', profile.id)

    if (error) {
      console.error(error)
      alert('Erreur lors de l’enregistrement.')
      setSaving(false)
      return
    }

    setSaving(false)
    alert('Profil mis à jour avec succès.')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <main className="settings-page">
      <header className="settings-header">
        <button
          type="button"
          onClick={() => {
            window.location.href = '/'
          }}
        >
          ‹ Retour
        </button>

        <h1>Paramètres</h1>
        <p>Votre profil et votre salon</p>
      </header>

      <section className="settings-card">
        <form onSubmit={handleSave}>
          <div className="settings-group">
            <label>Nom</label>

            <input
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Votre nom"
            />
          </div>

          <div className="settings-group">
            <label>Téléphone</label>

            <input
              type="tel"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value)
              }
              placeholder="Votre téléphone"
            />
          </div>

          <div className="settings-group">
            <label>Nom du salon</label>

            <input
              type="text"
              value={salonName}
              onChange={(event) =>
                setSalonName(event.target.value)
              }
              placeholder="GLAM ROOM"
            />
          </div>

          <button
            type="submit"
            className="save-settings-button"
            disabled={saving}
          >
            {saving
              ? 'Enregistrement...'
              : 'Enregistrer'}
          </button>
        </form>
      </section>

      <section className="logout-section">
        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          Se déconnecter
        </button>
      </section>
    </main>
  )
}

export default Settings