import { useCallback, useEffect, useRef, useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptySupplierForm, formatCurrency } from '../lib/business-os.js'
import { Badge, Card, ConfirmDialog, DashedCard, FormError, FormField, FormNote, GhostBtn, Input, Modal, ModalActions, Page, PageHeader, PrimaryBtn, ShortcutHint, SubtleCard, Toast } from '../components/ui.jsx'

export default function SuppliersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ open: false, supplier: null })
  const [focusedIdx, setFocusedIdx] = useState(-1)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const searchRef = useRef(null)
  const cardRefs = useRef([])

  const {
    currency,
    filteredSuppliers,
    saveSupplier,
    setSupplierForm,
    setSupplierQuery,
    supplierBalanceFor,
    supplierForm,
    supplierQuery,
    toggleSupplierActiveState,
  } = useBusinessOS()

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2200)
  }, [])

  const openCreateModal = useCallback(() => {
    setFormError('')
    setSupplierForm(emptySupplierForm())
    setIsModalOpen(true)
  }, [setSupplierForm])

  const openEditModal = useCallback(supplier => {
    setFormError('')
    setSupplierForm({
      ...supplier,
      openingBalance: String(supplier.openingBalance ?? 0),
      isActive: supplier.isActive ?? true,
    })
    setIsModalOpen(true)
  }, [setSupplierForm])

  const closeModal = useCallback(() => {
    setFormError('')
    setSupplierForm(emptySupplierForm())
    setIsModalOpen(false)
  }, [setSupplierForm])

  useEffect(() => {
    const handler = event => {
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        openCreateModal()
        return
      }

      if (event.key === '/' && !isTyping && !isModalOpen) {
        event.preventDefault()
        searchRef.current?.focus()
        return
      }

      if (isModalOpen || isTyping) return
      if (!filteredSuppliers.length) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setFocusedIdx(index => {
          const next = Math.min(index + 1, filteredSuppliers.length - 1)
          cardRefs.current[next]?.focus()
          return next
        })
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setFocusedIdx(index => {
          const next = Math.max(index - 1, 0)
          cardRefs.current[next]?.focus()
          return next
        })
      }

      if ((event.key === 'e' || event.key === 'E') && focusedIdx >= 0) {
        event.preventDefault()
        openEditModal(filteredSuppliers[focusedIdx])
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [filteredSuppliers, focusedIdx, isModalOpen, openCreateModal, openEditModal])

  const handleSave = async event => {
    setSaving(true)
    setFormError('')
    const result = await saveSupplier(event)
    setSaving(false)

    if (!result.ok) {
      setFormError(result.error)
      return
    }

    closeModal()
    showToast('Supplier saved successfully')
  }

  const confirmToggle = async () => {
    const supplier = confirmDialog.supplier
    if (!supplier) return

    setUpdatingStatus(true)
    const result = await toggleSupplierActiveState(supplier)
    setUpdatingStatus(false)

    if (!result.ok) {
      showToast(result.error, 'error')
      return
    }

    setConfirmDialog({ open: false, supplier: null })
    showToast(`Supplier ${supplier.isActive ? 'disabled' : 'enabled'} successfully`)
  }

  return (
    <>
      <Page>
        <PageHeader
          title="Suppliers"
          description={`${filteredSuppliers.length} record${filteredSuppliers.length !== 1 ? 's' : ''}`}
          actions={
            <>
              <Input ref={searchRef} className="w-48" placeholder="Search suppliers..." value={supplierQuery} onChange={event => setSupplierQuery(event.target.value)} aria-label="Search suppliers" />
              <PrimaryBtn type="button" onClick={openCreateModal} title="Ctrl+N to create">Add supplier</PrimaryBtn>
            </>
          }
        />

        <div className="mb-4 flex items-center gap-5 border-b border-[#E2E2DC] pb-4 text-[11px] text-[#888780]">
          <ShortcutHint keys={['/']} label="search" />
          <ShortcutHint keys={['Ctrl', 'N']} label="new" />
          <ShortcutHint keys={['↑', '↓']} label="focus" />
          <ShortcutHint keys={['E']} label="edit focused" />
          <ShortcutHint keys={['Esc']} label="close modal" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSuppliers.map((supplier, index) => {
            const balance = supplierBalanceFor(supplier.id)

            return (
              <Card
                key={supplier.id}
                ref={element => { cardRefs.current[index] = element }}
                interactive
                tabIndex={0}
                onClick={() => setFocusedIdx(index)}
                onFocus={() => setFocusedIdx(index)}
                onKeyDown={event => {
                  if (event.key === 'e' || event.key === 'E') {
                    event.preventDefault()
                    openEditModal(supplier)
                  }
                }}
                className={`p-5 outline-none ${focusedIdx === index ? 'border-[#1a1a1a] ring-2 ring-black/5' : ''}`}
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-medium text-[#1a1a1a]">{supplier.name}</p>
                    <p className="mt-1 text-[12px] text-[#888780]">{supplier.phone}</p>
                  </div>
                  <Badge green={supplier.isActive}>{supplier.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>

                <SubtleCard className="mb-5">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Address</p>
                  <p className="min-h-[20px] text-[13px] text-[#5F5E5A]">{supplier.address || 'No address added'}</p>
                </SubtleCard>

                <SubtleCard className="mb-5">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Opening Balance</p>
                  <p className="text-[18px] font-medium text-[#1a1a1a]">{formatCurrency(supplier.openingBalance ?? 0, currency)}</p>
                  <p className="mt-1 text-[11px] text-[#888780]">Recorded at registration</p>
                </SubtleCard>

                <SubtleCard className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Balance Due</p>
                    <p className={`mt-1 text-[18px] font-medium ${balance > 0 ? 'text-[#BA7517]' : 'text-[#0F6E56]'}`}>{formatCurrency(balance, currency)}</p>
                  </div>
                  <Badge green={balance <= 0}>{balance > 0 ? 'Payable' : 'Clear'}</Badge>
                </SubtleCard>

                <div className="mt-4 flex gap-2">
                  <GhostBtn onClick={() => openEditModal(supplier)}>Edit</GhostBtn>
                  <GhostBtn onClick={() => setConfirmDialog({ open: true, supplier })}>{supplier.isActive ? 'Disable' : 'Enable'}</GhostBtn>
                </div>
              </Card>
            )
          })}
          {!filteredSuppliers.length && <div className="col-span-full"><DashedCard>No suppliers match your search.</DashedCard></div>}
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={closeModal} title={supplierForm.id ? 'Edit supplier' : 'Add supplier'}>
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Name *">
              <Input value={supplierForm.name} onChange={event => setSupplierForm(current => ({ ...current, name: event.target.value }))} placeholder="Supplier name" autoFocus required aria-label="Supplier name" />
            </FormField>
            <FormField label="Phone *">
              <Input value={supplierForm.phone} onChange={event => setSupplierForm(current => ({ ...current, phone: event.target.value }))} placeholder="0300 0000000" required aria-label="Supplier phone" />
            </FormField>
          </div>
          <FormField label="Address">
            <Input value={supplierForm.address} onChange={event => setSupplierForm(current => ({ ...current, address: event.target.value }))} placeholder="Optional" aria-label="Supplier address" />
          </FormField>
          <FormField label="Opening Balance">
            <Input type="number" min="0" step="0.01" value={supplierForm.openingBalance} onChange={event => setSupplierForm(current => ({ ...current, openingBalance: event.target.value }))} aria-label="Supplier opening balance" />
          </FormField>
          {formError ? <FormError>{formError}</FormError> : null}
          <FormNote>New suppliers are active by default. Opening balance is used for historical payable tracking.</FormNote>
          <ModalActions>
            <GhostBtn type="button" onClick={closeModal}>Cancel</GhostBtn>
            <PrimaryBtn type="submit" isLoading={saving}>{supplierForm.id ? 'Update supplier' : 'Save supplier'}</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.supplier?.isActive ? 'Disable supplier?' : 'Enable supplier?'}
        message={`Are you sure you want to ${confirmDialog.supplier?.isActive ? 'disable' : 'enable'} "${confirmDialog.supplier?.name}"?`}
        confirmLabel={confirmDialog.supplier?.isActive ? 'Disable' : 'Enable'}
        cancelLabel="Cancel"
        onConfirm={confirmToggle}
        onCancel={() => setConfirmDialog({ open: false, supplier: null })}
        isDangerous={confirmDialog.supplier?.isActive}
        isLoading={updatingStatus}
      />

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </>
  )
}
