import { Children, forwardRef, isValidElement, useEffect, useMemo, useRef, useState } from 'react'

export function Page({ children, className = '' }) {
  return (
    <div className={`h-full ${className}`}>
      <div className="h-full mx-auto max-w-8xl px-5 pt-8 pb-5 flex flex-col">
        {children}
      </div>
    </div>
  )
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-4">
      <div>
        <p className="text-[22px] font-medium text-[#1a1a1a]">{title}</p>
        {description ? <p className="text-[11px] font-medium uppercase tracking-widest text-[#888780]">{description}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
    </div>
  )
}

export function Kbd({ children }) {
  return <kbd className="inline-flex items-center justify-center rounded border border-[#D8D8D2] bg-[#EFEFEC] px-1.5 py-0.5 font-mono text-[10px] text-[#888780] leading-tight">{children}</kbd>
}

export function ShortcutHint({ keys = [], label }) {
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-[#888780]">
      {keys.map(key => <Kbd key={key}>{key}</Kbd>)}
      <span>{label}</span>
    </span>
  )
}

export const Card = forwardRef(function Card({ children, className = '', interactive = false, ...props }, ref) {
  return (
    <div ref={ref} className={`rounded-2xl border border-[#E2E2DC] bg-white p-5 ${interactive ? 'transition-colors hover:border-[#B4B2A9]' : ''} ${className}`} {...props}>
      {children}
    </div>
  )
})

export function SubtleCard({ children, className = '', ...props }) {
  return (
    <div className={`rounded-xl border border-[#E2E2DC] bg-[#F7F7F5] px-4 py-3 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function DashedCard({ children, className = '', ...props }) {
  return (
    <div className={`rounded-2xl border border-dashed border-[#E2E2DC] px-5 py-10 text-center text-sm text-[#888780] ${className}`} {...props}>
      {children}
    </div>
  )
}

export function FormNote({ children }) {
  return <p className="rounded-xl border border-[#E2E2DC] bg-[#F7F7F5] px-4 py-3 text-[12px] leading-relaxed text-[#888780]">{children}</p>
}

export function SectionIntro({ eyebrow, title, description, actions, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <div>
        {eyebrow ? <Label>{eyebrow}</Label> : null}
        {title ? <SectionTitle>{title}</SectionTitle> : null}
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-[#888780]">{description}</p> : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  )
}

export function SectionCard({ eyebrow, title, description, actions, children, className = '' }) {
  return (
    <Card className={`p-6 ${className}`}>
      {(eyebrow || title || description || actions) ? (
        <SectionIntro eyebrow={eyebrow} title={title} description={description} actions={actions} className="mb-5" />
      ) : null}
      {children}
    </Card>
  )
}

export function MetricGrid({ children, className = '' }) {
  return <div className={`grid gap-4 sm:grid-cols-2 ${className}`}>{children}</div>
}

export function MetricCard({ label, value, hint, tone = 'default', className = '' }) {
  const toneClass = tone === 'success'
    ? 'text-[#0F6E56]'
    : tone === 'warning'
      ? 'text-[#BA7517]'
      : 'text-[#1a1a1a]'

  const hintClass = tone === 'success'
    ? 'text-[#3B6D11]'
    : tone === 'warning'
      ? 'text-[#BA7517]'
      : 'text-[#888780]'

  return (
    <SubtleCard className={`rounded-2xl px-5 py-5 ${className}`}>
      <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">{label}</p>
      <p className={`mt-2 text-[26px] font-medium ${toneClass}`}>{value}</p>
      {hint ? <p className={`mt-2 text-sm ${hintClass}`}>{hint}</p> : null}
    </SubtleCard>
  )
}

export function InfoCard({ title, description, className = '' }) {
  return (
    <Card className={`bg-white/80 ${className}`}>
      {title ? <p className="text-sm font-semibold text-[#1a1a1a]">{title}</p> : null}
      {description ? <p className="mt-2 text-sm leading-6 text-[#5F5E5A]">{description}</p> : null}
    </Card>
  )
}

export function FormField({ label, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      {children}
    </div>
  )
}

export function ModalActions({ children, className = '' }) {
  return <div className={`flex justify-end gap-2 pt-2 ${className}`}>{children}</div>
}

export function SurfaceTable({ headers = [], columns, children, className = '' }) {
  return (
    <div className={className}>
      {headers.length ? (
        <div className="hidden gap-2 rounded-2xl bg-[#F7F7F5] px-3 py-2 md:grid" style={{ gridTemplateColumns: columns }}>
          {headers.map(header => <THCell key={header}>{header}</THCell>)}
        </div>
      ) : null}
      {children}
    </div>
  )
}

export function Label({ children }) {
  return <p className="mb-1 text-[11px] font-medium uppercase tracking-widest text-[var(--text-dim)]">{children}</p>
}

export function SectionTitle({ children }) {
  return <h3 className="mt-0.5 text-[22px] font-medium tracking-tight text-[var(--text-strong)]">{children}</h3>
}

export function Badge({ green, children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${green ? 'bg-[#E1F5EE] text-[#085041]' : 'border border-[#D3D1C7] bg-[#F1EFE8] text-[#5F5E5A]'}`}>
      {children}
    </span>
  )
}

export function FieldLabel({ children }) {
  return <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-dim)]">{children}</span>
}

export const Input = forwardRef(function Input({ className = '', disabled = false, ...props }, ref) {
  return <input ref={ref} disabled={disabled} className={`w-full rounded-lg border border-[var(--line-soft)] bg-[var(--surface-muted)] px-3 py-2 text-[13px] text-[var(--text-strong)] outline-none transition-colors placeholder:text-[#B4B2A9] focus:border-[#888780] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${className}`} {...props} />
})

function getNodeText(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getNodeText).join('')
  if (isValidElement(node)) return getNodeText(node.props.children)
  return ''
}

function extractOptions(children) {
  return Children.toArray(children)
    .filter(child => isValidElement(child) && child.type === 'option')
    .map(child => ({
      value: String(child.props.value ?? ''),
      label: getNodeText(child.props.children),
      disabled: Boolean(child.props.disabled),
    }))
}

export const Select = forwardRef(function Select({ className = '', disabled = false, children, value = '', onChange, placeholder, ...props }, ref) {
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const options = useMemo(() => extractOptions(children), [children])
  const selectedOption = options.find(option => option.value === String(value)) || null
  const emptyOption = options.find(option => option.value === '')
  const displayLabel = selectedOption?.label || emptyOption?.label || placeholder || 'Select option'
  const filteredOptions = query.trim()
    ? options.filter(option => option.label.toLowerCase().includes(query.trim().toLowerCase()))
    : options

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = event => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false)
        setQuery('')
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return undefined

    window.setTimeout(() => inputRef.current?.focus(), 0)
    return undefined
  }, [open])

  const openMenu = () => {
    const nextIndex = Math.max(0, options.findIndex(option => option.value === String(value)))
    setHighlightedIndex(nextIndex >= 0 ? nextIndex : 0)
    setQuery('')
    setOpen(true)
  }

  const commitValue = option => {
    if (!option || option.disabled) return
    onChange?.({ target: { value: option.value } })
    setOpen(false)
    setQuery('')
  }

  const moveHighlight = direction => {
    if (!filteredOptions.length) return

    let next = highlightedIndex
    do {
      next = (next + direction + filteredOptions.length) % filteredOptions.length
    } while (filteredOptions[next]?.disabled && next !== highlightedIndex)

    setHighlightedIndex(next)
  }

  const commonBoxClass = `w-full rounded-lg border border-[var(--line-soft)] bg-[var(--surface-muted)] px-3 py-2 text-[13px] text-[var(--text-strong)] outline-none transition-colors focus:border-[#888780] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${className}`

  return (
    <div ref={rootRef} className="relative">
      {open ? (
        <div className={`${commonBoxClass} flex items-center gap-2`}>
          <input
            {...props}
            ref={node => {
              inputRef.current = node
              if (typeof ref === 'function') ref(node)
              else if (ref) ref.current = node
            }}
            disabled={disabled}
            value={query}
            onChange={event => {
              setQuery(event.target.value)
              setHighlightedIndex(0)
            }}
            onKeyDown={event => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                moveHighlight(1)
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                moveHighlight(-1)
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                commitValue(filteredOptions[highlightedIndex])
              }
              if (event.key === 'Escape') {
                event.preventDefault()
                setOpen(false)
                setQuery('')
              }
            }}
            placeholder={displayLabel}
            className="w-full bg-transparent outline-none placeholder:text-[#B4B2A9]"
          />
          <button type="button" onClick={() => { setOpen(false); setQuery('') }} className="text-[12px] text-[#888780]">▲</button>
        </div>
      ) : (
        <button
          {...props}
          ref={ref}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`${commonBoxClass} flex items-center justify-between text-left`}
          onClick={() => !disabled && openMenu()}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              openMenu()
            }
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              openMenu()
            }
          }}
        >
          <span className={selectedOption ? '' : 'text-[#888780]'}>{displayLabel}</span>
          <span className="text-[12px] text-[#888780]">▼</span>
        </button>
      )}

      {open ? (
        <div className="absolute z-[60] mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-[var(--line-soft)] bg-white p-1 shadow-[var(--shadow-soft)]">
          {filteredOptions.length ? (
            filteredOptions.map((option, index) => (
              <button
                key={`${option.value}-${option.label}`}
                type="button"
                disabled={option.disabled}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => commitValue(option)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] ${index === highlightedIndex ? 'bg-[#F1EFE8] text-[#1a1a1a]' : 'text-[var(--text-muted)] hover:bg-[#F7F7F5]'} ${option.disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <span>{option.label}</span>
                {String(value) === option.value ? <span className="text-[11px] text-[#888780]">Selected</span> : null}
              </button>
            ))
          ) : (
            <div className="px-3 py-2 text-[12px] text-[#888780]">No matches found.</div>
          )}
        </div>
      ) : null}
    </div>
  )
})

export function PrimaryBtn({ className = '', isLoading = false, children, disabled, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#1a1a1a] px-3.5 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <span className="inline-block animate-spin">⟳</span> : null}
      {children}
    </button>
  )
}

export function GhostBtn({ className = '', disabled = false, children, ...props }) {
  return (
    <button
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-soft)] bg-transparent px-3 py-1.5 text-[12px] font-medium text-[var(--text-muted)] transition-colors hover:border-[#B4B2A9] hover:bg-[#F1EFE8] hover:text-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

export function Chip({ active, disabled = false, children, ...props }) {
  return (
    <button
      className={`rounded-lg border px-4 py-2 text-[12px] font-medium transition-colors ${active ? 'border-[#1a1a1a] bg-[#1a1a1a] text-white' : 'border-[var(--line-soft)] bg-white text-[var(--text-muted)] hover:border-[#B4B2A9] hover:text-[#1a1a1a]'} ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

export function Toggle({ active, disabled = false, children, ...props }) {
  return (
    <button
      className={`rounded-lg px-5 py-2 text-[12px] font-medium transition-colors ${active ? 'bg-white text-[#1a1a1a] shadow-sm' : 'text-[var(--text-dim)] hover:text-[var(--text-strong)]'} ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

export function FormError({ children }) {
  return <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600" role="alert">{children}</p>
}

export function FormSuccess({ children }) {
  return <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700" role="status">{children}</p>
}

export function EmptyState({ children }) {
  return <p className="py-10 text-center text-sm font-medium text-[var(--text-dim)]">{children}</p>
}

export function Panel({ className = '', style = {}, children }) {
  return <div className={`rounded-[24px] border border-[var(--line-soft)] bg-white p-6 ${className}`} style={style}>{children}</div>
}

export function PanelHeader({ left, right, mb = true }) {
  return <div className={`flex items-start justify-between gap-3 ${mb ? 'mb-5' : ''}`}>{left}<div className="shrink-0">{right}</div></div>
}

export function THCell({ children }) {
  return <span className="text-[10px] font-medium uppercase tracking-widest text-[var(--text-dim)]">{children}</span>
}

export function Modal({ open, title, children, onClose, closeLabel = 'Close', panelClassName = '' }) {
  useEffect(() => {
    if (!open) return undefined

    const handler = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose?.()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-5 backdrop-blur-[2px]" onClick={onClose}>
      <div className={`w-full max-w-xl rounded-[24px] border border-[var(--line-soft)] bg-white p-6 shadow-[var(--shadow-soft)] ${panelClassName}`} onClick={e => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-[var(--text-dim)]">Form</p>
            <h3 className="mt-1 text-[22px] font-medium tracking-tight text-[var(--text-strong)]">{title}</h3>
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F7F7F5] text-lg font-medium text-[var(--text-muted)] transition hover:bg-[#F1EFE8] hover:text-[#1a1a1a] focus:ring-2 focus:ring-[#888780]"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel, isDangerous = false, isLoading = false }) {
  useEffect(() => {
    if (!open) return undefined

    const handler = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancel?.()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onCancel, open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-5 backdrop-blur-[2px]" onClick={onCancel}>
      <div className="w-full max-w-sm rounded-[24px] border border-[var(--line-soft)] bg-white p-6 shadow-[var(--shadow-soft)]" onClick={event => event.stopPropagation()}>
        <h3 className="mb-2 text-lg font-medium text-[var(--text-strong)]">{title}</h3>
        <p className="mb-6 text-sm text-[var(--text-muted)]">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 rounded-lg border border-[var(--line-soft)] bg-[#F7F7F5] px-4 py-2 text-sm font-medium text-[var(--text-muted)] transition hover:bg-[#F1EFE8] focus:ring-2 focus:ring-[#888780]"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white transition ${isDangerous ? 'bg-[#A32D2D] hover:opacity-90' : 'bg-[#1a1a1a] hover:opacity-85'}`}
          >
            {isLoading ? 'Saving...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Toast({ message, type = 'info', onClose }) {
  if (!message) return null

  const bgColor = type === 'success' ? 'bg-emerald-50 border-emerald-200' :
                  type === 'error' ? 'bg-red-50 border-red-200' :
                  'bg-blue-50 border-blue-200'
  const textColor = type === 'success' ? 'text-emerald-700' :
                    type === 'error' ? 'text-red-700' :
                    'text-blue-700'

  return (
    <div className={`fixed bottom-5 right-5 z-40 rounded-lg border p-4 ${bgColor} ${textColor} text-sm font-medium shadow-sm`} role="status">
      <div className="flex items-center justify-between gap-3">
        <span>{message}</span>
        {onClose && <button onClick={onClose} className="text-lg font-bold opacity-50 hover:opacity-100">×</button>}
      </div>
    </div>
  )
}
