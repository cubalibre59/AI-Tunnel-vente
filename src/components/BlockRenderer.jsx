import { useState, useEffect, useRef } from 'react'

// ─── Countdown with persistence ───────────────────────────────────────────────
function CountdownBlock({ data: d }) {
  const key = useRef(`cd_${Math.random().toString(36).slice(2, 7)}`)
  const [time, setTime] = useState({ h: '00', m: '00', s: '00' })

  useEffect(() => {
    let end = parseInt(localStorage.getItem(key.current) || '0')
    if (!end || end < Date.now()) {
      end = Date.now() + ((d.endHours || 5) * 3600 + (d.endMinutes || 47) * 60) * 1000
      localStorage.setItem(key.current, end)
    }
    const tick = () => {
      const diff = Math.max(0, end - Date.now())
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setTime({ h: String(h).padStart(2, '0'), m: String(m).padStart(2, '0'), s: String(s).padStart(2, '0') })
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [d.endHours, d.endMinutes])

  return (
    <section style={{ background: `linear-gradient(135deg, ${d.bgColor}, #8b0000)`, padding: '44px 24px', textAlign: 'center' }}>
      <h2 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>{d.title}</h2>
      <p style={{ color: 'rgba(255,255,255,.75)', marginBottom: 28, fontSize: '.9rem' }}>{d.subtitle}</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center' }}>
        {[['Heures', time.h], ['Minutes', time.m], ['Secondes', time.s]].map(([label, val], i) => (
          <>
            {i > 0 && <span style={{ color: '#fff', fontSize: '2.5rem', opacity: .5, marginBottom: 20 }}>:</span>}
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ background: 'rgba(0,0,0,.4)', borderRadius: 14, padding: '18px 28px', fontSize: '3rem', fontWeight: 900, color: '#fff', minWidth: 90, fontFamily: 'monospace' }}>{val}</div>
              <div style={{ color: 'rgba(255,255,255,.6)', fontSize: 11, marginTop: 6 }}>{label}</div>
            </div>
          </>
        ))}
      </div>
    </section>
  )
}

// ─── Main block renderer ──────────────────────────────────────────────────────
export default function BlockRenderer({ block }) {
  const d = block.data

  switch (block.type) {
    case 'hero': return (
      <section style={{ background: `linear-gradient(135deg, ${d.bgColor} 0%, #302b63 50%, #24243e 100%)`, padding: '90px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 0%, ${d.accentColor}20 0%, transparent 70%)`, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', maxWidth: 860, margin: '0 auto' }}>
          <span style={{ background: `${d.accentColor}22`, border: `1px solid ${d.accentColor}66`, color: d.accentColor, padding: '7px 20px', borderRadius: 50, fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>{d.badge}</span>
          <h1 style={{ color: d.textColor, fontSize: 'clamp(2rem,5vw,3.6rem)', fontWeight: 900, margin: '28px 0 20px', lineHeight: 1.1 }}>{d.headline}</h1>
          <p style={{ color: '#ccc', fontSize: '1.15rem', marginBottom: 40, lineHeight: 1.7, maxWidth: 680, marginLeft: 'auto', marginRight: 'auto' }}>{d.subheadline}</p>
          <a href={d.ctaLink} style={{ display: 'inline-block', background: `linear-gradient(135deg, ${d.accentColor}, #e67e22)`, color: '#fff', padding: '20px 56px', borderRadius: 50, fontSize: '1.1rem', fontWeight: 800, textDecoration: 'none', boxShadow: `0 10px 40px ${d.accentColor}55` }}>{d.cta}</a>
          <p style={{ color: '#888', fontSize: 13, marginTop: 18 }}>{d.subCta}</p>
        </div>
      </section>
    )

    case 'benefits': return (
      <section style={{ background: d.bgColor, padding: '80px 24px' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.1rem', fontWeight: 800, marginBottom: 56, color: '#1a1a2e' }}>{d.title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 24 }}>
            {d.items?.map((item, i) => (
              <div key={i} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 20, padding: '28px 24px', boxShadow: '0 4px 24px rgba(0,0,0,.06)', textAlign: 'center' }}>
                <div style={{ fontSize: '2.8rem', marginBottom: 14 }}>{item.icon}</div>
                <h3 style={{ color: '#1a1a2e', fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ color: '#666', fontSize: '.9rem', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )

    case 'video': return (
      <section style={{ background: `linear-gradient(135deg, ${d.bgColor}, #302b63)`, padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: 800, marginBottom: 12 }}>{d.title}</h2>
          <p style={{ color: '#aaa', marginBottom: 36 }}>{d.subtitle}</p>
          <div style={{ position: 'relative', paddingBottom: '56.25%', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,.6)', border: `2px solid ${d.accentColor}44` }}>
            <iframe src={d.videoUrl} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }} allowFullScreen title="video" loading="lazy" />
          </div>
        </div>
      </section>
    )

    case 'testimonials': return (
      <section style={{ background: d.bgColor, padding: '80px 24px' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.1rem', fontWeight: 800, marginBottom: 56, color: '#1a1a2e' }}>{d.title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}>
            {d.items?.map((t, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 20, padding: 32, boxShadow: '0 4px 24px rgba(0,0,0,.08)', borderLeft: `5px solid ${d.accentColor}` }}>
                <div style={{ color: d.accentColor, fontSize: '1.3rem', marginBottom: 14 }}>{'★'.repeat(t.rating)}</div>
                <p style={{ color: '#444', fontSize: '.95rem', lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '2.4rem' }}>{t.avatar}</span>
                  <div><div style={{ fontWeight: 700, color: '#1a1a2e' }}>{t.name}</div><div style={{ color: '#999', fontSize: '.85rem' }}>{t.role}</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )

    case 'pricing': return (
      <section style={{ background: `linear-gradient(135deg, ${d.bgColor}, #302b63)`, padding: '80px 24px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ color: '#fff', fontSize: '2.1rem', fontWeight: 800, marginBottom: 10 }}>{d.title}</h2>
          <p style={{ color: '#aaa', marginBottom: 56 }}>{d.subtitle}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}>
            {d.plans?.map((plan, i) => (
              <div key={i} style={{ background: plan.popular ? `${d.accentColor}18` : 'rgba(255,255,255,.05)', border: plan.popular ? `2px solid ${d.accentColor}` : '1px solid rgba(255,255,255,.12)', borderRadius: 24, padding: 36, position: 'relative', textAlign: 'center' }}>
                {plan.popular && <div style={{ position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%)', background: d.accentColor, color: '#fff', padding: '5px 22px', borderRadius: 50, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>⭐ PLUS POPULAIRE</div>}
                <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>{plan.name}</h3>
                <div style={{ color: d.accentColor, fontSize: '3.5rem', fontWeight: 900, marginBottom: 4 }}>{plan.price}€</div>
                <div style={{ color: '#888', fontSize: '.85rem', marginBottom: 28 }}>{plan.period}</div>
                <ul style={{ listStyle: 'none', margin: '0 0 28px', textAlign: 'left' }}>
                  {plan.features?.map((f, j) => <li key={j} style={{ color: '#ccc', padding: '8px 0', fontSize: '.9rem', borderBottom: '1px solid rgba(255,255,255,.06)' }}>✓ {f}</li>)}
                </ul>
                <a href="#order" style={{ display: 'block', background: plan.popular ? `linear-gradient(135deg, ${d.accentColor}, #e67e22)` : 'transparent', border: plan.popular ? 'none' : `1.5px solid ${d.accentColor}`, color: plan.popular ? '#fff' : d.accentColor, padding: 16, borderRadius: 50, fontWeight: 700, textDecoration: 'none', fontSize: '1rem' }}>{plan.cta}</a>
              </div>
            ))}
          </div>
        </div>
      </section>
    )

    case 'countdown': return <CountdownBlock data={d} />

    case 'optin': return (
      <section style={{ background: d.bgColor, padding: '80px 24px', textAlign: 'center' }} id="optin">
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ background: `${d.accentColor}12`, border: `1.5px solid ${d.accentColor}44`, borderRadius: 20, padding: '48px 36px' }}>
            <h2 style={{ color: '#1a1a2e', fontSize: '1.8rem', fontWeight: 800, marginBottom: 10 }}>{d.title}</h2>
            <p style={{ color: '#555', marginBottom: 8 }}>{d.subtitle}</p>
            <p style={{ color: d.accentColor, fontWeight: 700, marginBottom: 32, fontSize: '.9rem' }}>{d.lead}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {d.fields?.includes('firstName') && <input type="text" placeholder="Votre prénom..." style={{ padding: '16px 20px', border: '2px solid #e0e0e0', borderRadius: 10, fontSize: '1rem', outline: 'none' }} />}
              <input type="email" placeholder="Votre meilleure adresse email..." style={{ padding: '16px 20px', border: '2px solid #e0e0e0', borderRadius: 10, fontSize: '1rem', outline: 'none' }} />
              <button style={{ background: `linear-gradient(135deg, ${d.accentColor}, #e67e22)`, color: '#fff', padding: '18px', borderRadius: 50, fontSize: '1.05rem', fontWeight: 800, border: 'none', cursor: 'pointer', boxShadow: `0 10px 30px ${d.accentColor}44` }}>{d.btnText}</button>
            </div>
            <p style={{ color: '#999', fontSize: 12, marginTop: 14 }}>{d.privacy}</p>
          </div>
        </div>
      </section>
    )

    case 'guarantee': return (
      <section style={{ background: d.bgColor, padding: '56px 24px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 28, background: '#f0fff4', border: `2px solid ${d.accentColor}44`, borderRadius: 20, padding: 32, flexWrap: 'wrap' }}>
          <div style={{ fontSize: '5rem', flexShrink: 0 }}>🛡️</div>
          <div style={{ flex: 1 }}>
            <h3 style={{ color: d.accentColor, fontSize: '1.3rem', fontWeight: 800, marginBottom: 10 }}>{d.title}</h3>
            <p style={{ color: '#444', lineHeight: 1.7 }}>{d.text}</p>
          </div>
        </div>
      </section>
    )

    case 'faq': return (
      <section style={{ background: d.bgColor, padding: '80px 24px' }}>
        <div style={{ maxWidth: 740, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.1rem', fontWeight: 800, marginBottom: 48, color: '#1a1a2e' }}>{d.title}</h2>
          {d.items?.map((item, i) => (
            <details key={i} style={{ marginBottom: 12, background: '#fff', border: '1.5px solid #e8e8e8', borderRadius: 14, overflow: 'hidden', cursor: 'pointer' }}>
              <summary style={{ padding: '20px 24px', fontWeight: 700, color: '#1a1a2e', fontSize: '1rem', borderLeft: `5px solid ${d.accentColor}`, listStyle: 'none', display: 'flex', justifyContent: 'space-between' }}>
                {item.q} <span style={{ fontSize: '1.2rem' }}>›</span>
              </summary>
              <div style={{ padding: '0 24px 20px', color: '#666', fontSize: '.9rem', lineHeight: 1.7 }}>{item.a}</div>
            </details>
          ))}
        </div>
      </section>
    )

    case 'cta': return (
      <section style={{ background: `linear-gradient(135deg, ${d.bgColor}, #302b63)`, padding: '96px 24px', textAlign: 'center' }}>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <h2 style={{ color: '#fff', fontSize: '2.5rem', fontWeight: 900, marginBottom: 14, lineHeight: 1.15 }}>{d.title}</h2>
          <p style={{ color: '#aaa', fontSize: '1.1rem', marginBottom: 44 }}>{d.subtitle}</p>
          <a href={d.btnLink} style={{ display: 'inline-block', background: `linear-gradient(135deg, ${d.accentColor}, #e67e22)`, color: '#fff', padding: '22px 64px', borderRadius: 50, fontSize: '1.15rem', fontWeight: 800, textDecoration: 'none', boxShadow: `0 14px 50px ${d.accentColor}55` }}>{d.btnText}</a>
        </div>
      </section>
    )

    case 'richtext': return (
      <section style={{ background: d.bgColor, padding: '64px 24px' }}>
        <div style={{ maxWidth: `${d.maxWidth || 800}px`, margin: '0 auto', color: d.textColor || '#1a1a2e', lineHeight: 1.8, fontSize: '1rem' }}
          dangerouslySetInnerHTML={{ __html: d.content }} />
      </section>
    )

    case 'divider': return (
      <div style={{ background: d.bgColor, padding: '24px 0' }}>
        <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${d.accentColor}, transparent)`, maxWidth: 400, margin: '0 auto', borderRadius: 3 }} />
      </div>
    )

    default: return (
      <div style={{ padding: 24, background: '#eee', textAlign: 'center', color: '#999', fontSize: 14 }}>
        Bloc inconnu: {block.type}
      </div>
    )
  }
}
