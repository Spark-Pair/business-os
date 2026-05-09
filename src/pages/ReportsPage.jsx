import { useBusinessOS } from '../context/BusinessOSContext.jsx'
import { REPORT_OPTIONS, calculateAmountFromGrams, formatAmount, formatCurrency, formatRatePerKg } from '../lib/business-os.js'
import { Card, Chip, EmptyState, FormField, Input, Page, PageHeader, SectionCard, Select, SubtleCard, SurfaceTable } from '../components/ui.jsx'

export default function ReportsPage() {
  const {
    currency,
    currentCustomerLedger,
    currentSupplierLedger,
    data,
    expensesInRange,
    purchasesInRange,
    ratesInRange,
    reportFilters,
    reportType,
    salesInRange,
    setReportFilters,
    setReportType,
  } = useBusinessOS()

  const renderTable = () => {
    let cols = '2fr 1fr 1fr 1fr'
    let heads = []
    let rows = []

    if (reportType === 'Sales Report') {
      heads = ['Date', 'Customer', 'Mode', 'Total']
      rows = salesInRange.map(sale => [sale.date, sale.customerId ? data.customers.find(customer => customer.id === sale.customerId)?.name || 'Unknown' : 'Walk-In', <span className="capitalize">{sale.priceMode}</span>, formatCurrency(sale.grandTotal, currency)])
    }
    if (reportType === 'Purchase Report') {
      heads = ['Date', 'Supplier', 'Items', 'Total']
      rows = purchasesInRange.map(stockIn => [stockIn.date, data.suppliers.find(supplier => supplier.id === stockIn.supplierId)?.name || 'Unknown', stockIn.lines.length, formatCurrency(stockIn.totalAmount, currency)])
    }
    if (reportType === 'Expense Report') {
      cols = '1fr 2fr 1fr 1fr'
      heads = ['Date', 'Description', 'Amount', 'Day Total']
      rows = expensesInRange.map(entry => [entry.date, entry.description, formatCurrency(entry.amount, currency), formatCurrency(expensesInRange.filter(row => row.date === entry.date).reduce((sum, row) => sum + row.amount, 0), currency)])
    }
    if (reportType === 'Stock Report') {
      heads = ['Item', 'Stock (g)', 'Cost /kg', 'Stock Value']
      rows = data.items.map(item => [item.name, <span className={item.currentStockG <= data.settings.lowStockThreshold ? 'font-bold text-amber-600' : ''}>{formatAmount(item.currentStockG)}g</span>, formatRatePerKg(item.currentPrice, currency), formatCurrency(calculateAmountFromGrams(item.currentStockG, item.currentPrice), currency)])
    }
    if (reportType === 'Rates History') {
      cols = '1fr 2fr 1fr 1fr 1fr'
      heads = ['Date', 'Item', 'Purchase /kg', 'Wholesale /kg', 'Retail /kg']
      rows = ratesInRange.map(entry => [entry.date, data.items.find(item => item.id === entry.itemId)?.name || 'Unknown', formatRatePerKg(entry.purchaseRate, currency), formatRatePerKg(entry.wholesaleRate, currency), formatRatePerKg(entry.retailRate, currency)])
    }
    if (reportType === 'Customer Ledger') {
      cols = '1fr 2fr 1fr 1fr 1fr'
      heads = ['Date', 'Description', 'Debit', 'Credit', 'Balance']
      rows = currentCustomerLedger.map(entry => [entry.date, entry.description, formatCurrency(entry.debit, currency), formatCurrency(entry.credit, currency), <span className="font-bold">{formatCurrency(entry.balance, currency)}</span>])
    }
    if (reportType === 'Supplier Ledger') {
      cols = '1fr 2fr 1fr 1fr 1fr'
      heads = ['Date', 'Description', 'Debit', 'Credit', 'Balance']
      rows = currentSupplierLedger.map(entry => [entry.date, entry.description, formatCurrency(entry.debit, currency), formatCurrency(entry.credit, currency), <span className="font-bold">{formatCurrency(entry.balance, currency)}</span>])
    }

    return (
      <>
        <SurfaceTable headers={heads} columns={cols} className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <Card key={index} className="grid items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600" style={{ gridTemplateColumns: cols }}>
            {row.map((cell, cellIndex) => <span key={cellIndex}>{cell}</span>)}
          </Card>
        ))}
        </SurfaceTable>
        {!rows.length && <EmptyState>No data in this range.</EmptyState>}
      </>
    )
  }

  const renderProfitAndLoss = () => {
    const revenue = salesInRange.reduce((sum, sale) => sum + sale.grandTotal, 0)
    const cogs = salesInRange.reduce((sum, sale) => sum + sale.lines.reduce((lineSum, line) => lineSum + line.costTotal, 0), 0)
    const expenses = expensesInRange.reduce((sum, row) => sum + row.amount, 0)
    const net = revenue - cogs - expenses

    return (
      <div className="flex max-w-md flex-col gap-2">
        {[
          ['Revenue', formatCurrency(revenue, currency)],
          ['Cost of Goods Sold', `− ${formatCurrency(cogs, currency)}`],
          ['Gross Profit', formatCurrency(revenue - cogs, currency)],
          ['Total Expenses', `− ${formatCurrency(expenses, currency)}`],
        ].map(([label, value]) => (
          <SubtleCard key={label} className="flex justify-between px-4 py-3">
            <span className="text-sm font-medium text-gray-600">{label}</span>
            <span className="text-sm font-bold text-gray-900">{value}</span>
          </SubtleCard>
        ))}
        <Card className="flex justify-between rounded-xl border-2 border-[color:var(--accent-soft-strong)] bg-[var(--accent-soft)] px-4 py-3">
          <span className="text-sm font-black text-[var(--accent-strong)]">Net Profit</span>
          <span className={`text-base font-black ${net >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatCurrency(net, currency)}</span>
        </Card>
      </div>
    )
  }

  return (
    <Page>
      <PageHeader title="Reports" description="Filtered reporting for sales, stock, ledgers, and P&L." />

      <div className="mb-5 flex flex-wrap gap-2">{REPORT_OPTIONS.map(option => <Chip key={option} active={reportType === option} onClick={() => setReportType(option)}>{option}</Chip>)}</div>

      <SectionCard eyebrow="Filters" title="Date range and report scope">
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <FormField label="Start date"><Input type="date" value={reportFilters.startDate} onChange={event => setReportFilters(current => ({ ...current, startDate: event.target.value }))} /></FormField>
          <FormField label="End date"><Input type="date" value={reportFilters.endDate} onChange={event => setReportFilters(current => ({ ...current, endDate: event.target.value }))} /></FormField>
          {reportType === 'Sales Report' && <FormField label="Price mode"><Select value={reportFilters.priceMode} onChange={event => setReportFilters(current => ({ ...current, priceMode: event.target.value }))}><option value="all">All</option><option value="wholesale">Wholesale</option><option value="retail">Retail</option></Select></FormField>}
        </div>
        {(reportType === 'Sales Report' || reportType === 'Customer Ledger') && <div className="mb-4"><FormField label="Customer"><Select value={reportFilters.customerId} onChange={event => setReportFilters(current => ({ ...current, customerId: event.target.value }))}><option value="all">All</option><option value="walk-in">Walk-In</option>{data.customers.map(customer => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</Select></FormField></div>}
        {(reportType === 'Purchase Report' || reportType === 'Supplier Ledger') && <div className="mb-4"><FormField label="Supplier"><Select value={reportFilters.supplierId} onChange={event => setReportFilters(current => ({ ...current, supplierId: event.target.value }))}><option value="all">All</option>{data.suppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</Select></FormField></div>}
        {reportType === 'Rates History' && <div className="mb-4"><FormField label="Item"><Select value={reportFilters.itemId} onChange={event => setReportFilters(current => ({ ...current, itemId: event.target.value }))}><option value="all">All</option>{data.items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></FormField></div>}

        <div className="flex max-h-96 flex-col gap-2 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
        {reportType === 'Profit & Loss' ? renderProfitAndLoss() : renderTable()}
      </div>
      </SectionCard>
    </Page>
  )
}
