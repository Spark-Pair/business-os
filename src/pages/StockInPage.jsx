import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptyStockLine, formatCurrency, formatDisplayDate, todayString } from '../lib/business-os.js'
import { Badge, Card, DashedCard, FormError, FormField, GhostBtn, Input, Modal, ModalActions, Page, PageHeader, PrimaryBtn, Select, ShortcutHint, SubtleCard, SurfaceTable, Toast } from '../components/ui.jsx'

export default function StockInPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [search, setSearch] = useState('')
  const searchRef = useRef(null)
  const { activeItems, activeSuppliers, currency, data, saveStockIn, setStockInForm, stockInForm, updateStockLine } = useBusinessOS()

  const recentStockIns = useMemo(() => {
    const query = search.trim().toLowerCase()
    return [...data.stockIns]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter(entry => {
        if (!query) return true
        const supplier = data.suppliers.find(item => item.id === entry.supplierId)
        const supplierName = supplier?.name?.toLowerCase() || ''
        const itemNames = entry.lines
          .map(line => data.items.find(item => item.id === line.itemId)?.name?.toLowerCase() || '')
          .join(' ')
        return supplierName.includes(query) || itemNames.includes(query) || entry.date.includes(query)
      })
      .slice(0, 8)
  }, [data.items, data.stockIns, data.suppliers, search])

  const hasAutoRates = stockInForm.lines.some(line => line.autoPurchasePrice || line.autoWholesalePrice || line.autoRetailPrice)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2200)
  }, [])

  const resetForm = useCallback(() => {
    setStockInForm({ supplierId: '', date: todayString(), lines: [emptyStockLine()], error: '' })
  }, [setStockInForm])

  const closeModal = useCallback(() => {
    resetForm()
    setIsModalOpen(false)
  }, [resetForm])

  const openModal = useCallback(() => setIsModalOpen(true), [])

  const addLine = useCallback(() => {
    setStockInForm(current => ({ ...current, lines: [...current.lines, emptyStockLine()] }))
  }, [setStockInForm])

  const removeLastLine = useCallback(() => {
    setStockInForm(current => current.lines.length > 1 ? { ...current, lines: current.lines.slice(0, -1) } : current)
  }, [setStockInForm])

  const handleSave = event => {
    const didSave = saveStockIn(event)
    if (!didSave) return
    closeModal()
    showToast('Stock in saved successfully')
  }

  useEffect(() => {
    const handler = event => {
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        openModal()
        return
      }

      if (event.key === '/' && !isTyping && !isModalOpen) {
        event.preventDefault()
        searchRef.current?.focus()
        return
      }

      if (!isModalOpen) return

      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        const form = document.querySelector('[data-stock-in-form="true"]')
        form?.requestSubmit()
      }

      if (event.altKey && event.key.toLowerCase() === 'a' && !isTyping) {
        event.preventDefault()
        addLine()
      }

      if (event.altKey && event.key.toLowerCase() === 'r' && !isTyping) {
        event.preventDefault()
        removeLastLine()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [addLine, isModalOpen, openModal, removeLastLine])

  return (
    <>
      <Page>
        <PageHeader
          title="Stock In"
          description={`${recentStockIns.length} recent receipt${recentStockIns.length !== 1 ? 's' : ''}`}
          actions={
            <>
              <Input ref={searchRef} className="w-56" placeholder="Search receipts..." value={search} onChange={event => setSearch(event.target.value)} aria-label="Search stock receipts" />
              <PrimaryBtn type="button" onClick={openModal}>New stock entry</PrimaryBtn>
            </>
          }
        />

        <div className="mb-4 flex items-center gap-5 border-b border-[#E2E2DC] pb-4 text-[11px] text-[#888780]">
          <ShortcutHint keys={['/']} label="search" />
          <ShortcutHint keys={['Ctrl', 'N']} label="new receipt" />
          <ShortcutHint keys={['Ctrl', 'Enter']} label="save" />
          <ShortcutHint keys={['Alt', 'A']} label="add line" />
          <ShortcutHint keys={['Alt', 'R']} label="remove line" />
          <ShortcutHint keys={['Esc']} label="close modal" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SubtleCard className="rounded-2xl px-5 py-5">
            <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Suppliers Ready</p>
            <p className="mt-2 text-[26px] font-medium text-[#1a1a1a]">{activeSuppliers.length}</p>
            <p className="mt-2 text-sm text-[#888780]">Active suppliers available for receipts.</p>
          </SubtleCard>
          <SubtleCard className="rounded-2xl px-5 py-5">
            <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Items Ready</p>
            <p className="mt-2 text-[26px] font-medium text-[#1a1a1a]">{activeItems.length}</p>
            <p className="mt-2 text-sm text-[#888780]">Searchable item selection inside the form.</p>
          </SubtleCard>
          <SubtleCard className="rounded-2xl px-5 py-5">
            <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Entry Style</p>
            <p className="mt-2 text-[26px] font-medium text-[#1a1a1a]">Per kg</p>
            <p className="mt-2 text-sm text-[#888780]">Rates are entered per kg, quantity stays in grams.</p>
          </SubtleCard>
          <SubtleCard className="rounded-2xl px-5 py-5">
            <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Quick Hint</p>
            <p className="mt-2 text-[18px] font-medium text-[#1a1a1a]">Yellow means current</p>
            <p className="mt-2 text-sm text-[#888780]">Auto-fed current rates stay yellow until changed.</p>
          </SubtleCard>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {recentStockIns.map(entry => {
            const supplier = data.suppliers.find(item => item.id === entry.supplierId)
            const linePreview = entry.lines
              .slice(0, 2)
              .map(line => data.items.find(item => item.id === line.itemId)?.name || 'Unknown item')
              .join(', ')

            return (
              <Card key={entry.id} interactive className="p-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-medium text-[#1a1a1a]">{supplier?.name || 'Unknown supplier'}</p>
                    <p className="mt-1 text-[12px] text-[#888780]">{formatDisplayDate(entry.date)}</p>
                  </div>
                  <Badge green>{entry.lines.length} lines</Badge>
                </div>

                <SubtleCard className="mb-4">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Amount</p>
                  <p className="text-[18px] font-medium text-[#1a1a1a]">{formatCurrency(entry.totalAmount, currency)}</p>
                  <p className="mt-1 text-[11px] text-[#888780]">Purchase value of this receipt</p>
                </SubtleCard>

                <SubtleCard>
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Items</p>
                  <p className="text-[13px] text-[#5F5E5A]">{linePreview || 'No items found'}{entry.lines.length > 2 ? ` +${entry.lines.length - 2} more` : ''}</p>
                </SubtleCard>
              </Card>
            )
          })}
          {!recentStockIns.length && <div className="col-span-full"><DashedCard>No stock receipts match your search.</DashedCard></div>}
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={closeModal} title="New stock entry" panelClassName="max-w-6xl">
        <form className="flex flex-col gap-5" data-stock-in-form="true" onSubmit={handleSave}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Supplier">
              <Select value={stockInForm.supplierId} onChange={event => setStockInForm(current => ({ ...current, supplierId: event.target.value, error: '' }))} aria-label="Select supplier">
                <option value="">Select supplier…</option>
                {activeSuppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Date">
              <Input type="date" max={todayString()} value={stockInForm.date} onChange={event => setStockInForm(current => ({ ...current, date: event.target.value, error: '' }))} />
            </FormField>
          </div>

          <div className="rounded-2xl border border-[#E2E2DC] bg-[#FAFAF8] p-3">
            <SurfaceTable headers={['Item', 'Qty (g)', 'Purchase /kg', 'Wholesale /kg', 'Retail /kg']} columns="2fr 1fr 1fr 1fr 1fr" className="flex flex-col gap-2">
              <div className="max-h-[340px] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
                <div className="flex flex-col gap-2">
                  {stockInForm.lines.map((line, index) => (
                    <div key={line.id} className="grid gap-2 rounded-xl border border-[#E2E2DC] bg-white p-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
                      <div className="md:hidden"><span className="text-[11px] font-medium uppercase tracking-wider text-[#888780]">Line {index + 1}</span></div>
                      <Select value={line.itemId} onChange={event => updateStockLine(line.id, 'itemId', event.target.value)} aria-label={`Select item for line ${index + 1}`}>
                        <option value="">Select item…</option>
                        {activeItems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </Select>
                      <Input type="number" min="0" step="0.01" value={line.quantityG} onChange={event => updateStockLine(line.id, 'quantityG', event.target.value)} placeholder="0" />
                      <Input className={line.autoPurchasePrice ? 'border-amber-300 bg-amber-50 text-amber-900' : ''} type="number" min="0" step="0.01" value={line.purchasePrice} onChange={event => updateStockLine(line.id, 'purchasePrice', event.target.value)} placeholder="0" />
                      <Input className={line.autoWholesalePrice ? 'border-amber-300 bg-amber-50 text-amber-900' : ''} type="number" min="0" step="0.01" value={line.wholesalePrice} onChange={event => updateStockLine(line.id, 'wholesalePrice', event.target.value)} placeholder="0" />
                      <Input className={line.autoRetailPrice ? 'border-amber-300 bg-amber-50 text-amber-900' : ''} type="number" min="0" step="0.01" value={line.retailPrice} onChange={event => updateStockLine(line.id, 'retailPrice', event.target.value)} placeholder="0" />
                    </div>
                  ))}
                </div>
              </div>
            </SurfaceTable>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <GhostBtn type="button" onClick={addLine}>+ Add line</GhostBtn>
              {stockInForm.lines.length > 1 ? <GhostBtn type="button" onClick={removeLastLine}>Remove last</GhostBtn> : null}
            </div>
            {hasAutoRates ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                Yellow rate fields are current rates and not edited yet.
              </div>
            ) : null}
          </div>

          {stockInForm.error ? <FormError>{stockInForm.error}</FormError> : null}

          <ModalActions>
            <GhostBtn type="button" onClick={closeModal}>Cancel</GhostBtn>
            <PrimaryBtn type="submit">Save stock in</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </>
  )
}
