// ─── Local storage helpers ───────────────────────────────────────────────────
const KEY = 'ai_tunnel_vente_funnels'
const SETTINGS_KEY = 'ai_tunnel_vente_settings'

export const loadFunnels = () => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export const saveFunnels = (funnels) => {
  localStorage.setItem(KEY, JSON.stringify(funnels))
}

export const loadSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? JSON.parse(raw) : { apiKey: '', theme: 'dark', lang: 'fr' }
  } catch { return { apiKey: '', theme: 'dark', lang: 'fr' } }
}

export const saveSettings = (settings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export const generateId = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36)
