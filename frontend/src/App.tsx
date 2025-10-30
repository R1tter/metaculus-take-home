import { Link, Outlet } from 'react-router-dom'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="container py-4 flex items-center justify-between">
          <Link to="/" className="font-semibold text-lg">Forecasting App</Link>
          <nav className="text-sm opacity-90">React · Chart.js · DRF</nav>
        </div>
      </header>
      <main className="container py-6">
        <Outlet />
      </main>
      <footer className="py-6">
        <div className="container text-xs text-gray-500">© {new Date().getFullYear()} Forecasting App</div>
      </footer>
    </div>
  )
}
