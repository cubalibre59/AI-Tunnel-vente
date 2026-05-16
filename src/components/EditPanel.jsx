import { useState } from 'react'
import { generateBlockContent } from '../utils/aiGenerate.js'
import { loadSettings } from '../utils/storage.js'

const s = {
  label: { display: 'block', fontSize: 10, fontWeight: 700, color: 'var(--muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.5px' },
  input: { width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface2)', color: 'var(--text)', fontSize: 13, boxSizing: 'border-box', outline: 'none' },
  textarea: { width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface2)', color: 'var(--text)', fontSize: 13, boxSizing: 'border-box', resize: 'vertical', minHeight: 80, outline: 'none' },
  section: { marginBottom: 20 },
  row: { marginBottom: 12 },
  colorRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  divider: { height: 1, background: 'var(--border)', margin: '16px 0' },
  aiBadge: { background: 'var(--gold)', color: '#000', borderRadius: 4, padding: '2px 6px', fontSize: 10, fontWeight: 800, marginLeft: 6 },
}

const Field = ({ label, value, onChange, type = 'text', placeholder = '' }) => (
  <div style={s.row}>
    <label style={s.label}>{label}</label>
    <input type={type} value={value || ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} style={s.input} />
  </div>
)

const TextareaField = ({ label, value, onChange }) => (
  <div style={s.row}>
    <label style={s.label}>{label}</label>
    <textarea value={value || ''} onChange={e => onChange(e.target.value)} style={s.textarea} />
  </div>
)

const ColorField = ({ label, value, onChange }) => (
  <div style={s.colorRow}>
    <label style={{ ...s.label, margin: 0 }}>{label}</label>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{value}</span>
      <input type="color" value={value || '#ffffff'} onChange={e => onChange(e.target.value)}
        style={{ width: 32, height: 28, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 4 }} />
    </div>
  </div>
)

const SectionTitle = ({ children }) => (
  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, marginTop: 4 }}>{children}</div>
)

export default function EditPanel({ block, onChange }) {
  const [generating, setGenerating] = useState(false)
  const [aiError, setAiError] = useState('')
  const d = block.data

  const set = (key) => (val) => onChange({ ...block, data: { ...d, [key]: val } })

  const handleAiGenerate = async () => {
    const { apiKey } = loadSettings()
    if (!apiKey) { setAiError('Clé API manquante — allez dans Paramètres'); return }
    setGenerating(true); setAiError('')
    try {
      const generated = await generateBlockContent(block.type, null, apiKey)
      onChange({ ...block, data: { ...d, ...generated } })
    } catch (err) { setAiError(err.message) }
    finally { setGenerating(false) }
  }

  return (
    <div style={{ padding: '16px', fontSize: 13 }}>
      {/* AI Generate Button */}
      <button onClick={handleAiGenerate} disabled={generating}
        style={{ width: '100%', padding: '10px', background: generating ? 'var(--surface2)' : 'linear-gradient(135deg, var(--gold), #e08b0f)', color: generating ? 'var(--muted)' : '#000', border: 'none', borderRadius: 8, fontWeight: 700, cursor: generating ? 'wait' : 'pointer', marginBottom: 4, fontSize: 13 }}>
        {generating ? '⏳ Génération en cours...' : '✨ Générer avec l\'IA'}
      </button>
      {aiError && <div style={{ color: '#ef4444', fontSize: 11, marginBottom: 12, padding: '6px 8px', background: '#ef444415', borderRadius: 6 }}>{aiError}</div>}
      <div style={s.divider} />

      {/* Colors */}
      {d.bgColor !== undefined && <ColorField label="Couleur de fond" value={d.bgColor} onChange={set('bgColor')} />}
      {d.accentColor !== undefined && <ColorField label="Couleur d'accent" value={d.accentColor} onChange={set('accentColor')} />}
      {d.textColor !== undefined && <ColorField label="Couleur du texte" value={d.textColor} onChange={set('textColor')} />}
      <div style={s.divider} />

      {/* HERO */}
      {block.type === 'hero' && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Badge" value={d.badge} onChange={set('badge')} />
        <Field label="Titre principal" value={d.headline} onChange={set('headline')} />
        <TextareaField label="Sous-titre" value={d.subheadline} onChange={set('subheadline')} />
        <Field label="Texte du bouton CTA" value={d.cta} onChange={set('cta')} />
        <Field label="Lien du bouton" value={d.ctaLink} onChange={set('ctaLink')} placeholder="#order" />
        <Field label="Texte sous le bouton" value={d.subCta} onChange={set('subCta')} />
      </>)}

      {/* VIDEO */}
      {block.type === 'video' && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Titre" value={d.title} onChange={set('title')} />
        <Field label="Sous-titre" value={d.subtitle} onChange={set('subtitle')} />
        <Field label="URL YouTube (embed)" value={d.videoUrl} onChange={set('videoUrl')} placeholder="https://www.youtube.com/embed/..." />
        <p style={{ color: 'var(--muted)', fontSize: 11 }}>💡 YouTube : Allez sur votre vidéo → Partager → Intégrer, copiez l'URL src="..."</p>
      </>)}

      {/* COUNTDOWN */}
      {block.type === 'countdown' && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Titre" value={d.title} onChange={set('title')} />
        <Field label="Sous-titre" value={d.subtitle} onChange={set('subtitle')} />
        <Field label="Heures" value={d.endHours} onChange={v => set('endHours')(parseInt(v)||0)} type="number" />
        <Field label="Minutes" value={d.endMinutes} onChange={v => set('endMinutes')(parseInt(v)||0)} type="number" />
      </>)}

      {/* OPTIN */}
      {block.type === 'optin' && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Titre" value={d.title} onChange={set('title')} />
        <TextareaField label="Sous-titre" value={d.subtitle} onChange={set('subtitle')} />
        <Field label="Texte lead (bonus)" value={d.lead} onChange={set('lead')} />
        <Field label="Texte du bouton" value={d.btnText} onChange={set('btnText')} />
        <Field label="Texte confidentialité" value={d.privacy} onChange={set('privacy')} />
        <Field label="URL de redirection (après soumission)" value={d.redirectUrl} onChange={set('redirectUrl')} placeholder="https://..." />
        <div style={s.row}>
          <label style={s.label}>Champs du formulaire</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--text)', fontSize: 13 }}>
            <input type="checkbox" checked={d.fields?.includes('firstName')} onChange={e => {
              const fields = d.fields || ['email']
              set('fields')(e.target.checked ? ['firstName', 'email'] : ['email'])
            }} /> Inclure le champ Prénom
          </label>
        </div>
      </>)}

      {/* GUARANTEE */}
      {block.type === 'guarantee' && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Titre" value={d.title} onChange={set('title')} />
        <TextareaField label="Texte" value={d.text} onChange={set('text')} />
      </>)}

      {/* CTA */}
      {block.type === 'cta' && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Titre" value={d.title} onChange={set('title')} />
        <Field label="Sous-titre" value={d.subtitle} onChange={set('subtitle')} />
        <Field label="Texte du bouton" value={d.btnText} onChange={set('btnText')} />
        <Field label="Lien du bouton" value={d.btnLink} onChange={set('btnLink')} placeholder="#order" />
      </>)}

      {/* RICHTEXT */}
      {block.type === 'richtext' && (<>
        <SectionTitle>Contenu HTML</SectionTitle>
        <TextareaField label="Contenu (HTML accepté)" value={d.content} onChange={set('content')} />
        <Field label="Largeur max (px)" value={d.maxWidth} onChange={set('maxWidth')} type="number" />
      </>)}

      {/* Generic title for complex blocks */}
      {['benefits', 'testimonials', 'pricing', 'faq'].includes(block.type) && (<>
        <SectionTitle>Contenu</SectionTitle>
        <Field label="Titre de section" value={d.title} onChange={set('title')} />
        {d.subtitle !== undefined && <Field label="Sous-titre" value={d.subtitle} onChange={set('subtitle')} />}
        <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 12, marginTop: 8 }}>
          <p style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.5 }}>
            💡 <strong style={{ color: 'var(--text)' }}>Astuce :</strong> Utilisez le bouton <strong style={{ color: 'var(--gold)' }}>"Générer avec l'IA"</strong> ci-dessus pour remplir automatiquement tous les items de ce bloc en quelques secondes.
          </p>
        </div>
      </>)}
    </div>
  )
}
