import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import BlockRenderer from '../components/BlockRenderer.jsx'
import { loadFunnels } from '../utils/storage.js'

export default function Preview() {
  const { funnelId } = useParams()
  const [funnel, setFunnel] = useState(null)
  const [activeStep, setActiveStep] = useState(null)

  useEffect(() => {
    const all = loadFunnels()
    const f = all.find(x => x.id === funnelId)
    if (f) { setFunnel(f); setActiveStep(f.steps[0]?.id) }
  }, [funnelId])

  if (!funnel) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)', color: 'var(--muted)', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontSize: '3rem' }}>😕</div>
      <p>Tunnel introuvable</p>
      <Link to="/" style={{ color: 'var(--gold)' }}>← Retour</Link>
    </div>
  )

  const currentPage = funnel.pages[activeStep] || { blocks: [] }

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'Open Sans', system-ui, sans-serif" }}>
      {/* Preview bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: 'rgba(7,7,26,.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', height: 48 }}>
        <Link to={`/builder/${funnelId}`} style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>← Retour à l'éditeur</Link>
        <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
        <span style={{ color: 'var(--gold)', fontSize: 12, fontWeight: 700 }}>👁 MODE APERÇU</span>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', gap: 8 }}>
          {funnel.steps.map((step, i) => (
            <button key={step.id} onClick={() => setActiveStep(step.id)}
              style={{ padding: '4px 12px', borderRadius: 20, border: 'none', background: activeStep === step.id ? step.color : 'var(--surface2)', color: activeStep === step.id ? '#fff' : 'var(--muted)', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
              {step.icon} {step.name}
            </button>
          ))}
        </div>
      </div>
      <div style={{ paddingTop: 48 }}>
        {currentPage.blocks.map(block => <BlockRenderer key={block.id} block={block} />)}
        {currentPage.blocks.length === 0 && (
          <div style={{ padding: '100px 24px', textAlign: 'center', color: '#999' }}>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>📄</div>
            <p>Cette page est vide.</p>
          </div>
        )}
      </div>
    </div>
  )
}
