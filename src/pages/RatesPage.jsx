import { useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptyRateLine, formatRatePerKg, todayString } from '../lib/business-os.js'
import { DashedCard, FormField, GhostBtn, Input, MetricCard, MetricGrid, Modal, ModalActions, Page, PageHeader, PrimaryBtn, SectionCard, Select, SurfaceTable, Toast } from '../components/ui.jsx'

export default function RatesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)
  const { currency, data, rateDraft, ratesDate, saveRates, setRateDraft, setRatesDate } = useBusinessOS()

  const editable = ratesDate === todayString()

  const handleSave = event => {
    saveRates(event)
    setIsModalOpen(false)
    setToastMessage('Rates saved successfully')
    setTimeout(() => setToastMessage(null), 2000)
  }

  return (
    <>
      <Page>
        <PageHeader title="Rates" description="Daily rates stay readable on the page, editable in modal." actions={editable ? <PrimaryBtn type="button" onClick={() => setIsModalOpen(true)}>Edit today&apos;s rates</PrimaryBtn> : null} />
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <SectionCard eyebrow="Rates" title="Daily rates stay readable on the page, editable in modal." className="self-start">
            <div className="space-y-4">
              <FormField label="Date">
              <Input type="date" max={todayString()} value={ratesDate} onChange={event => setRatesDate(event.target.value)} className="w-full sm:w-auto" />
              </FormField>

              <MetricGrid>
                <MetricCard label="Items covered" value={rateDraft.filter(entry => entry.itemId).length} />
                <MetricCard label="Mode" value={editable ? 'Editable today' : 'Past date preview only'} tone={editable ? 'success' : 'default'} className="[&>p:nth-child(2)]:text-lg [&>p:nth-child(2)]:tracking-normal" />
              </MetricGrid>
            </div>
          </SectionCard>

          <SectionCard eyebrow="Preview" title="Selected date rate lines">
            <div className="flex flex-col gap-3">
              {rateDraft.filter(entry => entry.itemId).map(entry => {
                const item = data.items.find(current => current.id === entry.itemId)
                return (
                  <div key={entry.id} className="rounded-2xl border border-[#E2E2DC] bg-white/80 p-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#1a1a1a]">{item?.name || 'Unknown item'}</p>
                      <p className="mt-1 text-xs text-[#888780]">Purchase {formatRatePerKg(Number(entry.purchaseRate || 0), currency)} · Wholesale {formatRatePerKg(Number(entry.wholesaleRate || 0), currency)} · Retail {formatRatePerKg(Number(entry.retailRate || 0), currency)}</p>
                    </div>
                    <p className={`text-xs font-semibold uppercase tracking-[0.24em] ${editable ? 'text-emerald-600' : 'text-[var(--text-dim)]'}`}>{editable ? 'Editable' : 'Read only'}</p>
                  </div>
                  </div>
                )
              })}
              {!rateDraft.some(entry => entry.itemId) && <DashedCard>No saved rate lines for this date.</DashedCard>}
            </div>
          </SectionCard>
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Edit today's rates">
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <SurfaceTable headers={['Item', 'Purchase /kg', 'Wholesale /kg', 'Retail /kg', 'Status']} columns="2fr 1fr 1fr 1fr 1fr" className="flex flex-col gap-2">
          {rateDraft.map(entry => (
            <div key={entry.id} className="grid gap-2 rounded-xl border border-[#E2E2DC] bg-white/80 p-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
              <Select disabled={!editable} value={entry.itemId} onChange={event => setRateDraft(current => current.map(row => row.id === entry.id ? { ...row, itemId: event.target.value } : row))}><option value="">Select item…</option>{data.items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</Select>
              {['purchaseRate', 'wholesaleRate', 'retailRate'].map(field => <Input key={field} disabled={!editable} type="number" min="0" step="0.01" value={entry[field]} placeholder="0" onChange={event => setRateDraft(current => current.map(row => row.id === entry.id ? { ...row, [field]: event.target.value } : row))} />)}
              <span className={`flex items-center text-[10px] font-semibold uppercase tracking-[0.24em] ${editable ? 'text-emerald-600' : 'text-[var(--text-dim)]'}`}>{editable ? 'Editable' : 'Read only'}</span>
            </div>
          ))}
          </SurfaceTable>
          <div className="flex flex-wrap gap-2">
            <GhostBtn type="button" onClick={() => setRateDraft(current => [...current, emptyRateLine()])}>+ Add rate line</GhostBtn>
          </div>
          <ModalActions>
            <GhostBtn type="button" onClick={() => setIsModalOpen(false)}>Cancel</GhostBtn>
            <PrimaryBtn type="submit">Save rates</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <Toast message={toastMessage} type="success" onClose={() => setToastMessage(null)} />
    </>
  )
}
