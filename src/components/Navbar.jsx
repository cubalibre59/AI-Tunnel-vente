import { Link, useLocation } from 'react-router-dom'

export default function Navbar({ right }) {
  const loc = useLocation()
  return (
    <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: 58, background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, var(--gold), #e08b0f)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⚡</div>
        <div>
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 15, fontFamily: 'var(--font-display)' }}>AI-Tunnel</span>
          <span style={{ color: 'var(--gold)', fontWeight: 800, fontSize: 15, fontFamily: 'var(--font-display)' }}>Vente</span>
        </div>
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {right}
        <Link to="/settings" style={{ padding: '6px 12px', borderRadius: 8, textDecoration: 'none', color: 'var(--muted)', fontSize: 13, background: loc.pathname === '/settings' ? 'var(--surface2)' : 'none' }}>⚙ Paramètres</Link>
      </div>
    </nav>
  )
}
