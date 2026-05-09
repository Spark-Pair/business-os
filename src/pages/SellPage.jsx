import { useCallback, useEffect, useState } from 'react'
import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { formatAmount, formatCurrency, formatRatePerKg, getUnitPrice } from '../lib/business-os.js'
import { Card, Chip, EmptyState, FormError, FormField, GhostBtn, Input, Page, PageHeader, PrimaryBtn, SectionCard, Select, SurfaceTable, Toast } from '../components/ui.jsx'

export default function SellPage() {
  const {
    activeCustomers,
    addToCart,
    cart,
    cartSummary,
    currency,
    data,
    discount,
    paymentMode,
    priceMode,
    saveSale,
    sellError,
    sellItems,
    sellSearch,
    sellSearchRef,
    selectedCustomerId,
    setCart,
    setDiscount,
    setPaymentMode,
    setPriceMode,
    setSelectedCustomerId,
    setSellSearch,
  } = useBusinessOS()

  const [savedToast, setSavedToast] = useState(null)

  const handleSave = useCallback(async () => {
    const didSave = saveSale()
    if (!didSave) return
    setSavedToast('Sale saved successfully')
    setTimeout(() => setSavedToast(null), 2000)
  }, [saveSale])

  useEffect(() => {
    const handler = event => {
      if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault()
        sellSearchRef.current?.focus()
      }
      if (event.key === 'Escape' && document.activeElement === sellSearchRef.current) {
        setSellSearch('')
        sellSearchRef.current?.blur()
      }
      // Ctrl+Enter or Cmd+Enter to submit (keyboard-first UX)
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        if (cartSummary.lines.length > 0) {
          event.preventDefault()
          handleSave()
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [cartSummary.lines.length, handleSave, sellSearchRef, setSellSearch])

  return (
    <>
      <Page>
        <PageHeader
          title="Sell Menu"
          description="Simple checkout workflow"
          actions={
            <>
              <span className="text-[11px] text-[#888780]"><kbd className="rounded border border-[#D8D8D2] bg-[#EFEFEC] px-1.5 py-0.5 text-[10px]">/</kbd> search</span>
              <Input ref={sellSearchRef} className="w-44" placeholder="Search items..." value={sellSearch} onChange={event => setSellSearch(event.target.value)} aria-label="Search items" />
            </>
          }
        />

        <div className="flex-1 grid gap-4 xl:grid-cols-[1fr_380px]">
          <SectionCard eyebrow="Items" title="Click to add to cart">
            <div className="grid max-h-[77vh] gap-3 overflow-y-auto pr-1" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', scrollbarWidth: 'thin' }}>
              {sellItems.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addToCart(item.id)}
                  aria-label={`Add ${item.name} to cart`}
                  className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl border border-[#E2E2DC] bg-white p-5 text-left transition-all duration-200 hover:border-[#B4B2A9] hover:shadow-md active:scale-[0.97]"
                >
                  {/* Price Badge - Made more prominent */}
                  <div className="absolute top-4 right-4 rounded-lg bg-[#F7F7F5] px-2.5 py-1.5 text-xs font-bold text-[#1a1a1a] group-hover:bg-[#1a1a1a] group-hover:text-white transition-colors">
                    {formatRatePerKg(getUnitPrice(item, data, priceMode), currency)}
                  </div>

                  {/* Name & Stock */}
                  <div className="flex flex-col gap-1 pr-14">
                    <span className="text-base font-semibold leading-tight text-[#1a1a1a] capitalize">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${item.currentStockG > 0 ? 'bg-emerald-500' : 'bg-red-400'}`} />
                      <span className="text-sm font-medium text-[#706F69]">
                        {formatAmount(item.currentStockG)}g in stock
                      </span>
                    </div>
                  </div>

                  {/* Interaction Footer */}
                  <div className="mt-2 flex items-center justify-between border-t border-[#F0F0EE] pt-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#B4B2A9]">
                      {priceMode} Rate /kg
                    </span>
                    <span className="flex items-center gap-1 text-sm font-bold text-[#1a1a1a] opacity-0 transition-opacity group-hover:opacity-100">
                      <span>Add to cart</span>
                      <span className="text-lg">+</span>
                    </span>
                  </div>
                </button>
              ))}
              {!sellItems.length && <EmptyState>No items match.</EmptyState>}
            </div>
          </SectionCard>

          <SectionCard eyebrow="Cart" title="Checkout summary" actions={cart.length > 0 ? <GhostBtn onClick={() => setCart([])}>Clear</GhostBtn> : null} className="flex flex-col gap-0" >
            <div className="flex flex-col gap-4 flex-1">
              <FormField label="Customer">
                <Select value={selectedCustomerId} onChange={event => { const value = event.target.value; setSelectedCustomerId(value); if (value === 'walk-in') setPaymentMode('Cash') }} aria-label="Select customer">
                  <option value="walk-in">Walk-In</option>
                  {activeCustomers.map(customer => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
                </Select>
              </FormField>

              <div className="flex flex-wrap gap-3">
                <div className="flex gap-1.5">{['Wholesale', 'Retail'].map(mode => <Chip key={mode} active={priceMode === mode} onClick={() => setPriceMode(mode)} aria-label={`Set price mode to ${mode}`}>{mode}</Chip>)}</div>
                <div className="flex gap-1.5">{['Cash', 'Credit'].map(mode => { const disabled = selectedCustomerId === 'walk-in' && mode === 'Credit'; return <Chip key={mode} active={paymentMode === mode} disabled={disabled} onClick={() => !disabled && setPaymentMode(mode)} aria-label={`Payment mode: ${mode}${disabled ? ' (disabled for walk-in customers)' : ''}`}>{mode}</Chip> })}</div>
              </div>

              <div className="flex flex-col gap-1.5 grow overflow-y-auto h-[10vh]" style={{ scrollbarWidth: 'thin' }}>
                <SurfaceTable headers={['Item', 'Qty (g)', 'Rate /kg', 'Total']} columns="2fr 1fr 1fr 1fr" className="flex flex-col gap-2">
                  {cartSummary.lines.map(line => (
                    <Card key={line.id} className="grid items-center gap-2 rounded-xl px-3 py-2.5 text-sm" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                      <span className="truncate text-xs font-medium text-[#1a1a1a]">{line.item.name}</span>
                      <input type="number" min="0" step="0.01" value={line.quantity} onChange={event => setCart(current => current.map(entry => entry.id === line.id ? { ...entry, quantityG: event.target.value } : entry))} className={`w-full rounded-lg border px-2 py-1.5 text-xs font-medium text-[#1a1a1a] outline-none focus:bg-white ${line.stockExceeded ? 'border-red-300 bg-red-50 focus:border-red-400' : 'border-[#D8D8D2] bg-[#F7F7F5] focus:border-[#888780]'}`} aria-label={`Quantity for ${line.item.name}`} />
                      <span className="text-xs font-medium text-[#888780]">{formatRatePerKg(line.unitPrice, currency)}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-[#1a1a1a]">{formatCurrency(line.total, currency)}</span>
                        <button type="button" onClick={() => setCart(current => current.filter(entry => entry.id !== line.id))} className="ml-auto text-xs font-medium text-[#B4B2A9] transition hover:text-[#A32D2D]" aria-label={`Remove ${line.item.name} from cart`}>✕</button>
                      </div>
                      {line.stockExceeded && <span className="col-span-4 text-[10px] font-medium text-[#A32D2D]">Max: {formatAmount(line.item.currentStockG)}g</span>}
                    </Card>
                  ))}
                  {!cartSummary.lines.length && <p className="py-4 text-center text-xs font-medium text-[#888780]">Cart is empty. Add items →</p>}
                </SurfaceTable>
              </div>

              <FormField label="Discount"><Input type="number" min="0" step="0.01" value={discount} onChange={event => setDiscount(event.target.value)} aria-label="Discount amount" /></FormField>

              <div className="flex flex-col gap-1.5">
                <Card className="flex justify-between rounded-xl bg-[#F7F7F5] px-3 py-2.5"><span className="text-sm text-[#5F5E5A]">Subtotal</span><span className="text-sm font-medium text-[#1a1a1a]">{formatCurrency(cartSummary.subtotal, currency)}</span></Card>
                {cartSummary.discountValue > 0 && <Card className="flex justify-between rounded-xl bg-[#F7F7F5] px-3 py-2.5"><span className="text-sm text-[#5F5E5A]">Discount</span><span className="text-sm font-medium text-[#A32D2D]">− {formatCurrency(cartSummary.discountValue, currency)}</span></Card>}
                <Card className="flex justify-between rounded-xl px-3 py-2.5"><span className="text-sm font-medium text-[#1a1a1a]">Grand Total</span><span className="text-base font-medium text-[#1a1a1a]">{formatCurrency(cartSummary.grandTotal, currency)}</span></Card>
              </div>

              {sellError && <FormError>{sellError}</FormError>}
              <PrimaryBtn type="button" onClick={handleSave} className="w-full" disabled={cartSummary.lines.length === 0 || cartSummary.lines.some(line => line.stockExceeded || line.quantity <= 0)} title="Ctrl+Enter to submit">Checkout (Ctrl⏎)</PrimaryBtn>
            </div>
          </SectionCard>
        </div>

      </Page>
      <Toast message={savedToast} type="success" onClose={() => setSavedToast(null)} />
    </>
  )
}
