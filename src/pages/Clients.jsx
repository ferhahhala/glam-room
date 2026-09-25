import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './Clients.css'

function Clients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadClients = async () => {
      const { data, error } = await supabase
        .from('clients')
        .select(`
          id,
          name,
          phone,
          notes,
          created_at
        `)
        .order('name', { ascending: true })

      if (error) {
        console.error(error)
        setLoading(false)
        return
      }

      setClients(data || [])
      setLoading(false)
    }

    loadClients()
  }, [])

  return (
    <main className="clients-page">
      <header className="clients-header">
        <div>
          <h1>Clientes</h1>
          <p>Vos clientes</p>
        </div>

        <button
          type="button"
          className="new-client-header-button"
          onClick={() => {
            window.location.href = '/clients/new?returnTo=/clients'
          }}
        >
          + Nouvelle
        </button>
      </header>

      <section className="clients-content">
        {loading ? (
          <div className="clients-placeholder">
            <span>👩🏻</span>
            <h2>Chargement...</h2>
          </div>
        ) : clients.length === 0 ? (
          <div className="clients-placeholder">
            <span>👩🏻</span>
            <h2>Aucune cliente</h2>
            <p>Les clientes apparaîtront ici.</p>
          </div>
        ) : (
          clients.map((client) => (
<button
  key={client.id}
  className="client-card"
  type="button"
  onClick={() => {
    window.location.href = `/clients/${client.id}`
  }}
>
              <div className="client-avatar">
                👩🏻
              </div>

              <div>
                <h3>{client.name}</h3>

                {client.phone && (
                  <p>{client.phone}</p>
                )}
              </div>
            </button>
          ))
        )}
      </section>
    </main>
  )
}

export default Clients