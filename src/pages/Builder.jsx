import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import BlockRenderer from '../components/BlockRenderer.jsx'
import EditPanel from '../components/EditPanel.jsx'
import { loadFunnels, saveFunnels, generateId } from '../utils/storage.js'
import { BLOCK_META, BLOCK_DEFAULTS } from '../utils/blockTemplates.js'
import { exportFunnelHTML, exportAllSteps } from '../utils/htmlExport.js'
import { generateFullFunnel } from '../utils/aiGenerate.js'
import { loadSettings } from '../utils/storage.js'

const btn = (extra = {}) => ({ border: 'none', cursor: 'pointer', borderRadius: 8, fontWeight: 600, fontFamily: 'var(--font-body)', fontSize: 13, ...extra })

const CATEGORIES = {
  header: { label: 'En-tête', color: '#3b82f6' },
  content: { label: 'Contenu', color: '#8b5cf6' },
  media: { label: 'Médias', color: '#ec4899' },
  social: { label: 'Social', color: '#f59e0b' },
  convert: { label: 'Conversion', color: '#10b981' },
  urgency: { label: 'Urgence', color: '#ef4444' },
  capture: { label: 'Capture', color: '#06b6d4' },
  trust: { label: 'Confiance', color: '#22c55e' },
  layout: { label: 'Mise en page', color: '#6b7280' },
}

export default function Builder() {
  const { funnelId } = useParams()
  const navigate = useNavigate()
  const [funnels, setFunnels] = useState([])
  const [funnel, setFunnel] = useState(null)
  const [activeStep, setActiveStep] = useState(null)
  const [selectedBlockId, setSelectedBlockId] = useState(null)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiProgress, setAiProgress] = useState('')
  const [exportModal, setExportModal] = useState(false)
  const [toast, setToast] = useState('')
  const [editingName, setEditingName] = useState(false)

  useEffect(() => {
    const all = loadFunnels()
    setFunnels(all)
    const f = all.find(x => x.id === funnelId)
    if (!f) { navigate('/'); return }
    setFunnel(f)
    setActiveStep(f.steps[0]?.id)
  }, [funnelId])

  const save = useCallback((updated) => {
    const all = loadFunnels()
    const newAll = all.map(f => f.id === updated.id ? updated : f)
    saveFunnels(newAll)
    setFunnel(updated)
    showToast('Sauvegardé ✓')
  }, [])

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2000) }

  const currentPage = funnel?.pages?.[activeStep] || { blocks: [] }
  const selectedBlock = currentPage.blocks.find(b => b.id === selectedBlockId)

  const updateBlock = (blockId, newBlock) => {
    const updated = {
      ...funnel,
      pages: {
        ...funnel.pages,
        [activeStep]: { blocks: currentPage.blocks.map(b => b.id === blockId ? { ...newBlock, id: blockId } : b) },
      },
    }
    setFunnel(updated)
    saveFunnels(loadFunnels().map(f => f.id === updated.id ? updated : f))
  }

  const deleteBlock = (blockId) => {
    const updated = { ...funnel, pages: { ...funnel.pages, [activeStep]: { blocks: currentPage.blocks.filter(b => b.id !== blockId) } } }
    setFunnel(updated); saveFunnels(loadFunnels().map(f => f.id === updated.id ? updated : f))
    if (selectedBlockId === blockId) setSelectedBlockId(null)
    showToast('Bloc supprimé')
  }

  const moveBlock = (blockId, dir) => {
    const blocks = [...currentPage.blocks]
    const i = blocks.findIndex(b => b.id === blockId)
    if (dir === 'up' && i > 0) [blocks[i - 1], blocks[i]] = [blocks[i], blocks[i - 1]]
    if (dir === 'down' && i < blocks.length - 1) [blocks[i + 1], blocks[i]] = [blocks[i], blocks[i + 1]]
    const updated = { ...funnel, pages: { ...funnel.pages, [activeStep]: { blocks } } }
    setFunnel(updated); saveFunnels(loadFunnels().map(f => f.id === updated.id ? updated : f))
  }

  const addBlock = (type) => {
    const newBlock = { id: generateId(), type, data: { ...BLOCK_DEFAULTS[type] } }
    const updated = { ...funnel, pages: { ...funnel.pages, [activeStep]: { blocks: [...currentPage.blocks, newBlock] } } }
    setFunnel(updated); saveFunnels(loadFunnels().map(f => f.id === updated.id ? updated : f))
    setShowAddMenu(false); setSelectedBlockId(newBlock.id)
    showToast(`Bloc "${BLOCK_META[type]?.label}" ajouté`)
  }

  const duplicateBlock = (block) => {
    const copy = { ...block, id: generateId(), data: { ...block.data } }
    const idx = currentPage.blocks.findIndex(b => b.id === block.id)
    const blocks = [...currentPage.blocks]
    blocks.splice(idx + 1, 0, copy)
    const updated = { ...funnel, pages: { ...funnel.pages, [activeStep]: { blocks } } }
    setFunnel(updated); saveFunnels(loadFunnels().map(f => f.id === updated.id ? updated : f))
    setSelectedBlockId(copy.id); showToast('Bloc dupliqué')
  }

  const handleAIFull = async () => {
    const { apiKey } = loadSettings()
    if (!apiKey) { showToast('❌ Clé API manquante — Paramètres'); return }
    setAiGenerating(true)
    try {
      const results = await generateFullFunnel(null, apiKey, (type, i, total) => {
        setAiProgress(`Génération ${type}... (${i + 1}/${total})`)
      })
      const updatedBlocks = currentPage.blocks.map(block => {
        if (results[block.type]) return { ...block, data: { ...block.data, ...results[block.type] } }
        return block
      })
      const updated = { ...funnel, pages: { ...funnel.pages, [activeStep]: { blocks: updatedBlocks } } }
      setFunnel(updated); saveFunnels(loadFunnels().map(f => f.id === updated.id ? updated : f))
      showToast('✨ Contenu IA généré avec succès !')
    } catch (err) { showToast(`❌ ${err.message}`) }
    finally { setAiGenerating(false); setAiProgress('') }
  }

  const downloadStep = (stepId) => {
    const html = exportFunnelHTML(funnel, stepId)
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `${stepId}.html`; a.click(); URL.revokeObjectURL(url)
    showToast('Fichier téléchargé !')
  }

  const downloadAll = () => {
    exportAllSteps(funnel).forEach(({ filename, html }) => {
      const blob = new Blob([html], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
      URL.revokeObjectURL(url)
    })
    showToast('Toutes les pages téléchargées !')
  }

  if (!funnel) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--muted)' }}>Chargement...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>

      {/* ── TOP BAR ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', height: 56, background: 'var(--surface)', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <Link to="/" style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 20, lineHeight: 1 }}>←</Link>
        <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
        {editingName ? (
          <input autoFocus value={funnel.name} onChange={e => setFunnel(f => ({ ...f, name: e.target.value }))}
            onBlur={() => { setEditingName(false); save(funnel) }}
            onKeyDown={e => { if (e.key === 'Enter') { setEditingName(false); save(funnel) } }}
            style={{ background: 'var(--surface2)', border: '1px solid var(--gold)', borderRadius: 6, color: 'var(--text)', padding: '4px 10px', fontSize: 13, width: 260 }} />
        ) : (
          <span onClick={() => setEditingName(true)} style={{ color: 'var(--text)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            {funnel.name} <span style={{ color: 'var(--muted)', fontSize: 11 }}>✎</span>
          </span>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={handleAIFull} disabled={aiGenerating}
          style={btn({ background: aiGenerating ? 'var(--surface2)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: aiGenerating ? 'var(--muted)' : '#fff', padding: '7px 16px' })}>
          {aiGenerating ? `⏳ ${aiProgress}` : '✨ Générer tout avec l\'IA'}
        </button>
        <button onClick={() => setExportModal(true)} style={btn({ background: 'var(--success)', color: '#fff', padding: '7px 16px' })}>↓ Exporter</button>
        <Link to={`/preview/${funnelId}`} target="_blank"
          style={{ ...btn({ background: 'var(--surface2)', color: 'var(--muted)', padding: '7px 14px', textDecoration: 'none', display: 'inline-block' }) }}>👁 Aperçu</Link>
        <button onClick={() => save(funnel)} style={btn({ background: 'var(--surface2)', color: 'var(--gold)', padding: '7px 14px' })}>💾 Sauvegarder</button>
      </div>

      {/* ── STEPS BAR ── */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '0 16px', height: 46, background: 'var(--surface)', borderBottom: '1px solid var(--border)', gap: 4, overflowX: 'auto', flexShrink: 0 }}>
        {funnel.steps.map((step, i) => (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 && <span style={{ color: 'var(--border)', fontSize: 18, margin: '0 2px' }}>›</span>}
            <button onClick={() => { setActiveStep(step.id); setSelectedBlockId(null) }}
              style={btn({ padding: '6px 14px', background: activeStep === step.id ? `${step.color}20` : 'transparent', outline: activeStep === step.id ? `1.5px solid ${step.color}` : 'none', color: activeStep === step.id ? '#fff' : 'var(--muted)', whiteSpace: 'nowrap' })}>
              {step.icon} {step.name}
              <span style={{ background: activeStep === step.id ? step.color : 'var(--surface2)', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 10, marginLeft: 6 }}>
                {funnel.pages[step.id]?.blocks?.length || 0}
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* ── MAIN 3-PANEL LAYOUT ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT: Block list */}
        <div style={{ width: 210, background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--muted)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Blocs ({currentPage.blocks.length})</span>
            <button onClick={() => setShowAddMenu(!showAddMenu)} style={btn({ background: 'var(--gold)', color: '#000', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 })}>+</button>
          </div>

          {/* Add menu */}
          {showAddMenu && (
            <div style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)', maxHeight: 320, overflowY: 'auto' }}>
              {Object.entries(CATEGORIES).map(([catKey, cat]) => {
                const blocks = Object.entries(BLOCK_META).filter(([, m]) => m.category === catKey)
                if (!blocks.length) return null
                return (
                  <div key={catKey}>
                    <div style={{ padding: '6px 12px 2px', fontSize: 10, fontWeight: 700, color: cat.color, textTransform: 'uppercase', letterSpacing: .5 }}>{cat.label}</div>
                    {blocks.map(([key, meta]) => (
                      <button key={key} onClick={() => addBlock(key)}
                        style={btn({ display: 'block', width: '100%', padding: '6px 14px', background: 'none', color: 'var(--text)', textAlign: 'left', fontSize: 12, borderRadius: 0 })}
                        onMouseEnter={e => e.target.style.background = 'var(--border)'}
                        onMouseLeave={e => e.target.style.background = 'none'}>
                        {meta.icon} {meta.label}
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          )}

          {/* Block list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
            {currentPage.blocks.map((block, i) => {
              const meta = BLOCK_META[block.type] || {}
              const cat = CATEGORIES[meta.category] || {}
              return (
                <div key={block.id} onClick={() => setSelectedBlockId(block.id === selectedBlockId ? null : block.id)}
                  style={{ padding: '8px 10px', borderRadius: 8, marginBottom: 4, cursor: 'pointer', border: `1px solid ${selectedBlockId === block.id ? 'var(--gold)' : 'transparent'}`, background: selectedBlockId === block.id ? 'rgba(245,166,35,.08)' : 'transparent', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: selectedBlockId === block.id ? 'var(--gold)' : 'var(--text)', fontSize: 12, fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {meta.icon} {meta.label || block.type}
                    </div>
                    <div style={{ color: cat.color || 'var(--muted)', fontSize: 10 }}>#{i + 1}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <button onClick={e => { e.stopPropagation(); moveBlock(block.id, 'up') }} disabled={i === 0}
                      style={{ background: 'none', border: 'none', color: i === 0 ? 'var(--border)' : 'var(--muted)', cursor: i === 0 ? 'default' : 'pointer', padding: '1px 4px', fontSize: 9, lineHeight: 1 }}>▲</button>
                    <button onClick={e => { e.stopPropagation(); moveBlock(block.id, 'down') }} disabled={i === currentPage.blocks.length - 1}
                      style={{ background: 'none', border: 'none', color: i === currentPage.blocks.length - 1 ? 'var(--border)' : 'var(--muted)', cursor: i === currentPage.blocks.length - 1 ? 'default' : 'pointer', padding: '1px 4px', fontSize: 9, lineHeight: 1 }}>▼</button>
                  </div>
                  <button onClick={e => { e.stopPropagation(); deleteBlock(block.id) }}
                    style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: '2px 4px', fontSize: 12, opacity: .6 }}>✕</button>
                </div>
              )
            })}
            {currentPage.blocks.length === 0 && (
              <div style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--muted)' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>📭</div>
                <div style={{ fontSize: 12 }}>Cliquez + pour<br />ajouter des blocs</div>
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Canvas */}
        <div style={{ flex: 1, overflowY: 'auto', background: '#1a1a2e', position: 'relative' }}>
          <div style={{ background: 'var(--surface)', padding: '6px 12px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8, alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
            <span style={{ color: 'var(--muted)', fontSize: 11 }}>Aperçu — cliquez un bloc pour l'éditer</span>
            <div style={{ flex: 1 }} />
            <button onClick={() => { setShowAddMenu(!showAddMenu) }} style={btn({ background: 'var(--gold)', color: '#000', padding: '5px 12px', fontSize: 12 })}>+ Ajouter</button>
          </div>
          <div style={{ maxWidth: 900, margin: '0 auto', boxShadow: '0 0 60px rgba(0,0,0,.5)' }}>
            {currentPage.blocks.map((block) => (
              <div key={block.id} style={{ position: 'relative', outline: selectedBlockId === block.id ? '2.5px solid var(--gold)' : '1px solid transparent', outlineOffset: -1, cursor: 'pointer', transition: 'outline .15s' }}
                onClick={() => setSelectedBlockId(block.id === selectedBlockId ? null : block.id)}>
                <BlockRenderer block={block} />
                {selectedBlockId === block.id && (
                  <div style={{ position: 'absolute', top: 8, left: 8, display: 'flex', gap: 4, zIndex: 10 }}>
                    <span style={{ background: 'var(--gold)', color: '#000', padding: '3px 10px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>
                      {BLOCK_META[block.type]?.icon} {BLOCK_META[block.type]?.label}
                    </span>
                    <button onClick={e => { e.stopPropagation(); duplicateBlock(block) }}
                      style={btn({ background: 'rgba(0,0,0,.7)', color: '#fff', padding: '3px 8px', fontSize: 11 })}>⧉ Dupliquer</button>
                    <button onClick={e => { e.stopPropagation(); deleteBlock(block.id) }}
                      style={btn({ background: 'rgba(239,68,68,.8)', color: '#fff', padding: '3px 8px', fontSize: 11 })}>✕</button>
                  </div>
                )}
              </div>
            ))}
            {currentPage.blocks.length === 0 && (
              <div style={{ padding: '100px 24px', textAlign: 'center', background: '#fff' }}>
                <div style={{ fontSize: '4rem', marginBottom: 16 }}>🚀</div>
                <h3 style={{ color: '#1a1a2e', marginBottom: 8 }}>Page vide</h3>
                <p style={{ color: '#888', marginBottom: 24 }}>Ajoutez des blocs pour construire votre page</p>
                <button onClick={() => setShowAddMenu(true)} style={btn({ background: 'var(--gold)', color: '#000', padding: '12px 28px', fontSize: 14 })}>+ Premier bloc</button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Edit panel */}
        {selectedBlock && (
          <div style={{ width: 256, background: 'var(--surface)', borderLeft: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: 'var(--gold)', fontSize: 12, fontWeight: 700 }}>Propriétés</div>
                <div style={{ color: 'var(--muted)', fontSize: 10 }}>{BLOCK_META[selectedBlock.type]?.label}</div>
              </div>
              <button onClick={() => setSelectedBlockId(null)} style={btn({ background: 'var(--surface2)', color: 'var(--muted)', padding: '4px 8px', fontSize: 14 })}>✕</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <EditPanel block={selectedBlock} onChange={nb => updateBlock(selectedBlock.id, nb)} />
            </div>
            <div style={{ padding: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <button onClick={() => duplicateBlock(selectedBlock)} style={btn({ flex: 1, background: 'var(--surface2)', color: 'var(--text)', padding: '8px', fontSize: 12 })}>⧉ Dupliquer</button>
              <button onClick={() => deleteBlock(selectedBlock.id)} style={btn({ background: '#ef444420', color: '#ef4444', padding: '8px 12px', fontSize: 12 })}>🗑</button>
            </div>
          </div>
        )}
      </div>

      {/* ── EXPORT MODAL ── */}
      {exportModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, width: '90%', maxWidth: 560, maxHeight: '85vh', overflow: 'auto' }}>
            <div style={{ padding: '24px 28px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>📦 Exporter le Tunnel</h2>
              <button onClick={() => setExportModal(false)} style={btn({ background: 'var(--surface2)', color: 'var(--muted)', padding: '6px 10px' })}>✕</button>
            </div>
            <div style={{ padding: 28 }}>
              <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
                Chaque page est exportée en HTML autonome, prêt à être déployé sur Netlify, GitHub Pages, ou tout hébergement web.
              </p>
              <button onClick={downloadAll} style={btn({ width: '100%', padding: '14px', background: 'linear-gradient(135deg, var(--gold), #e08b0f)', color: '#000', fontSize: 15, marginBottom: 16 })}>
                ↓ Télécharger toutes les pages ({funnel.steps.length} fichiers)
              </button>
              <div style={{ marginTop: 8 }}>
                {funnel.steps.map(step => (
                  <div key={step.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{step.icon} {step.name}</span>
                      <span style={{ color: 'var(--muted)', fontSize: 12, marginLeft: 8 }}>{step.id}.html</span>
                    </div>
                    <button onClick={() => downloadStep(step.id)} style={btn({ background: 'var(--surface2)', color: 'var(--text)', padding: '6px 14px', fontSize: 12 })}>↓ Télécharger</button>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 24, background: 'var(--surface2)', borderRadius: 12, padding: 16 }}>
                <h4 style={{ marginBottom: 12, color: 'var(--gold)' }}>🚀 Déployer sur Netlify (gratuit)</h4>
                <ol style={{ paddingLeft: 18, color: 'var(--muted)', fontSize: 13, lineHeight: 2 }}>
                  <li>Téléchargez tous les fichiers HTML</li>
                  <li>Allez sur <strong style={{ color: 'var(--text)' }}>netlify.com</strong> → "Add new site"</li>
                  <li>Glissez-déposez le dossier contenant vos fichiers</li>
                  <li>✅ Votre tunnel est en ligne en 30 secondes !</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div style={{ position: 'fixed', bottom: 20, right: 20, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 18px', fontSize: 13, fontWeight: 600, color: 'var(--text)', boxShadow: '0 8px 32px rgba(0,0,0,.4)', zIndex: 9999, animation: 'fadeIn .2s ease' }}>
          {toast}
        </div>
      )}
    </div>
  )
}
