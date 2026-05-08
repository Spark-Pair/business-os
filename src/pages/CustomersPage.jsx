import { useCallback, useEffect, useRef, useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptyCustomerForm, formatCurrency } from '../lib/business-os.js'
import { Badge, Card, ConfirmDialog, DashedCard, FormError, FormField, FormNote, GhostBtn, Input, Modal, ModalActions, Page, PageHeader, PrimaryBtn, ShortcutHint, SubtleCard, Toast } from '../components/ui.jsx'

export default function CustomersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ open: false, customer: null })
  const [focusedIdx, setFocusedIdx] = useState(-1)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const searchRef = useRef(null)
  const cardRefs = useRef([])

  const {
    customerBalanceFor,
    currency,
    customerForm,
    filteredCustomers,
    customerQuery,
    saveCustomer,
    setCustomerForm,
    setCustomerQuery,
    toggleCustomerActiveState,
  } = useBusinessOS()

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2200)
  }, [])

  const openCreateModal = useCallback(() => {
    setFormError('')
    setCustomerForm(emptyCustomerForm())
    setIsModalOpen(true)
  }, [setCustomerForm])

  const openEditModal = useCallback(customer => {
    setFormError('')
    setCustomerForm({
      ...customer,
      openingBalance: String(customer.openingBalance ?? 0),
      isActive: customer.isActive ?? true,
    })
    setIsModalOpen(true)
  }, [setCustomerForm])

  const closeModal = useCallback(() => {
    setFormError('')
    setCustomerForm(emptyCustomerForm())
    setIsModalOpen(false)
  }, [setCustomerForm])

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
      if (!filteredCustomers.length) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setFocusedIdx(index => {
          const next = Math.min(index + 1, filteredCustomers.length - 1)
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
        openEditModal(filteredCustomers[focusedIdx])
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [filteredCustomers, focusedIdx, isModalOpen, openCreateModal, openEditModal])

  const handleSaveCustomer = async event => {
    setSaving(true)
    setFormError('')
    const result = await saveCustomer(event)
    setSaving(false)

    if (!result.ok) {
      setFormError(result.error)
      return
    }

    closeModal()
    showToast('Customer saved successfully')
  }

  const confirmToggle = async () => {
    const customer = confirmDialog.customer
    if (!customer) return

    setUpdatingStatus(true)
    const result = await toggleCustomerActiveState(customer)
    setUpdatingStatus(false)

    if (!result.ok) {
      showToast(result.error, 'error')
      return
    }

    setConfirmDialog({ open: false, customer: null })
    showToast(`Customer ${customer.isActive ? 'disabled' : 'enabled'} successfully`)
  }

  return (
    <>
      <Page>
        <PageHeader
          title="Customers"
          description={`${filteredCustomers.length} record${filteredCustomers.length !== 1 ? 's' : ''}`}
          actions={
            <>
              <Input ref={searchRef} className="w-48" placeholder="Search customers..." value={customerQuery} onChange={event => setCustomerQuery(event.target.value)} aria-label="Search customers" />
              <PrimaryBtn type="button" onClick={openCreateModal} title="Ctrl+N to create">
                Add customer
              </PrimaryBtn>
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
          {filteredCustomers.map((customer, index) => {
            const balance = customerBalanceFor(customer.id)

            return (
              <Card
                key={customer.id}
                ref={element => { cardRefs.current[index] = element }}
                interactive
                tabIndex={0}
                onClick={() => setFocusedIdx(index)}
                onFocus={() => setFocusedIdx(index)}
                onKeyDown={event => {
                  if (event.key === 'e' || event.key === 'E') {
                    event.preventDefault()
                    openEditModal(customer)
                  }
                }}
                className={`p-5 outline-none ${focusedIdx === index ? 'border-[#1a1a1a] ring-2 ring-black/5' : ''}`}
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-medium text-[#1a1a1a]">{customer.name}</p>
                    <p className="mt-1 text-[12px] text-[#888780]">{customer.phone}</p>
                  </div>
                  <Badge green={customer.isActive}>{customer.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>

                <SubtleCard className="mb-5">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Address</p>
                  <p className="min-h-[20px] text-[13px] text-[#5F5E5A]">{customer.address || 'No address added'}</p>
                </SubtleCard>

                <SubtleCard className="mb-5">
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Opening Balance</p>
                  <p className="text-[18px] font-medium text-[#1a1a1a]">{formatCurrency(customer.openingBalance ?? 0, currency)}</p>
                  <p className="mt-1 text-[11px] text-[#888780]">Recorded at registration</p>
                </SubtleCard>

                <SubtleCard className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Balance Due</p>
                    <p className={`mt-1 text-[18px] font-medium ${balance > 0 ? 'text-[#BA7517]' : 'text-[#0F6E56]'}`}>{formatCurrency(balance, currency)}</p>
                  </div>
                  <Badge green={balance <= 0}>{balance > 0 ? 'Receivable' : 'Clear'}</Badge>
                </SubtleCard>

                <div className="mt-4 flex gap-2">
                  <GhostBtn onClick={() => openEditModal(customer)}>Edit</GhostBtn>
                  <GhostBtn onClick={() => setConfirmDialog({ open: true, customer })}>{customer.isActive ? 'Disable' : 'Enable'}</GhostBtn>
                </div>
              </Card>
            )
          })}
          {!filteredCustomers.length && <div className="col-span-full"><DashedCard>No customers match your search.</DashedCard></div>}
        </div>
      </Page>

      <Modal open={isModalOpen} onClose={closeModal} title={customerForm.id ? 'Edit customer' : 'Add customer'}>
        <form className="flex flex-col gap-4" onSubmit={handleSaveCustomer}>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Name *">
              <Input value={customerForm.name} onChange={event => setCustomerForm(current => ({ ...current, name: event.target.value }))} placeholder="Full name" autoFocus required aria-label="Customer name" />
            </FormField>
            <FormField label="Phone *">
              <Input value={customerForm.phone} onChange={event => setCustomerForm(current => ({ ...current, phone: event.target.value }))} placeholder="0300 0000000" required aria-label="Customer phone" />
            </FormField>
          </div>
          <FormField label="Address">
            <Input value={customerForm.address} onChange={event => setCustomerForm(current => ({ ...current, address: event.target.value }))} placeholder="Optional" aria-label="Customer address" />
          </FormField>
          <FormField label="Opening Balance">
            <Input type="number" min="0" step="0.01" value={customerForm.openingBalance} onChange={event => setCustomerForm(current => ({ ...current, openingBalance: event.target.value }))} aria-label="Customer opening balance" />
          </FormField>
          {formError ? <FormError>{formError}</FormError> : null}
          <FormNote>New customers are active by default. Opening balance is used for historical receivable tracking.</FormNote>
          <ModalActions>
            <GhostBtn type="button" onClick={closeModal}>Cancel</GhostBtn>
            <PrimaryBtn type="submit" isLoading={saving}>{customerForm.id ? 'Update customer' : 'Save customer'}</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.customer?.isActive ? 'Disable customer?' : 'Enable customer?'}
        message={`Are you sure you want to ${confirmDialog.customer?.isActive ? 'disable' : 'enable'} "${confirmDialog.customer?.name}"?`}
        confirmLabel={confirmDialog.customer?.isActive ? 'Disable' : 'Enable'}
        cancelLabel="Cancel"
        onConfirm={confirmToggle}
        onCancel={() => setConfirmDialog({ open: false, customer: null })}
        isDangerous={confirmDialog.customer?.isActive}
        isLoading={updatingStatus}
      />

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </>
  )
}
