// ─── AI Content Generation via Claude API ────────────────────────────────────
// Uses the Anthropic API to generate sales copy for each block type

const SYSTEM_PROMPT = `Tu es un expert en copywriting et tunnels de vente haute-conversion.
Tu génères du contenu persuasif, émotionnel et optimisé pour la conversion.
Réponds UNIQUEMENT en JSON valide, sans backticks ni markdown.
Utilise des emojis pertinents. Sois percutant, clair et orienté bénéfices.`

const buildPrompt = (blockType, context) => {
  const ctx = context || {}
  const product = ctx.product || 'votre produit/service'
  const audience = ctx.audience || 'entrepreneurs et indépendants'
  const price = ctx.price || '197'
  const niche = ctx.niche || 'business en ligne'

  const prompts = {
    hero: `Génère un bloc HERO haute-conversion pour: "${product}" destiné à: ${audience}. 
Prix indicatif: ${price}€. Niche: ${niche}.
Retourne JSON: {"badge":"...","headline":"...","subheadline":"...","cta":"...","subCta":"..."}`,

    benefits: `Génère 4 bénéfices clés pour: "${product}" destiné à: ${audience}.
Retourne JSON: {"title":"...","items":[{"icon":"emoji","title":"...","desc":"..."},...]}}`,

    testimonials: `Génère 3 témoignages réalistes et convaincants pour: "${product}" dans la niche: ${niche}.
Retourne JSON: {"title":"...","items":[{"name":"Prénom N.","role":"...","text":"...","rating":5,"avatar":"emoji"},...]}}`,

    pricing: `Génère 3 plans tarifaires (Starter/Pro/VIP) pour: "${product}". Prix moyen cible: ${price}€.
Retourne JSON: {"title":"...","subtitle":"...","plans":[{"name":"...","price":"XX","period":"paiement unique","features":["...","...","...","..."],"popular":false,"cta":"..."},...]}}`,

    faq: `Génère 4 questions-réponses FAQ persuasives pour: "${product}" destiné à: ${audience}.
Retourne JSON: {"title":"...","items":[{"q":"...","a":"..."},...]}}`,

    cta: `Génère un appel à l'action puissant pour: "${product}" destiné à: ${audience}.
Retourne JSON: {"title":"...","subtitle":"...","btnText":"..."}`,

    guarantee: `Génère une garantie rassurante pour: "${product}".
Retourne JSON: {"title":"...","text":"..."}`,

    optin: `Génère un formulaire opt-in avec lead magnet pour: "${product}" destiné à: ${audience}.
Retourne JSON: {"title":"...","subtitle":"...","lead":"...","btnText":"...","privacy":"..."}`,

    countdown: `Génère un texte d'urgence pour un compte à rebours pour: "${product}".
Retourne JSON: {"title":"...","subtitle":"..."}`,

    video: `Génère les textes d'introduction d'une vidéo de vente pour: "${product}".
Retourne JSON: {"title":"...","subtitle":"..."}`,
  }

  return prompts[blockType] || `Génère du contenu marketing pour le bloc "${blockType}" du produit: "${product}". Retourne JSON valide.`
}

export const generateBlockContent = async (blockType, context, apiKey) => {
  if (!apiKey) throw new Error('Clé API Anthropic manquante. Ajoutez-la dans Paramètres.')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildPrompt(blockType, context) }],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Erreur API: ${response.status}`)
  }

  const data = await response.json()
  const text = data.content?.[0]?.text || ''

  try {
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch {
    throw new Error('Réponse AI invalide. Réessayez.')
  }
}

export const generateFullFunnel = async (context, apiKey, onProgress) => {
  const blockTypes = ['hero', 'benefits', 'video', 'testimonials', 'pricing', 'guarantee', 'faq', 'cta']
  const results = {}

  for (let i = 0; i < blockTypes.length; i++) {
    const type = blockTypes[i]
    if (onProgress) onProgress(type, i, blockTypes.length)
    try {
      results[type] = await generateBlockContent(type, context, apiKey)
      await new Promise(r => setTimeout(r, 300)) // rate limiting
    } catch (err) {
      console.warn(`Erreur génération ${type}:`, err)
    }
  }

  return results
}
