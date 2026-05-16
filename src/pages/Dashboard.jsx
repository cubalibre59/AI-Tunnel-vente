import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { loadFunnels, saveFunnels, generateId } from '../utils/storage.js'
import { FUNNEL_TEMPLATES, BLOCK_DEFAULTS } from '../utils/blockTemplates.js'

const btn = (extra = {}) => ({
  border: 'none', cursor: 'pointer', borderRadius: 10, fontWeight: 700, fontFamily: 'var(--font-body)', ...extra,
})

const buildPageFromTemplate = (blockTypes) => ({
  blocks: blockTypes.map(type => ({
    id: generateId(),
    type,
    data: { ...BLOCK_DEFAULTS[type] },
  })),
})

export default function Dashboard() {
  const [funnels, setFunnels] = useState([])
  const [showNew, setShowNew] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const navigate = useNavigate()

  useEffect(() => { setFunnels(loadFunnels()) }, [])

  const createFromTemplate = (template) => {
    const pages = {}
    const steps = template.steps.map(step => {
      pages[step.id] = buildPageFromTemplate(step.blocks)
      return { id: step.id, name: step.name, icon: step.icon, color: template.color }
    })
    const funnel = {
      id: generateId(),
      name: `${template.name} — ${new Date().toLocaleDateString('fr-FR')}`,
      templateId: template.id,
      color: template.color,
      icon: template.icon,
      createdAt: Date.now(),
      steps,
      pages,
    }
    const updated = [...funnels, funnel]
    saveFunnels(updated)
    setFunnels(updated)
    navigate(`/builder/${funnel.id}`)
  }

  const deleteFunnel = (id) => {
    const updated = funnels.filter(f => f.id !== id)
    saveFunnels(updated)
    setFunnels(updated)
    setDeleting(null)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar right={
        <button onClick={() => setShowNew(true)} style={btn({ background: 'linear-gradient(135deg, var(--gold), #e08b0f)', color: '#000', padding: '8px 18px', fontSize: 13 })}>
          + Nouveau Tunnel
        </button>
      } />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>
        {/* Hero */}
        <div style={{ marginBottom: 56 }}>
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 900, fontFamily: 'var(--font-display)', lineHeight: 1.1, marginBottom: 12 }}>
            Vos Tunnels de Vente <span style={{ color: 'var(--gold)' }}>IA</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: 540 }}>
            Créez, personnalisez et publiez vos tunnels haute-conversion en quelques minutes grâce à l'intelligence artificielle.
          </p>
        </div>

        {/* Stats */}
        {funnels.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 48 }}>
            {[
              { label: 'Tunnels créés', value: funnels.length, icon: '⚡' },
              { label: 'Pages totales', value: funnels.reduce((a, f) => a + f.steps.length, 0), icon: '📄' },
              { label: 'Blocs totaux', value: funnels.reduce((a, f) => a + Object.values(f.pages).reduce((b, p) => b + p.blocks.length, 0), 0), icon: '🧱' },
            ].map(stat => (
              <div key={stat.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 24px' }}>
                <div style={{ fontSize: '2rem', marginBottom: 6 }}>{stat.icon}</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--gold)', fontFamily: 'var(--font-display)' }}>{stat.value}</div>
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Funnel grid */}
        {funnels.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>🚀</div>
            <h2 style={{ marginBottom: 8 }}>Aucun tunnel pour l'instant</h2>
            <p style={{ color: 'var(--muted)', marginBottom: 28 }}>Créez votre premier tunnel de vente en cliquant sur un modèle ci-dessous.</p>
            <button onClick={() => setShowNew(true)} style={btn({ background: 'var(--gold)', color: '#000', padding: '14px 32px', fontSize: 15 })}>+ Créer mon premier tunnel</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {funnels.map(funnel => (
              <div key={funnel.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', transition: 'border-color .2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = funnel.color}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div style={{ height: 4, background: funnel.color }} />
                <div style={{ padding: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 44, height: 44, background: `${funnel.color}22`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>{funnel.icon}</div>
                      <div>
                        <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 2 }}>{funnel.name}</h3>
                        <p style={{ color: 'var(--muted)', fontSize: 12 }}>{new Date(funnel.createdAt).toLocaleDateString('fr-FR')}</p>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                    {funnel.steps.map(step => (
                      <span key={step.id} style={{ background: `${step.color}18`, border: `1px solid ${step.color}44`, color: step.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                        {step.icon} {step.name}
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => navigate(`/builder/${funnel.id}`)} style={btn({ flex: 1, background: 'var(--surface2)', color: 'var(--text)', padding: '10px', fontSize: 13 })}>✎ Éditer</button>
                    <button onClick={() => navigate(`/preview/${funnel.id}`)} style={btn({ background: 'var(--surface2)', color: 'var(--muted)', padding: '10px 14px', fontSize: 13 })}>👁</button>
                    <button onClick={() => setDeleting(funnel.id)} style={btn({ background: '#ef444420', color: '#ef4444', padding: '10px 14px', fontSize: 13 })}>🗑</button>
                  </div>
                </div>
              </div>
            ))}
            {/* Add card */}
            <button onClick={() => setShowNew(true)} style={{ background: 'transparent', border: '2px dashed var(--border)', borderRadius: 16, padding: 24, cursor: 'pointer', color: 'var(--muted)', fontSize: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 180, transition: 'border-color .2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--gold)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <span style={{ fontSize: '2rem' }}>+</span>
              <span>Nouveau tunnel</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Delete confirm modal ── */}
      {deleting && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 32, maxWidth: 400, width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🗑</div>
            <h3 style={{ marginBottom: 8 }}>Supprimer ce tunnel ?</h3>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>Cette action est irréversible.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setDeleting(null)} style={btn({ flex: 1, background: 'var(--surface2)', color: 'var(--text)', padding: '12px' })}>Annuler</button>
              <button onClick={() => deleteFunnel(deleting)} style={btn({ flex: 1, background: '#ef4444', color: '#fff', padding: '12px' })}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* ── New funnel modal ── */}
      {showNew && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, width: '100%', maxWidth: 760, maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ padding: '28px 32px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Choisir un modèle</h2>
              <button onClick={() => setShowNew(false)} style={btn({ background: 'var(--surface2)', color: 'var(--muted)', padding: '6px 12px', fontSize: 18 })}>✕</button>
            </div>
            <div style={{ padding: 32, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
              {FUNNEL_TEMPLATES.map(template => (
                <button key={template.id} onClick={() => { setShowNew(false); createFromTemplate(template) }}
                  style={{ textAlign: 'left', background: 'var(--surface2)', border: `1.5px solid ${template.color}44`, borderRadius: 16, padding: 24, cursor: 'pointer', transition: 'all .2s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = template.color; e.currentTarget.style.background = `${template.color}10` }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = `${template.color}44`; e.currentTarget.style.background = 'var(--surface2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 44, height: 44, background: `${template.color}22`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>{template.icon}</div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1rem' }}>{template.name}</div>
                      <div style={{ color: template.color, fontSize: 11, fontWeight: 700 }}>{template.steps.length} étapes</div>
                    </div>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>{template.description}</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {template.steps.map(step => (
                      <span key={step.id} style={{ background: `${template.color}18`, color: template.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                        {step.icon} {step.name}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
