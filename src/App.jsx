import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Builder from './pages/Builder.jsx'
import Preview from './pages/Preview.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/builder/:funnelId" element={<Builder />} />
      <Route path="/preview/:funnelId" element={<Preview />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  )
}
