import { APP_NAME } from '../config/app.js'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { FieldLabel, FormError, Input, PrimaryBtn } from './ui.jsx'

export default function AuthScreen() {
  const { authForm, setAuthForm, authMode, handleAuthSubmit, backendError } = useBusinessOS()

  return (
    <div className="relative flex items-center justify-center overflow-hidden bg-[var(--page-bg)] px-5 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(191,219,254,0.9),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(245,208,254,0.45),transparent_24%),linear-gradient(180deg,#fffdf8_0%,#f7f5ef_100%)]" />
      <div className="pointer-events-none absolute left-[-6rem] top-16 h-56 w-56 rounded-full bg-white/70 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-64 w-64 rounded-full bg-amber-100/60 blur-3xl" />

      <div className="relative grid w-full max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden rounded-[40px] border border-white/70 bg-white/55 p-10 shadow-[var(--shadow-soft)] backdrop-blur-xl lg:flex lg:flex-col lg:justify-between">
          <div>
            <span className="inline-flex rounded-full border border-[var(--line-soft)] bg-white/80 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--text-dim)]">
              Minimal operating workspace
            </span>
            <h1 className="mt-8 max-w-lg text-5xl font-semibold tracking-[-0.06em] text-[var(--text-strong)]">
              Calm interface. Real backend. Business flow that stays in sync.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[var(--text-muted)]">
              Sales, stock, rates, ledgers, and settings now sit on a persistent backend so the app feels like a product, not a browser mockup.
            </p>
          </div>

          <div className="grid gap-4">
            {[
              ['Persistent data', 'Your workspace state is stored by the backend instead of disappearing with local browser storage.'],
              ['Fast daily tasks', 'POS, stock-in, expenses, rates, and reporting stay one click away inside the same rhythm.'],
              ['Balanced light theme', 'Soft contrast, generous spacing, and cleaner typography reduce friction over long sessions.'],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-[26px] border border-white/75 bg-white/70 p-5 backdrop-blur">
                <p className="text-sm font-semibold text-[var(--text-strong)]">{title}</p>
                <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[36px] border border-white/75 bg-white/84 p-8 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:p-10">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] shadow-[var(--shadow-accent)]">
                <span className="text-sm font-semibold text-white">BO</span>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--text-dim)]">Workspace Access</p>
                <h2 className="text-3xl font-semibold tracking-[-0.05em] text-[var(--text-strong)]">{APP_NAME}</h2>
              </div>
            </div>

            <p className="max-w-md text-sm leading-6 text-[var(--text-muted)]">
              {authMode === 'setup'
                ? 'Create a 4-digit PIN to activate the backend-backed workspace.'
                : 'Enter your 4-digit PIN to unlock the latest synced business data.'}
            </p>
          </div>

          <form className="mt-8 flex flex-col gap-4" onSubmit={handleAuthSubmit}>
            {authMode === 'setup' ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>New PIN</FieldLabel>
                  <Input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={authForm.pin}
                    placeholder="• • • •"
                    autoFocus
                    onChange={event => setAuthForm(current => ({ ...current, pin: event.target.value.replace(/\D/g, '').slice(0, 4) }))}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <FieldLabel>Confirm PIN</FieldLabel>
                  <Input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={authForm.confirmPin}
                    placeholder="• • • •"
                    onChange={event => setAuthForm(current => ({ ...current, confirmPin: event.target.value.replace(/\D/g, '').slice(0, 4) }))}
                  />
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-1.5">
                <FieldLabel>PIN</FieldLabel>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={authForm.pin}
                  placeholder="• • • •"
                  autoFocus
                  onChange={event => setAuthForm(current => ({ ...current, pin: event.target.value.replace(/\D/g, '').slice(0, 4) }))}
                />
              </div>
            )}

            {backendError && <FormError>{backendError}</FormError>}
            {authForm.error && <FormError>{authForm.error}</FormError>}

            <PrimaryBtn type="submit" disabled={authForm.loading} className="mt-2 w-full">
              {authForm.loading ? 'Verifying…' : authMode === 'setup' ? 'Create PIN & Enter' : 'Unlock Workspace'}
            </PrimaryBtn>
          </form>
        </section>
      </div>
    </div>
  )
}
