import { useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptyExpenseLine, formatCurrency, isFutureDate, todayString } from '../lib/business-os.js'
import { DashedCard, FormField, GhostBtn, Input, MetricCard, MetricGrid, Modal, ModalActions, Page, PageHeader, PrimaryBtn, SectionCard, Toast } from '../components/ui.jsx'

export default function ExpensesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)
  const { currency, expenseDraft, expensesDate, saveExpenses, setExpenseDraft, setExpensesDate } = useBusinessOS()

  const total = expenseDraft.reduce((sum, entry) => sum + Number(entry.amount || 0), 0)

  const handleSave = event => {
    saveExpenses(event)
    setIsModalOpen(false)
    setToastMessage('Expenses saved successfully')
    setTimeout(() => setToastMessage(null), 2000)
  }

  return (
    <>
      <Page>
        <PageHeader title="Expenses" description="Keep daily expenses visible, edit them in a modal." actions={<PrimaryBtn type="button" onClick={() => setIsModalOpen(true)}>Edit entries</PrimaryBtn>} />
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <SectionCard eyebrow="Expenses" title="Keep daily expenses visible, edit them in a modal." className="self-start">
            <div className="space-y-4">
              <FormField label="Date">
              <Input type="date" max={todayString()} value={expensesDate} onChange={event => setExpensesDate(event.target.value)} className="w-full sm:w-auto" />
              </FormField>

              <MetricGrid>
                <MetricCard label="Entries" value={expenseDraft.filter(entry => entry.description || entry.amount).length} />
                <MetricCard label="Total" value={formatCurrency(total, currency)} />
              </MetricGrid>
            </div>
          </SectionCard>

          <SectionCard eyebrow="Preview" title="Expense batch for selected date">
            <div className="flex flex-col gap-3">
              {expenseDraft.filter(entry => entry.description || entry.amount).map(entry => (
                <div key={entry.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E2DC] bg-white/80 px-4 py-4">
                <div>
                  <p className="text-sm font-semibold text-[#1a1a1a]">{entry.description || 'Untitled expense'}</p>
                  <p className="mt-1 text-xs text-[#888780]">Daily expense line</p>
                </div>
                <p className="text-sm font-semibold text-[#1a1a1a]">{formatCurrency(Number(entry.amount || 0), currency)}</p>
                </div>
              ))}
              {!expenseDraft.some(entry => entry.description || entry.amount) && <DashedCard>No expense rows for this date yet.</DashedCard>}
            </div>
          </SectionCard>
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Edit daily expenses">
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          {expenseDraft.map((entry, index) => (
            <div key={entry.id} className="grid gap-3 rounded-xl border border-[#E2E2DC] bg-white/80 p-4 sm:grid-cols-2">
              <FormField label={`Description ${index + 1}`}><Input value={entry.description} onChange={event => setExpenseDraft(current => current.map(row => row.id === entry.id ? { ...row, description: event.target.value } : row))} placeholder="e.g. Electricity bill" /></FormField>
              <FormField label="Amount"><Input type="number" min="0" step="0.01" value={entry.amount} onChange={event => setExpenseDraft(current => current.map(row => row.id === entry.id ? { ...row, amount: event.target.value } : row))} placeholder="0.00" /></FormField>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <GhostBtn type="button" onClick={() => setExpenseDraft(current => [...current, emptyExpenseLine()])}>+ Add expense</GhostBtn>
            {expenseDraft.length > 1 && <GhostBtn type="button" onClick={() => setExpenseDraft(current => current.slice(0, -1))}>Remove last</GhostBtn>}
          </div>
          <ModalActions>
            <GhostBtn type="button" onClick={() => setIsModalOpen(false)}>Cancel</GhostBtn>
            <PrimaryBtn type="submit" disabled={isFutureDate(expensesDate)}>Save expenses</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <Toast message={toastMessage} type="success" onClose={() => setToastMessage(null)} />
    </>
  )
}
