import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { loadSettings, saveSettings } from '../utils/storage.js'

export default function Settings() {
  const [settings, setSettings] = useState({ apiKey: '', theme: 'dark', lang: 'fr' })
  const [saved, setSaved] = useState(false)
  const [testResult, setTestResult] = useState('')
  const [testing, setTesting] = useState(false)

  useEffect(() => { setSettings(loadSettings()) }, [])

  const handleSave = () => {
    saveSettings(settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const testApiKey = async () => {
    if (!settings.apiKey) { setTestResult('❌ Entrez une clé API'); return }
    setTesting(true); setTestResult('')
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': settings.apiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 10, messages: [{ role: 'user', content: 'hi' }] }),
      })
      if (res.ok) setTestResult('✅ Clé API valide ! L\'IA est opérationnelle.')
      else { const e = await res.json(); setTestResult(`❌ Erreur: ${e?.error?.message || res.status}`) }
    } catch { setTestResult('❌ Erreur réseau') }
    finally { setTesting(false) }
  }

  const inp = { width: '100%', padding: '12px 16px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--surface2)', color: 'var(--text)', fontSize: 14, boxSizing: 'border-box', outline: 'none' }
  const lbl = { display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: .5 }
  const card = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 28, marginBottom: 20 }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', marginBottom: 8 }}>⚙ Paramètres</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 36 }}>Configurez votre clé API et vos préférences.</p>

        {/* AI API Key */}
        <div style={card}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>🤖 Clé API Anthropic (Claude IA)</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>
            Obtenez votre clé gratuite sur <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)' }}>console.anthropic.com</a>.
            Elle permet de générer automatiquement tout le contenu de vos tunnels (titres, arguments, témoignages, FAQ, prix...).
          </p>
          <label style={lbl}>Clé API</label>
          <input type="password" value={settings.apiKey} onChange={e => setSettings(s => ({ ...s, apiKey: e.target.value }))}
            placeholder="sk-ant-api03-..." style={{ ...inp, marginBottom: 12, fontFamily: 'monospace' }} />
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={testApiKey} disabled={testing}
              style={{ padding: '10px 20px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              {testing ? '⏳ Test...' : '🔍 Tester la clé'}
            </button>
          </div>
          {testResult && <div style={{ marginTop: 10, padding: '10px 14px', background: 'var(--surface2)', borderRadius: 8, fontSize: 13 }}>{testResult}</div>}
          <div style={{ marginTop: 16, background: '#f5a62310', border: '1px solid #f5a62330', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: 'var(--muted)' }}>
            🔒 Votre clé est stockée uniquement dans votre navigateur (localStorage). Elle n'est jamais envoyée à nos serveurs.
          </div>
        </div>

        {/* How to get API key */}
        <div style={{ ...card, background: 'var(--surface2)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>📖 Comment obtenir une clé API Anthropic ?</h3>
          <ol style={{ paddingLeft: 20, color: 'var(--muted)', fontSize: 13, lineHeight: 2.2 }}>
            <li>Allez sur <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)' }}>console.anthropic.com</a></li>
            <li>Créez un compte gratuit (5$ de crédits offerts)</li>
            <li>Allez dans "API Keys" → "Create Key"</li>
            <li>Copiez la clé et collez-la ci-dessus</li>
            <li>Cliquez "Tester" pour vérifier, puis "Sauvegarder"</li>
          </ol>
        </div>

        {/* Save */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={handleSave} style={{ flex: 1, padding: '14px', background: 'linear-gradient(135deg, var(--gold), #e08b0f)', border: 'none', borderRadius: 10, color: '#000', fontSize: 15, fontWeight: 800, cursor: 'pointer' }}>
            {saved ? '✅ Paramètres sauvegardés !' : '💾 Sauvegarder les paramètres'}
          </button>
          <Link to="/" style={{ padding: '14px 24px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--muted)', textDecoration: 'none', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center' }}>
            ← Retour
          </Link>
        </div>
      </div>
    </div>
  )
}
