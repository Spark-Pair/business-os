import { useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptyStockLine, formatCurrency, formatDisplayDate, todayString } from '../lib/business-os.js'
import { DashedCard, FormError, FormField, GhostBtn, InfoCard, Input, MetricCard, MetricGrid, Modal, ModalActions, Page, PageHeader, PrimaryBtn, SectionCard, Select, SurfaceTable, Toast } from '../components/ui.jsx'

export default function StockInPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)
  const { activeItems, activeSuppliers, currency, data, saveStockIn, setStockInForm, stockInForm, updateStockLine } = useBusinessOS()

  const recentStockIns = [...data.stockIns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => {
    setStockInForm({ supplierId: '', date: todayString(), lines: [emptyStockLine()], error: '' })
    setIsModalOpen(false)
  }

  const handleSave = event => {
    const didSave = saveStockIn(event)
    if (!didSave) return
    setIsModalOpen(false)
    setToastMessage('Stock in saved successfully')
    setTimeout(() => setToastMessage(null), 2000)
  }

  return (
    <>
      <Page>
        <PageHeader title="Stock In" description="Receive inventory in a focused modal flow." actions={<PrimaryBtn type="button" onClick={openModal}>New stock entry</PrimaryBtn>} />
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <SectionCard eyebrow="Stock In" title="Receive inventory in a focused modal flow." className="self-start">
            <MetricGrid>
              <MetricCard label="Suppliers ready" value={activeSuppliers.length} />
              <MetricCard label="Items ready" value={activeItems.length} />
            </MetricGrid>

            <InfoCard
              className="mt-4"
              description="Entry form ko page ke andar permanently rakhne ke bajaye modal mein shift kiya gaya hai taake screen par sirf summary aur recent history nazar aaye."
            />
          </SectionCard>

          <SectionCard eyebrow="Recent receipts" title={`Last ${recentStockIns.length} stock in entries`}>
            <div className="flex flex-col gap-3">
              {recentStockIns.map(entry => {
                const supplier = data.suppliers.find(item => item.id === entry.supplierId)
                return (
                  <div key={entry.id} className="rounded-2xl border border-[#E2E2DC] bg-white/80 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-base font-semibold text-[#1a1a1a]">{supplier?.name || 'Unknown supplier'}</p>
                      <p className="mt-1 text-sm text-[#5F5E5A]">{formatDisplayDate(entry.date)}</p>
                      <p className="mt-1 text-sm text-[#888780]">{entry.lines.length} lines received</p>
                    </div>
                    <div className="rounded-xl border border-[#E2E2DC] bg-[#F7F7F5] px-4 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#888780]">Amount</p>
                      <p className="mt-1 text-lg font-semibold text-[#1a1a1a]">{formatCurrency(entry.totalAmount, currency)}</p>
                    </div>
                  </div>
                  </div>
                )
              })}
              {!recentStockIns.length && <DashedCard>No stock received yet.</DashedCard>}
            </div>
          </SectionCard>
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={closeModal} title="New stock entry">
        <form className="flex flex-col gap-5" onSubmit={handleSave}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Supplier"><Select value={stockInForm.supplierId} onChange={event => setStockInForm(current => ({ ...current, supplierId: event.target.value, error: '' }))}><option value="">Select supplier…</option>{activeSuppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</Select></FormField>
            <FormField label="Date"><Input type="date" max={todayString()} value={stockInForm.date} onChange={event => setStockInForm(current => ({ ...current, date: event.target.value, error: '' }))} /></FormField>
          </div>

          <SurfaceTable headers={['Item', 'Qty (g)', 'Purchase', 'Wholesale', 'Retail']} columns="2fr 1fr 1fr 1fr 1fr" className="flex flex-col gap-2">
            {stockInForm.lines.map((line, index) => (
              <div key={line.id} className="grid gap-2 rounded-xl border border-[#E2E2DC] bg-white/80 p-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
                <div className="md:hidden"><span className="text-[11px] font-medium uppercase tracking-wider text-[#888780]">Line {index + 1}</span></div>
                <Select value={line.itemId} onChange={event => updateStockLine(line.id, 'itemId', event.target.value)}><option value="">Select item…</option>{activeItems.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</Select>
                {['quantityG', 'purchasePrice', 'wholesalePrice', 'retailPrice'].map(field => <Input key={field} type="number" min="0" step="0.01" value={line[field]} onChange={event => updateStockLine(line.id, field, event.target.value)} placeholder="0" />)}
              </div>
            ))}
          </SurfaceTable>

          <div className="flex flex-wrap gap-2">
            <GhostBtn type="button" onClick={() => setStockInForm(current => ({ ...current, lines: [...current.lines, emptyStockLine()] }))}>+ Add line</GhostBtn>
            {stockInForm.lines.length > 1 && <GhostBtn type="button" onClick={() => setStockInForm(current => ({ ...current, lines: current.lines.slice(0, -1) }))}>Remove last</GhostBtn>}
          </div>

          {stockInForm.error && <FormError>{stockInForm.error}</FormError>}

          <ModalActions>
            <GhostBtn type="button" onClick={closeModal}>Cancel</GhostBtn>
            <PrimaryBtn type="submit">Save stock in</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <Toast message={toastMessage} type="success" onClose={() => setToastMessage(null)} />
    </>
  )
}
