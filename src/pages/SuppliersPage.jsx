import { useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptySupplierForm, formatCurrency } from '../lib/business-os.js'
import {
  Badge,
  EmptyState,
  FormField,
  GhostBtn,
  Input,
  Modal,
  ModalActions,
  MetricCard,
  MetricGrid,
  Page,
  PageHeader,
  PrimaryBtn,
  SectionCard,
  Toast,
} from '../components/ui.jsx'

export default function SuppliersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)
  const {
    currency,
    filteredSuppliers,
    saveSupplier,
    setData,
    setSupplierForm,
    setSupplierQuery,
    supplierBalanceFor,
    supplierForm,
    supplierQuery,
  } = useBusinessOS()

  const openCreateModal = () => {
    setSupplierForm(emptySupplierForm())
    setIsModalOpen(true)
  }

  const openEditModal = supplier => {
    setSupplierForm({ ...supplier, openingBalance: String(supplier.openingBalance ?? 0) })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setSupplierForm(emptySupplierForm())
    setIsModalOpen(false)
  }

  const handleSave = event => {
    const didSave = saveSupplier(event)
    if (!didSave) return
    setIsModalOpen(false)
    setToastMessage('Supplier saved successfully')
    setTimeout(() => setToastMessage(null), 2000)
  }

  return (
    <>
      <Page>
        <PageHeader title="Suppliers" description="Manage suppliers without crowding the page." actions={<PrimaryBtn type="button" onClick={openCreateModal}>Add supplier</PrimaryBtn>} />
        <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <SectionCard eyebrow="Suppliers" title="Manage suppliers without crowding the page." className="self-start">
            <MetricGrid>
              <MetricCard label="Total suppliers" value={filteredSuppliers.length} hint="Filtered result set" />
              <MetricCard label="Quick action" value="Create or edit in modal" hint="Page clean rehti hai aur record list par focus rehta hai." className="[&>p:nth-child(2)]:text-lg [&>p:nth-child(2)]:tracking-normal" />
            </MetricGrid>
          </SectionCard>

          <SectionCard
            eyebrow="Records"
            title={`${filteredSuppliers.length} suppliers`}
            actions={<Input className="w-full sm:w-56" placeholder="Search suppliers..." value={supplierQuery} onChange={event => setSupplierQuery(event.target.value)} />}
          >

            <div className="flex max-h-[580px] flex-col gap-3 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
              {filteredSuppliers.map(supplier => (
                <div key={supplier.id} className="rounded-2xl border border-[#E2E2DC] bg-white/80 p-5 transition hover:border-[#B4B2A9]">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold text-[#1a1a1a]">{supplier.name}</p>
                      <Badge green={supplier.isActive}>{supplier.isActive ? 'Active' : 'Inactive'}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-[#5F5E5A]">{supplier.phone}</p>
                    <p className="mt-1 text-sm text-[#888780]">{supplier.address || 'No address added yet.'}</p>
                  </div>

                  <div className="flex min-w-[210px] flex-col items-start gap-3 lg:items-end">
                    <div className="rounded-xl border border-[#E2E2DC] bg-[#F7F7F5] px-4 py-3 text-left lg:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#888780]">Balance</p>
                      <p className="mt-1 text-lg font-semibold text-[#1a1a1a]">{formatCurrency(supplierBalanceFor(supplier.id), currency)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <GhostBtn onClick={() => openEditModal(supplier)}>Edit</GhostBtn>
                      <GhostBtn onClick={() => setData(current => ({ ...current, suppliers: current.suppliers.map(entry => entry.id === supplier.id ? { ...entry, isActive: !entry.isActive } : entry) }))}>
                        {supplier.isActive ? 'Disable' : 'Enable'}
                      </GhostBtn>
                    </div>
                  </div>
                </div>
                </div>
              ))}
              {!filteredSuppliers.length && <EmptyState>No suppliers match your search.</EmptyState>}
            </div>
          </SectionCard>
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={closeModal} title={supplierForm.id ? 'Edit supplier' : 'Add supplier'}>
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Name *"><Input value={supplierForm.name} onChange={event => setSupplierForm(current => ({ ...current, name: event.target.value }))} autoFocus /></FormField>
            <FormField label="Phone *"><Input value={supplierForm.phone} onChange={event => setSupplierForm(current => ({ ...current, phone: event.target.value }))} /></FormField>
          </div>
          <FormField label="Address"><Input value={supplierForm.address} onChange={event => setSupplierForm(current => ({ ...current, address: event.target.value }))} /></FormField>
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <FormField label="Opening Balance"><Input type="number" min="0" step="0.01" value={supplierForm.openingBalance} onChange={event => setSupplierForm(current => ({ ...current, openingBalance: event.target.value }))} /></FormField>
            <label className="flex cursor-pointer items-center gap-2 pb-3"><input type="checkbox" checked={supplierForm.isActive} onChange={event => setSupplierForm(current => ({ ...current, isActive: event.target.checked }))} className="h-4 w-4 accent-[var(--accent)]" /><span className="text-sm text-[var(--text-muted)]">Active supplier</span></label>
          </div>
          <ModalActions>
            <GhostBtn type="button" onClick={closeModal}>Cancel</GhostBtn>
            <PrimaryBtn type="submit">{supplierForm.id ? 'Update supplier' : 'Save supplier'}</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <Toast message={toastMessage} type="success" onClose={() => setToastMessage(null)} />
    </>
  )
}
