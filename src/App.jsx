import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AuthScreen from './components/AuthScreen.jsx'
import AppShell from './components/AppShell.jsx'
import { BusinessOSProvider, useBusinessOS } from './context/BusinessOSContext.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import CustomersPage from './pages/CustomersPage.jsx'
import ExpensesPage from './pages/ExpensesPage.jsx'
import ItemsPage from './pages/ItemsPage.jsx'
import RatesPage from './pages/RatesPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import SellPage from './pages/SellPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import StockInPage from './pages/StockInPage.jsx'
import SuppliersPage from './pages/SuppliersPage.jsx'

function ProtectedLayout() {
  const { authenticated, bootstrapping } = useBusinessOS()

  if (bootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--page-bg)] px-6">
        <div className="w-full max-w-md rounded-[32px] border border-white/70 bg-white/85 p-8 text-center shadow-[var(--shadow-soft)] backdrop-blur-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--text-dim)]">BusinessOS</p>
          <h1 className="mt-3 text-2xl font-semibold text-[var(--text-strong)]">Preparing your workspace</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Connecting the interface to your backend data and restoring your session.</p>
        </div>
      </div>
    )
  }

  if (!authenticated) return <AuthScreen />

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

export default function App() {
  return (
    <BusinessOSProvider>
      <Routes>
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/stock-in" element={<StockInPage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/rates" element={<RatesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BusinessOSProvider>
  )
}
