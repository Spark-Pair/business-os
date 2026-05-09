import { APP_NAME } from '../config/app.js'

export const STORAGE_KEY = 'business-os-data'
export const SESSION_KEY = 'business-os-session'
export const DEFAULT_CURRENCY = 'Rs.'
export const DEFAULT_LOW_STOCK_THRESHOLD = 500
export const VIEW_TODAY = 'Today'
export const VIEW_MONTH = 'This Month'

export const REPORT_OPTIONS = [
  'Sales Report',
  'Purchase Report',
  'Customer Ledger',
  'Supplier Ledger',
  'Profit & Loss',
  'Expense Report',
  'Stock Report',
  'Rates History',
]

export const NAV_ITEMS = [
  { label: 'Dashboard', key: '1', path: '/' },
  { label: 'Sell', key: '2', path: '/sell' },
  { label: 'Stock In', key: '3', path: '/stock-in' },
  { label: 'Items', key: '4', path: '/items' },
  { label: 'Customers', key: '5', path: '/customers' },
  { label: 'Suppliers', key: '6', path: '/suppliers' },
  { label: 'Expenses', key: '7', path: '/expenses' },
  { label: 'Rates', key: '8', path: '/rates' },
  { label: 'Reports', key: '9', path: '/reports' },
  { label: 'Settings', key: '0', path: '/settings' },
]

export const MODULE_DESC = {
  Dashboard: 'Live KPIs, inventory health, and profit visibility.',
  Sell: 'POS — walk-in, credit, wholesale, and retail.',
  'Stock In': 'Receive goods, update stock and supplier payable.',
  Items: 'Catalog: stock levels, cost, and active state.',
  Customers: 'Customer records with running receivable balances.',
  Suppliers: 'Supplier management with payable visibility.',
  Expenses: 'Daily expense batches that feed net profit.',
  Rates: 'Daily per-item purchase, wholesale, and retail rates.',
  Reports: 'Sales, stock, ledgers, and P&L reporting.',
  Settings: 'Branding, currency, low-stock threshold, and PIN.',
}

export function createId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`
}

export function todayString() {
  return new Date().toISOString().slice(0, 10)
}

export function monthKey(dateString) {
  return dateString.slice(0, 7)
}

export function parseAmount(value) {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatAmount(value) {
  const amount = Number(value || 0)
  if (Math.abs(amount % 1) < 0.000001) return amount.toLocaleString()
  return amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatCurrency(value, symbol) {
  return `${symbol} ${formatAmount(value)}`
}

export function formatRatePerKg(value, symbol) {
  return `${formatCurrency(value, symbol)}/kg`
}

export function gramsToKg(value) {
  return Number(value || 0) / 1000
}

export function calculateAmountFromGrams(quantityG, ratePerKg) {
  return gramsToKg(quantityG) * Number(ratePerKg || 0)
}

export function formatDisplayDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

export function sameDay(left, right) {
  return left === right
}

export function sameMonth(left, right) {
  return monthKey(left) === monthKey(right)
}

export function isFutureDate(dateString) {
  return dateString > todayString()
}

export function sortByDate(items, selector) {
  return [...items].sort((a, b) => selector(b).localeCompare(selector(a)))
}

export function getModuleInitials(label) {
  return label.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()
}

export function createInitialData() {
  return {
    auth: { pinHash: '' },
    settings: {
      businessName: APP_NAME,
      currencySymbol: DEFAULT_CURRENCY,
      lowStockThreshold: DEFAULT_LOW_STOCK_THRESHOLD,
    },
    customers: [],
    suppliers: [],
    items: [],
    stockIns: [],
    sales: [],
    expensesByDate: {},
    ratesByDate: {},
  }
}

export function loadData() {
  const fallback = createInitialData()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return {
      ...fallback,
      ...parsed,
      auth: { ...fallback.auth, ...parsed.auth },
      settings: { ...fallback.settings, ...parsed.settings },
      expensesByDate: parsed.expensesByDate || {},
      ratesByDate: parsed.ratesByDate || {},
      customers: parsed.customers || [],
      suppliers: parsed.suppliers || [],
      items: parsed.items || [],
      stockIns: parsed.stockIns || [],
      sales: parsed.sales || [],
    }
  } catch {
    return fallback
  }
}

export async function hashPin(pin) {
  const data = new TextEncoder().encode(pin)
  const digest = await window.crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, '0')).join('')
}

export function getCurrentRate(data, itemId) {
  const entries = Object.entries(data.ratesByDate)
    .flatMap(([date, rates]) => rates.map(rate => ({ ...rate, date })))
    .filter(rate => rate.itemId === itemId)

  if (!entries.length) return null
  return sortByDate(entries, entry => entry.date)[0]
}

export function getUnitPrice(item, data, mode) {
  const rate = getCurrentRate(data, item.id)
  if (mode === 'Wholesale') return rate?.wholesaleRate ?? item.currentWholesalePrice ?? item.currentPrice ?? 0
  return rate?.retailRate ?? item.currentRetailPrice ?? item.currentPrice ?? 0
}

export function buildLedger(entries) {
  let running = 0
  return entries
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .map(entry => {
      running += entry.debit - entry.credit
      return { ...entry, balance: running }
    })
}

export function getCustomerLedger(data, customerId) {
  const customer = data.customers.find(entry => entry.id === customerId)
  if (!customer) return []

  const entries = []

  if (parseAmount(customer.openingBalance) !== 0) {
    entries.push({
      id: `${customer.id}_opening`,
      date: customer.createdAt.slice(0, 10),
      refType: 'opening',
      description: 'Opening balance',
      debit: parseAmount(customer.openingBalance),
      credit: 0,
    })
  }

  data.sales
    .filter(sale => sale.paymentMode === 'Credit' && sale.customerId === customerId)
    .forEach(sale => {
      entries.push({
        id: sale.id,
        date: sale.date,
        refType: 'sale',
        description: `Credit sale (${sale.priceMode})`,
        debit: sale.grandTotal,
        credit: 0,
      })
    })

  return buildLedger(entries)
}

export function getSupplierLedger(data, supplierId) {
  const supplier = data.suppliers.find(entry => entry.id === supplierId)
  if (!supplier) return []

  const entries = []

  if (parseAmount(supplier.openingBalance) !== 0) {
    entries.push({
      id: `${supplier.id}_opening`,
      date: supplier.createdAt.slice(0, 10),
      refType: 'opening',
      description: 'Opening balance',
      debit: parseAmount(supplier.openingBalance),
      credit: 0,
    })
  }

  data.stockIns
    .filter(stockIn => stockIn.supplierId === supplierId)
    .forEach(stockIn => {
      entries.push({
        id: stockIn.id,
        date: stockIn.date,
        refType: 'purchase',
        description: `Stock in (${stockIn.lines.length} items)`,
        debit: stockIn.totalAmount,
        credit: 0,
      })
    })

  return buildLedger(entries)
}

export function getCustomerBalance(data, customerId) {
  const ledger = getCustomerLedger(data, customerId)
  return ledger.length ? ledger[ledger.length - 1].balance : 0
}

export function getSupplierBalance(data, supplierId) {
  const ledger = getSupplierLedger(data, supplierId)
  return ledger.length ? ledger[ledger.length - 1].balance : 0
}

export function getExpensesForDate(data, date) {
  return data.expensesByDate[date] || []
}

export function getRatesForDate(data, date) {
  return data.ratesByDate[date] || []
}

export function collectDashboardMetrics(data, dashboardView) {
  const referenceDate = todayString()
  const filter = dashboardView === VIEW_TODAY ? date => sameDay(date, referenceDate) : date => sameMonth(date, referenceDate)

  const sales = data.sales.filter(sale => filter(sale.date))
  const purchases = data.stockIns.filter(stockIn => filter(stockIn.date))
  const expenses = Object.entries(data.expensesByDate)
    .filter(([date]) => filter(date))
    .flatMap(([, rows]) => rows)

  const salesRevenue = sales.reduce((sum, sale) => sum + sale.grandTotal, 0)
  const cogs = sales.reduce((sum, sale) => sum + sale.lines.reduce((lineSum, line) => lineSum + line.costTotal, 0), 0)
  const grossProfit = salesRevenue - cogs
  const expenseTotal = expenses.reduce((sum, entry) => sum + entry.amount, 0)
  const netProfit = grossProfit - expenseTotal
  const cashSales = sales.filter(sale => sale.paymentMode === 'Cash').reduce((sum, sale) => sum + sale.grandTotal, 0)
  const creditSales = sales.filter(sale => sale.paymentMode === 'Credit').reduce((sum, sale) => sum + sale.grandTotal, 0)
  const purchaseValue = purchases.reduce((sum, stockIn) => sum + stockIn.totalAmount, 0)
  const lowStockCount = data.items.filter(item => item.currentStockG <= data.settings.lowStockThreshold).length
  const receivables = data.customers.reduce((sum, customer) => sum + getCustomerBalance(data, customer.id), 0)
  const payables = data.suppliers.reduce((sum, supplier) => sum + getSupplierBalance(data, supplier.id), 0)

  return {
    salesRevenue,
    salesCount: sales.length,
    cashSales,
    creditSales,
    purchaseValue,
    grossProfit,
    netProfit,
    expenseTotal,
    lowStockCount,
    receivables,
    payables,
  }
}

export const emptyCustomerForm = () => ({ id: '', name: '', phone: '', address: '', openingBalance: '0', isActive: true })
export const emptySupplierForm = () => ({ id: '', name: '', phone: '', address: '', openingBalance: '0', isActive: true })
export const emptyItemForm = () => ({
  id: '',
  name: '',
  currentStockG: '0',
  currentPrice: '0',
  currentWholesalePrice: '0',
  currentRetailPrice: '0',
})
export const emptyStockLine = () => ({
  id: createId('sl'),
  itemId: '',
  quantityG: '',
  purchasePrice: '',
  wholesalePrice: '',
  retailPrice: '',
  autoPurchasePrice: false,
  autoWholesalePrice: false,
  autoRetailPrice: false,
})
export const emptyRateLine = () => ({ id: createId('rl'), itemId: '', purchaseRate: '', wholesaleRate: '', retailRate: '' })
export const emptyExpenseLine = () => ({ id: createId('el'), description: '', amount: '' })

export function getModuleByPath(pathname) {
  return NAV_ITEMS.find(item => item.path === pathname) || NAV_ITEMS[0]
}
