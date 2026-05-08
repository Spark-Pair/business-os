import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { APP_NAME } from '../config/app.js'
import { getModuleByPath, getModuleInitials, NAV_ITEMS } from '../lib/business-os.js'
import { GhostBtn, Modal } from './ui.jsx'

export default function AppShell({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [showHelp, setShowHelp] = useState(false)
  const {
    activeCustomers,
    activeSuppliers,
    backendError,
    data,
    handleLogout,
  } = useBusinessOS()

  const activeModule = getModuleByPath(location.pathname)

  useEffect(() => {
    const handler = event => {
      // Alt+1-0 for navigation
      if (event.altKey && !event.ctrlKey && !event.shiftKey) {
        const target = NAV_ITEMS.find(item => item.key === event.key)
        if (target) {
          event.preventDefault()
          navigate(target.path)
        }
      }
      // Ctrl/Cmd+K for search globally (future enhancement)
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault()
        // Will be used for global search/command palette
      }
      // ? for help
      if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault()
        setShowHelp(true)
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  return (
    <div className="flex min-h-screen overflow-hidden bg-[var(--page-bg)] text-[var(--text-strong)]">
      <aside className="relative my-5 ml-5 hidden w-72 shrink-0 flex-col overflow-hidden rounded-[24px] border border-[var(--line-soft)] bg-white xl:flex">
        <div className="border-b border-[var(--line-soft)] px-6 pb-5 pt-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1a1a1a]">
              <span className="text-xs font-medium tracking-tight text-white">BO</span>
            </div>
            <div>
              <h1 className="text-xl font-medium leading-none tracking-tight text-[var(--text-strong)]">{APP_NAME}</h1>
              <span className="text-[10px] font-medium uppercase tracking-widest text-[var(--text-dim)]">Connected workspace</span>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-3" style={{ scrollbarWidth: 'none' }}>
          {NAV_ITEMS.map(item => {
            const isActive = item.path === activeModule.path
            return (
              <button
                key={item.label}
                type="button"
                title={`${item.label} (Alt+${item.key})`}
                onClick={() => navigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${isActive ? 'bg-black/90 text-white' : 'text-[var(--text-muted)] hover:bg-gray-200/80 hover:text-black/90'}`}
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-medium ${isActive ? 'bg-white/15 text-white' : 'bg-gray-100 text-[var(--text-dim)]'}`}>
                  {getModuleInitials(item.label)}
                </div>
                <span className="flex-1 text-sm font-medium">{item.label}</span>
                <span className={`text-[9px] font-medium ${isActive ? 'opacity-60' : 'opacity-0'}`}>⌥{item.key}</span>
              </button>
            )
          })}
        </nav>

        <div className="mx-3 mb-3 rounded-2xl border border-[var(--line-soft)] bg-[#F7F7F5] p-4">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-widest text-[var(--text-dim)]">Workspace</p>
          <div className="flex flex-col gap-1">
            {[
              [data.items.length, 'catalog items'],
              [activeCustomers.length, 'active customers'],
              [activeSuppliers.length, 'active suppliers'],
            ].map(([count, label]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-[var(--text-muted)] capitalize">{label}</span>
                <span className="text-sm font-semibold text-[var(--text-strong)]">{count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-[var(--line-soft)] pt-4">
            <p className="text-[11px] leading-5 text-[var(--text-dim)]">
              <kbd className="rounded border border-[var(--line-soft)] bg-white px-1 py-0.5 text-[9px] font-medium text-[var(--text-muted)]">Alt</kbd> + <kbd className="rounded border border-[var(--line-soft)] bg-white px-1 py-0.5 text-[9px] font-medium text-[var(--text-muted)]">1-0</kbd> navigate
            </p>
          </div>
        </div>

        <div className="border-t border-[var(--line-soft)] p-4">
          <GhostBtn onClick={handleLogout} className="w-full justify-center py-2.5" aria-label="Logout from BusinessOS">
            Logout
          </GhostBtn>
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto" style={{ scrollbarWidth: 'thin' }} id="main-content">
        {/* <div className="rounded-[20px] border border-[var(--line-soft)] bg-white px-5 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[22px] font-medium tracking-tight text-[var(--text-strong)]">{activeModule.label}</h2>
                <span className="hidden h-4 w-px bg-[var(--line-soft)] sm:block" />
                <p className="text-[11px] font-medium uppercase tracking-widest text-[var(--text-dim)]">{displayDate}</p>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">{MODULE_DESC[activeModule.label]}</p>
            </div>

            <div className="flex items-center gap-3 self-start lg:self-auto">
              <span className="rounded-full border border-[var(--line-soft)] bg-[#F7F7F5] px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-[var(--text-dim)]">
                Sync {syncStatus === 'idle' ? 'Ready' : syncStatus}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 xl:hidden">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {NAV_ITEMS.map(item => {
                const isActive = item.path === activeModule.path
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition ${isActive ? 'bg-[#1a1a1a] text-white' : 'border border-[var(--line-soft)] bg-white text-[var(--text-muted)]'}`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div> */}

        {backendError && (
          <div className="rounded-[22px] border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-800 shadow-sm">
            {backendError}
          </div>
        )}

        {children}
      </main>

      <Modal open={showHelp} title="Keyboard Shortcuts" onClose={() => setShowHelp(false)}>
        <div className="space-y-4">
          <div>
            <h4 className="mb-2 text-sm font-medium text-[var(--text-strong)]">Navigation</h4>
            <div className="space-y-2 text-sm">
              {NAV_ITEMS.map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">{item.label}</span>
                  <kbd className="rounded border border-[var(--line-soft)] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[var(--text-muted)]">Alt+{item.key}</kbd>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-medium text-[var(--text-strong)]">Actions</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-[var(--text-muted)]">Search items (in Sell)</span>
                <kbd className="rounded border border-[var(--line-soft)] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[var(--text-muted)]">/</kbd>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--text-muted)]">Checkout (in Sell)</span>
                <kbd className="rounded border border-[var(--line-soft)] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[var(--text-muted)]">Ctrl+Enter</kbd>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--text-muted)]">Create item</span>
                <kbd className="rounded border border-[var(--line-soft)] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[var(--text-muted)]">Ctrl+N</kbd>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--text-muted)]">Show this help</span>
                <kbd className="rounded border border-[var(--line-soft)] bg-[#F7F7F5] px-2 py-1 text-xs font-medium text-[var(--text-muted)]">?</kbd>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <p className="text-xs text-[var(--text-dim)]">More shortcuts will be added for other modules. Press <kbd className="rounded border border-[var(--line-soft)] bg-[#F7F7F5] px-1 py-0.5 text-[9px] font-medium text-[var(--text-muted)]">Esc</kbd> to close modals.</p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
