import { useCallback, useEffect, useRef, useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { emptyItemForm, formatAmount, formatRatePerKg } from '../lib/business-os.js'
import { Badge, Card, ConfirmDialog, DashedCard, FormError, FormField, FormNote, GhostBtn, Input, Kbd, Modal, ModalActions, Page, PageHeader, PrimaryBtn, SubtleCard, Toast } from '../components/ui.jsx'

export default function ItemsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ open: false, item: null })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [focusedIdx, setFocusedIdx] = useState(-1)
  const searchRef = useRef(null)
  const cardRefs = useRef([])
  const {
    currency,
    data,
    filteredItems,
    itemForm,
    itemQuery,
    saveItem,
    setItemForm,
    setItemQuery,
    toggleItemActiveState,
  } = useBusinessOS()

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2200)
  }, [])

  const openCreateModal = useCallback(() => {
    setFormError('')
    setItemForm(emptyItemForm())
    setIsModalOpen(true)
  }, [setItemForm])

  const openEditModal = useCallback(item => {
    setFormError('')
    setItemForm({
      id: item.id,
      name: item.name,
      currentStockG: String(item.currentStockG ?? 0),
      currentPrice: String(item.currentPrice ?? 0),
      currentWholesalePrice: String(item.currentWholesalePrice ?? item.currentPrice ?? 0),
      currentRetailPrice: String(item.currentRetailPrice ?? item.currentPrice ?? 0),
    })
    setIsModalOpen(true)
  }, [setItemForm])

  const closeModal = useCallback(() => {
    setFormError('')
    setItemForm(emptyItemForm())
    setIsModalOpen(false)
  }, [setItemForm])

  const handleSaveItem = async event => {
    setSaving(true)
    setFormError('')
    const result = await saveItem(event)
    setSaving(false)

    if (!result.ok) {
      setFormError(result.error)
      return
    }

    closeModal()
    showToast('Item saved successfully')
  }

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
      if (!filteredItems.length) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setFocusedIdx(index => {
          const next = Math.min(index + 1, filteredItems.length - 1)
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
        openEditModal(filteredItems[focusedIdx])
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [filteredItems, focusedIdx, isModalOpen, openCreateModal, openEditModal])

  const confirmToggle = async () => {
    const item = confirmDialog.item
    if (!item) return

    setUpdatingStatus(true)
    const result = await toggleItemActiveState(item)
    setUpdatingStatus(false)

    if (!result.ok) {
      showToast(result.error, 'error')
      return
    }

    setConfirmDialog({ open: false, item: null })
    showToast(`Item ${item.isActive ? 'disabled' : 'enabled'} successfully`)
  }

  return (
    <>
      <Page>
        <PageHeader
          title="Items"
          description={`${filteredItems.length} record${filteredItems.length !== 1 ? 's' : ''}`}
          actions={
            <>
              <Input ref={searchRef} className="w-48" placeholder="Search items..." value={itemQuery} onChange={event => setItemQuery(event.target.value)} aria-label="Search items" />
              <PrimaryBtn type="button" onClick={openCreateModal} title="Ctrl+N to create">
                Add item
              </PrimaryBtn>
            </>
          }
        />

        <div className="mb-4 flex items-center gap-5 border-b border-[#E2E2DC] pb-4 text-[11px] text-[#888780]">
          <span><Kbd>/</Kbd> search</span>
          <span><Kbd>Ctrl</Kbd> + <Kbd>N</Kbd> new</span>
          <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> focus</span>
          <span><Kbd>E</Kbd> edit focused</span>
          <span><Kbd>Esc</Kbd> close modal</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item, index) => (
            <Card
              key={item.id}
              ref={element => { cardRefs.current[index] = element }}
              interactive
              tabIndex={0}
              onClick={() => setFocusedIdx(index)}
              onFocus={() => setFocusedIdx(index)}
              onKeyDown={event => {
                if (event.key === 'e' || event.key === 'E') {
                  event.preventDefault()
                  openEditModal(item)
                }
              }}
              className={`p-5 outline-none ${focusedIdx === index ? 'border-[#1a1a1a] ring-2 ring-black/5' : ''}`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium text-[#1a1a1a]">{item.name}</p>
                  <p className="mt-1 text-[12px] text-[#888780]">Catalog item</p>
                </div>
                <Badge green={item.isActive}>{item.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>

              <SubtleCard className="mb-5">
                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Current Stock</p>
                <p className={`text-[18px] font-medium ${item.currentStockG <= data.settings.lowStockThreshold ? 'text-[#BA7517]' : 'text-[#0F6E56]'}`}>{formatAmount(item.currentStockG)}g</p>
                <p className={`mt-1 text-[11px] ${item.currentStockG <= data.settings.lowStockThreshold ? 'text-[#BA7517]' : 'text-[#3B6D11]'}`}>{item.currentStockG <= data.settings.lowStockThreshold ? 'Below threshold' : 'Healthy stock'}</p>
              </SubtleCard>

              <SubtleCard className="mb-5">
                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Purchase Rate</p>
                <p className="text-[18px] font-medium text-[#1a1a1a]">{formatRatePerKg(item.currentPrice, currency)}</p>
                <p className="mt-1 text-[11px] text-[#888780]">Current cost per kg</p>
              </SubtleCard>

              <SubtleCard className="mb-5">
                <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#888780]">Sell Prices</p>
                <div className="space-y-1.5 text-[12px] text-[#5F5E5A]">
                  <div className="flex items-center justify-between gap-3">
                    <span>Wholesale</span>
                    <span className="font-medium text-[#1a1a1a]">{formatRatePerKg(item.currentWholesalePrice ?? 0, currency)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Retail</span>
                    <span className="font-medium text-[#1a1a1a]">{formatRatePerKg(item.currentRetailPrice ?? 0, currency)}</span>
                  </div>
                </div>
              </SubtleCard>

              <SubtleCard className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-widest text-[#888780]">Status</p>
                  <p className="mt-1 text-[12px] text-[#5F5E5A]">{item.currentStockG <= data.settings.lowStockThreshold ? 'Needs attention soon' : 'Ready for stock in and sales'}</p>
                </div>
                <Badge green={item.currentStockG > data.settings.lowStockThreshold}>{item.currentStockG <= data.settings.lowStockThreshold ? 'Low' : 'OK'}</Badge>
              </SubtleCard>

              <div className="mt-4 flex gap-2">
                <GhostBtn onClick={() => openEditModal(item)}>Edit</GhostBtn>
                <GhostBtn onClick={() => setConfirmDialog({ open: true, item })}>{item.isActive ? 'Disable' : 'Enable'}</GhostBtn>
              </div>
            </Card>
          ))}
          {!filteredItems.length && <div className="col-span-full"><DashedCard>No items match your search.</DashedCard></div>}
        </div>
      </Page>

      <Modal open={isModalOpen} title={itemForm.id ? 'Edit item' : 'Add item'} onClose={closeModal}>
        <form className="flex flex-col gap-4" onSubmit={handleSaveItem}>
          <FormField label="Name *">
            <Input value={itemForm.name} onChange={event => setItemForm(current => ({ ...current, name: event.target.value }))} placeholder="Item name" autoFocus required aria-label="Item name" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Current Stock (g)">
              <Input type="number" min="0" step="0.01" value={itemForm.currentStockG} onChange={event => setItemForm(current => ({ ...current, currentStockG: event.target.value }))} aria-label="Current stock in grams" />
            </FormField>
            <FormField label="Purchase Rate (/kg)">
              <Input type="number" min="0" step="0.01" value={itemForm.currentPrice} onChange={event => setItemForm(current => ({ ...current, currentPrice: event.target.value }))} aria-label="Purchase rate per kg" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Wholesale Rate (/kg)">
              <Input type="number" min="0" step="0.01" value={itemForm.currentWholesalePrice} onChange={event => setItemForm(current => ({ ...current, currentWholesalePrice: event.target.value }))} aria-label="Wholesale rate per kg" />
            </FormField>
            <FormField label="Retail Rate (/kg)">
              <Input type="number" min="0" step="0.01" value={itemForm.currentRetailPrice} onChange={event => setItemForm(current => ({ ...current, currentRetailPrice: event.target.value }))} aria-label="Retail rate per kg" />
            </FormField>
          </div>
          {formError ? <FormError>{formError}</FormError> : null}
          <FormNote>Stock and prices can still be auto-updated later through <span className="font-bold text-gray-700">Stock In</span> and <span className="font-bold text-gray-700">Rates</span>.</FormNote>
          <ModalActions>
            <GhostBtn type="button" onClick={closeModal}>Cancel</GhostBtn>
            <PrimaryBtn type="submit" isLoading={saving}>{itemForm.id ? 'Update item' : 'Save item'}</PrimaryBtn>
          </ModalActions>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.item?.isActive ? 'Disable item?' : 'Enable item?'}
        message={`Are you sure you want to ${confirmDialog.item?.isActive ? 'disable' : 'enable'} "${confirmDialog.item?.name}"?`}
        confirmLabel={confirmDialog.item?.isActive ? 'Disable' : 'Enable'}
        cancelLabel="Cancel"
        onConfirm={confirmToggle}
        onCancel={() => setConfirmDialog({ open: false, item: null })}
        isDangerous={confirmDialog.item?.isActive}
        isLoading={updatingStatus}
      />

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </>
  )
}
