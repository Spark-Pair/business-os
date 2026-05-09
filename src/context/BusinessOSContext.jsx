/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import {
  REPORT_OPTIONS,
  VIEW_TODAY,
  collectDashboardMetrics,
  createId,
  createInitialData,
  emptyCustomerForm,
  emptyExpenseLine,
  emptyItemForm,
  emptyRateLine,
  emptyStockLine,
  emptySupplierForm,
  formatDisplayDate,
  getCurrentRate,
  getCustomerBalance,
  getCustomerLedger,
  getExpensesForDate,
  getRatesForDate,
  getSupplierBalance,
  getSupplierLedger,
  calculateAmountFromGrams,
  getUnitPrice,
  hashPin,
  isFutureDate,
  parseAmount,
  todayString,
} from '../lib/business-os.js'
import { TOKEN_KEY, bootstrapApp, createCustomer as createCustomerRequest, createItem as createItemRequest, createSupplier as createSupplierRequest, loginPin, logoutPin, saveRemoteState, setupPin, updateCustomer as updateCustomerRequest, updateCustomerStatus, updateItem as updateItemRequest, updateItemStatus, updateSupplier as updateSupplierRequest, updateSupplierStatus } from '../lib/api.js'

const BusinessOSContext = createContext(null)

export function BusinessOSProvider({ children }) {
  const [data, setData] = useState(() => createInitialData())
  const [authenticated, setAuthenticated] = useState(false)
  const [authConfigured, setAuthConfigured] = useState(false)
  const [bootstrapping, setBootstrapping] = useState(true)
  const [backendError, setBackendError] = useState('')
  const [syncStatus, setSyncStatus] = useState('idle')
  const [dashboardView, setDashboardView] = useState(VIEW_TODAY)
  const [authForm, setAuthForm] = useState({ pin: '', confirmPin: '', error: '', loading: false })
  const [customerForm, setCustomerForm] = useState(emptyCustomerForm)
  const [supplierForm, setSupplierForm] = useState(emptySupplierForm)
  const [itemForm, setItemForm] = useState(emptyItemForm)
  const [customerQuery, setCustomerQuery] = useState('')
  const [supplierQuery, setSupplierQuery] = useState('')
  const [itemQuery, setItemQuery] = useState('')
  const [sellSearch, setSellSearch] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState('walk-in')
  const [priceMode, setPriceMode] = useState('Retail')
  const [paymentMode, setPaymentMode] = useState('Cash')
  const [cart, setCart] = useState([])
  const [discount, setDiscount] = useState('0')
  const [sellError, setSellError] = useState('')
  const [stockInForm, setStockInForm] = useState({ supplierId: '', date: todayString(), lines: [emptyStockLine()], error: '' })
  const [expensesDate, setExpensesDate] = useState(todayString())
  const [expenseDraft, setExpenseDraft] = useState([emptyExpenseLine()])
  const [ratesDate, setRatesDate] = useState(todayString())
  const [rateDraft, setRateDraft] = useState([emptyRateLine()])
  const [reportType, setReportType] = useState(REPORT_OPTIONS[0])
  const [reportFilters, setReportFilters] = useState({
    startDate: `${todayString().slice(0, 8)}01`,
    endDate: todayString(),
    customerId: 'all',
    supplierId: 'all',
    itemId: 'all',
    priceMode: 'all',
  })
  const [settingsForm, setSettingsForm] = useState({
    businessName: data.settings.businessName,
    currencySymbol: data.settings.currencySymbol,
    lowStockThreshold: String(data.settings.lowStockThreshold),
    currentPin: '',
    newPin: '',
    confirmNewPin: '',
    error: '',
    success: '',
  })

  const sellSearchRef = useRef(null)
  const skipNextSyncRef = useRef(true)
  const hydratedRef = useRef(false)

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        const token = sessionStorage.getItem(TOKEN_KEY)
        const payload = await bootstrapApp(token)
        if (!isMounted) return

        skipNextSyncRef.current = true
        setData(payload.data || createInitialData())
        setAuthenticated(payload.authenticated)
        setAuthConfigured(payload.authConfigured)
        setBackendError('')
      } catch {
        if (!isMounted) return
        setBackendError('Backend connection failed. Start the API server on port 4000.')
        setAuthenticated(false)
        setAuthConfigured(false)
        setData(createInitialData())
      } finally {
        if (isMounted) {
          hydratedRef.current = true
          setBootstrapping(false)
        }
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!hydratedRef.current || bootstrapping) return
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false
      return
    }
    if (!authenticated) return

    const timeoutId = window.setTimeout(async () => {
      try {
        setSyncStatus('saving')
        await saveRemoteState(data, sessionStorage.getItem(TOKEN_KEY))
        setSyncStatus('saved')
        setBackendError('')
      } catch (error) {
        setSyncStatus('error')
        setBackendError(error.message || 'Could not sync changes to the backend.')
      }
    }, 180)

    return () => window.clearTimeout(timeoutId)
  }, [authenticated, bootstrapping, data])

  useEffect(() => {
    if (syncStatus !== 'saved') return undefined
    const timeoutId = window.setTimeout(() => setSyncStatus('idle'), 1400)
    return () => window.clearTimeout(timeoutId)
  }, [syncStatus])

  useEffect(() => {
    setSettingsForm(current => ({
      ...current,
      businessName: data.settings.businessName,
      currencySymbol: data.settings.currencySymbol,
      lowStockThreshold: String(data.settings.lowStockThreshold),
    }))
  }, [data.settings])

  useEffect(() => {
    const next = getExpensesForDate(data, expensesDate)
    setExpenseDraft(next.length ? next.map(entry => ({ ...entry, amount: String(entry.amount) })) : [emptyExpenseLine()])
  }, [data, expensesDate])

  useEffect(() => {
    const next = getRatesForDate(data, ratesDate)
    setRateDraft(next.length
      ? next.map(entry => ({
          ...entry,
          purchaseRate: String(entry.purchaseRate),
          wholesaleRate: String(entry.wholesaleRate),
          retailRate: String(entry.retailRate),
        }))
      : [emptyRateLine()])
  }, [data, ratesDate])

  const activeCustomers = useMemo(() => data.customers.filter(customer => customer.isActive), [data.customers])
  const activeSuppliers = useMemo(() => data.suppliers.filter(supplier => supplier.isActive), [data.suppliers])
  const activeItems = useMemo(() => data.items.filter(item => item.isActive), [data.items])
  const authMode = authConfigured ? 'login' : 'setup'
  const currency = data.settings.currencySymbol
  const dashboardMetrics = useMemo(() => collectDashboardMetrics(data, dashboardView), [data, dashboardView])
  const displayDate = useMemo(() => formatDisplayDate(todayString()), [])

  const filteredCustomers = useMemo(() => {
    const query = customerQuery.trim().toLowerCase()
    if (!query) return data.customers
    return data.customers.filter(customer =>
      customer.name.toLowerCase().includes(query) ||
      customer.phone.toLowerCase().includes(query) ||
      customer.address.toLowerCase().includes(query)
    )
  }, [customerQuery, data.customers])

  const filteredSuppliers = useMemo(() => {
    const query = supplierQuery.trim().toLowerCase()
    if (!query) return data.suppliers
    return data.suppliers.filter(supplier =>
      supplier.name.toLowerCase().includes(query) ||
      supplier.phone.toLowerCase().includes(query) ||
      supplier.address.toLowerCase().includes(query)
    )
  }, [data.suppliers, supplierQuery])

  const filteredItems = useMemo(() => {
    const query = itemQuery.trim().toLowerCase()
    if (!query) return data.items
    return data.items.filter(item => item.name.toLowerCase().includes(query))
  }, [data.items, itemQuery])

  const sellItems = useMemo(
    () => activeItems.filter(item => item.name.toLowerCase().includes(sellSearch.trim().toLowerCase())),
    [activeItems, sellSearch]
  )

  const cartSummary = useMemo(() => {
    const lines = cart
      .map(entry => {
        const item = data.items.find(current => current.id === entry.itemId)
        if (!item) return null
        const quantity = parseAmount(entry.quantityG)
        const unitPrice = getUnitPrice(item, data, priceMode)
        return {
          ...entry,
          item,
          quantity,
          unitPrice,
          total: calculateAmountFromGrams(quantity, unitPrice),
          stockExceeded: quantity > item.currentStockG,
        }
      })
      .filter(Boolean)

    const subtotal = lines.reduce((sum, line) => sum + line.total, 0)
    const discountValue = parseAmount(discount)
    return { lines, subtotal, discountValue, grandTotal: Math.max(0, subtotal - discountValue) }
  }, [cart, data, discount, priceMode])

  const handleAuthSubmit = async event => {
    event.preventDefault()
    setAuthForm(current => ({ ...current, error: '', loading: true }))

    try {
      let payload

      if (authMode === 'setup') {
        if (authForm.pin.length !== 4 || authForm.confirmPin.length !== 4) throw new Error('Enter and confirm a 4-digit PIN.')
        if (authForm.pin !== authForm.confirmPin) throw new Error('PIN confirmation does not match.')
        payload = await setupPin(authForm.pin)
        setAuthConfigured(true)
      } else {
        if (authForm.pin.length !== 4) throw new Error('Enter your 4-digit PIN.')
        payload = await loginPin(authForm.pin)
      }

      sessionStorage.setItem(TOKEN_KEY, payload.token)
      skipNextSyncRef.current = true
      setData(payload.data)
      setAuthenticated(true)
      setBackendError('')
      setAuthForm({ pin: '', confirmPin: '', error: '', loading: false })
    } catch (error) {
      setAuthForm(current => ({ ...current, loading: false, error: error.message }))
    }
  }

  const handleLogout = async () => {
    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      if (token) await logoutPin(token)
    } catch {
      // Best-effort logout; clear the local session regardless.
    }

    sessionStorage.removeItem(TOKEN_KEY)
    setAuthenticated(false)
    setAuthForm({ pin: '', confirmPin: '', error: '', loading: false })
  }

  const saveCustomer = async event => {
    event.preventDefault()
    if (!customerForm.name.trim() || !customerForm.phone.trim()) {
      return { ok: false, error: 'Customer name and phone are required.' }
    }

    const existing = data.customers.find(customer => customer.id === customerForm.id)
    const payload = {
      name: customerForm.name.trim(),
      phone: customerForm.phone.trim(),
      address: customerForm.address.trim(),
      openingBalance: parseAmount(customerForm.openingBalance),
      isActive: existing?.isActive ?? true,
    }

    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      const response = customerForm.id
        ? await updateCustomerRequest(customerForm.id, payload, token)
        : await createCustomerRequest(payload, token)

      setData(current => ({
        ...current,
        customers: current.customers.some(customer => customer.id === response.customer.id)
          ? current.customers.map(customer => customer.id === response.customer.id ? response.customer : customer)
          : [...current.customers, response.customer],
      }))

      setCustomerForm(emptyCustomerForm())
      return { ok: true, customer: response.customer }
    } catch (error) {
      return { ok: false, error: error.message || 'Could not save customer.' }
    }
  }

  const toggleCustomerActiveState = async customer => {
    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      const response = await updateCustomerStatus(customer.id, !customer.isActive, token)

      setData(current => ({
        ...current,
        customers: current.customers.map(entry => entry.id === response.customer.id ? response.customer : entry),
      }))

      return { ok: true, customer: response.customer }
    } catch (error) {
      return { ok: false, error: error.message || 'Could not update customer status.' }
    }
  }

  const saveSupplier = async event => {
    event.preventDefault()
    if (!supplierForm.name.trim() || !supplierForm.phone.trim()) {
      return { ok: false, error: 'Supplier name and phone are required.' }
    }

    const existing = data.suppliers.find(supplier => supplier.id === supplierForm.id)
    const payload = {
      name: supplierForm.name.trim(),
      phone: supplierForm.phone.trim(),
      address: supplierForm.address.trim(),
      openingBalance: parseAmount(supplierForm.openingBalance),
      isActive: existing?.isActive ?? true,
    }

    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      const response = supplierForm.id
        ? await updateSupplierRequest(supplierForm.id, payload, token)
        : await createSupplierRequest(payload, token)

      setData(current => ({
        ...current,
        suppliers: current.suppliers.some(supplier => supplier.id === response.supplier.id)
          ? current.suppliers.map(supplier => supplier.id === response.supplier.id ? response.supplier : supplier)
          : [...current.suppliers, response.supplier],
      }))

      setSupplierForm(emptySupplierForm())
      return { ok: true, supplier: response.supplier }
    } catch (error) {
      return { ok: false, error: error.message || 'Could not save supplier.' }
    }
  }

  const toggleSupplierActiveState = async supplier => {
    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      const response = await updateSupplierStatus(supplier.id, !supplier.isActive, token)

      setData(current => ({
        ...current,
        suppliers: current.suppliers.map(entry => entry.id === response.supplier.id ? response.supplier : entry),
      }))

      return { ok: true, supplier: response.supplier }
    } catch (error) {
      return { ok: false, error: error.message || 'Could not update supplier status.' }
    }
  }

  const saveItem = async event => {
    event.preventDefault()
    if (!itemForm.name.trim()) return { ok: false, error: 'Item name is required.' }

    const existing = data.items.find(item => item.id === itemForm.id)
    const payload = {
      name: itemForm.name.trim(),
      isActive: existing?.isActive ?? true,
      currentStockG: parseAmount(itemForm.currentStockG),
      currentPrice: parseAmount(itemForm.currentPrice),
      currentWholesalePrice: parseAmount(itemForm.currentWholesalePrice),
      currentRetailPrice: parseAmount(itemForm.currentRetailPrice),
    }

    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      const response = itemForm.id
        ? await updateItemRequest(itemForm.id, payload, token)
        : await createItemRequest(payload, token)

      setData(current => ({
        ...current,
        items: current.items.some(item => item.id === response.item.id)
          ? current.items.map(item => item.id === response.item.id ? response.item : item)
          : [...current.items, response.item],
      }))

      setItemForm(emptyItemForm())
      return { ok: true, item: response.item }
    } catch (error) {
      return { ok: false, error: error.message || 'Could not save item.' }
    }
  }

  const toggleItemActiveState = async item => {
    try {
      const token = sessionStorage.getItem(TOKEN_KEY)
      const response = await updateItemStatus(item.id, !item.isActive, token)

      setData(current => ({
        ...current,
        items: current.items.map(entry => entry.id === response.item.id ? response.item : entry),
      }))

      return { ok: true, item: response.item }
    } catch (error) {
      return { ok: false, error: error.message || 'Could not update item status.' }
    }
  }

  const updateStockLine = (lineId, field, value) => {
    setStockInForm(current => ({
      ...current,
      lines: current.lines.map(line => {
        if (line.id !== lineId) return line
        if (field !== 'itemId') {
          const next = { ...line, [field]: value }
          const item = data.items.find(entry => entry.id === line.itemId)
          const rate = item ? getCurrentRate(data, item.id) : null
          const purchaseRate = parseAmount(rate?.purchaseRate ?? item?.currentPrice ?? '')
          const wholesaleRate = parseAmount(rate?.wholesaleRate ?? item?.currentWholesalePrice ?? item?.currentPrice ?? '')
          const retailRate = parseAmount(rate?.retailRate ?? item?.currentRetailPrice ?? item?.currentPrice ?? '')
          const numericValue = parseAmount(value)
          if (field === 'purchasePrice') next.autoPurchasePrice = numericValue === purchaseRate
          if (field === 'wholesalePrice') next.autoWholesalePrice = numericValue === wholesaleRate
          if (field === 'retailPrice') next.autoRetailPrice = numericValue === retailRate
          return next
        }
        const item = data.items.find(entry => entry.id === value)
        const rate = item ? getCurrentRate(data, item.id) : null
        return {
          ...line,
          itemId: value,
          purchasePrice: String(rate?.purchaseRate ?? item?.currentPrice ?? ''),
          wholesalePrice: String(rate?.wholesaleRate ?? item?.currentWholesalePrice ?? item?.currentPrice ?? ''),
          retailPrice: String(rate?.retailRate ?? item?.currentRetailPrice ?? item?.currentPrice ?? ''),
          autoPurchasePrice: Boolean(value),
          autoWholesalePrice: Boolean(value),
          autoRetailPrice: Boolean(value),
        }
      }),
    }))
  }

  const saveStockIn = event => {
    event.preventDefault()

    if (!stockInForm.supplierId) {
      setStockInForm(current => ({ ...current, error: 'Select an active supplier.' }))
      return false
    }

    if (isFutureDate(stockInForm.date)) {
      setStockInForm(current => ({ ...current, error: 'Future dates are not allowed.' }))
      return false
    }

    const lines = stockInForm.lines
      .map(line => ({
        ...line,
        quantityG: parseAmount(line.quantityG),
        purchasePrice: parseAmount(line.purchasePrice),
        wholesalePrice: parseAmount(line.wholesalePrice),
        retailPrice: parseAmount(line.retailPrice),
      }))
      .filter(line => line.itemId)

    if (!lines.length || lines.some(line => !line.itemId || line.quantityG <= 0 || line.purchasePrice <= 0 || line.wholesalePrice <= 0 || line.retailPrice <= 0)) {
      setStockInForm(current => ({ ...current, error: 'Complete every stock line with valid quantities and prices.' }))
      return false
    }

    const totalAmount = lines.reduce((sum, line) => sum + calculateAmountFromGrams(line.quantityG, line.purchasePrice), 0)
    const record = {
      id: createId('stockin'),
      supplierId: stockInForm.supplierId,
      date: stockInForm.date,
      totalAmount,
      createdAt: new Date().toISOString(),
      lines: lines.map(line => ({
        id: line.id,
        itemId: line.itemId,
        quantityG: line.quantityG,
        purchasePrice: line.purchasePrice,
        wholesalePrice: line.wholesalePrice,
        retailPrice: line.retailPrice,
      })),
    }

    setData({
      ...data,
      stockIns: [...data.stockIns, record],
      items: data.items.map(item => {
        const matched = record.lines.filter(line => line.itemId === item.id)
        if (!matched.length) return item
        const quantity = matched.reduce((sum, line) => sum + line.quantityG, 0)
        const last = matched[matched.length - 1]
        return {
          ...item,
          currentStockG: item.currentStockG + quantity,
          currentPrice: last.purchasePrice,
          currentWholesalePrice: last.wholesalePrice,
          currentRetailPrice: last.retailPrice,
          updatedAt: new Date().toISOString(),
        }
      }),
    })

    setStockInForm({ supplierId: '', date: todayString(), lines: [emptyStockLine()], error: '' })
    return true
  }

  const addToCart = useCallback(itemId => {
    setCart(current => {
      const existing = current.find(line => line.itemId === itemId)
      if (existing) {
        return current.map(line => line.itemId === itemId ? { ...line, quantityG: String(parseAmount(line.quantityG) + 1000) } : line)
      }
      return [...current, { id: createId('cart'), itemId, quantityG: '1000' }]
    })
  }, [])

  const saveSale = () => {
    setSellError('')

    if (!cartSummary.lines.length) {
      setSellError('Add at least one item to the cart.')
      return false
    }

    if (selectedCustomerId === 'walk-in' && paymentMode === 'Credit') {
      setSellError('Walk-In sales must stay on Cash.')
      return false
    }

    if (cartSummary.lines.some(line => line.quantity <= 0 || line.stockExceeded)) {
      setSellError('Fix invalid cart quantities before checkout.')
      return false
    }

    const sale = {
      id: createId('sale'),
      customerId: selectedCustomerId === 'walk-in' ? null : selectedCustomerId,
      saleType: selectedCustomerId === 'walk-in' ? 'walk_in' : 'customer',
      priceMode: priceMode.toLowerCase(),
      paymentMode,
      subtotal: cartSummary.subtotal,
      discount: cartSummary.discountValue,
      grandTotal: cartSummary.grandTotal,
      date: todayString(),
      createdAt: new Date().toISOString(),
      lines: cartSummary.lines.map(line => ({
        id: line.id,
        itemId: line.item.id,
        quantityG: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.total,
        costPrice: line.item.currentPrice ?? 0,
        costTotal: calculateAmountFromGrams(line.quantity, line.item.currentPrice ?? 0),
      })),
    }

    setData({
      ...data,
      sales: [...data.sales, sale],
      items: data.items.map(item => {
        const soldLines = sale.lines.filter(line => line.itemId === item.id)
        if (!soldLines.length) return item
        return {
          ...item,
          currentStockG: item.currentStockG - soldLines.reduce((sum, line) => sum + line.quantityG, 0),
          updatedAt: new Date().toISOString(),
        }
      }),
    })

    setCart([])
    setDiscount('0')
    setSelectedCustomerId('walk-in')
    setPaymentMode('Cash')
    return true
  }

  const saveExpenses = event => {
    event.preventDefault()
    if (isFutureDate(expensesDate)) return

    const rows = expenseDraft
      .map(entry => ({ ...entry, description: entry.description.trim(), amount: parseAmount(entry.amount) }))
      .filter(entry => entry.description && entry.amount > 0)

    setData({
      ...data,
      expensesByDate: { ...data.expensesByDate, [expensesDate]: rows },
    })
  }

  const saveRates = event => {
    event.preventDefault()
    if (ratesDate !== todayString()) return

    const deduped = new Map()
    rateDraft.forEach(entry => {
      if (!entry.itemId) return
      const payload = {
        ...entry,
        purchaseRate: parseAmount(entry.purchaseRate),
        wholesaleRate: parseAmount(entry.wholesaleRate),
        retailRate: parseAmount(entry.retailRate),
      }
      if (payload.purchaseRate > 0 && payload.wholesaleRate > 0 && payload.retailRate > 0) deduped.set(payload.itemId, payload)
    })

    const rows = Array.from(deduped.values())

    setData({
      ...data,
      ratesByDate: { ...data.ratesByDate, [ratesDate]: rows },
      items: data.items.map(item => {
        const match = rows.find(row => row.itemId === item.id)
        if (!match) return item
        return {
          ...item,
          currentPrice: match.purchaseRate,
          currentWholesalePrice: match.wholesaleRate,
          currentRetailPrice: match.retailRate,
          updatedAt: new Date().toISOString(),
        }
      }),
    })
  }

  const saveSettings = async event => {
    event.preventDefault()
    setSettingsForm(current => ({ ...current, error: '', success: '' }))

    if (!settingsForm.businessName.trim() || !settingsForm.currencySymbol.trim()) {
      setSettingsForm(current => ({ ...current, error: 'Business name and currency symbol are required.' }))
      return
    }

    const threshold = parseAmount(settingsForm.lowStockThreshold)
    if (threshold < 0) {
      setSettingsForm(current => ({ ...current, error: 'Low-stock threshold cannot be negative.' }))
      return
    }

    const nextData = {
      ...data,
      settings: {
        businessName: settingsForm.businessName.trim(),
        currencySymbol: settingsForm.currencySymbol.trim(),
        lowStockThreshold: threshold,
      },
    }

    if (settingsForm.newPin || settingsForm.confirmNewPin || settingsForm.currentPin) {
      if (!authConfigured) {
        setSettingsForm(current => ({ ...current, error: 'Set up a PIN before changing it.' }))
        return
      }

      const currentHash = await hashPin(settingsForm.currentPin)
      if (currentHash !== data.auth.pinHash) {
        setSettingsForm(current => ({ ...current, error: 'Current PIN is incorrect.' }))
        return
      }

      if (settingsForm.newPin.length !== 4 || settingsForm.confirmNewPin.length !== 4) {
        setSettingsForm(current => ({ ...current, error: 'New PIN must be 4 digits.' }))
        return
      }

      if (settingsForm.newPin !== settingsForm.confirmNewPin) {
        setSettingsForm(current => ({ ...current, error: 'New PIN confirmation does not match.' }))
        return
      }

      nextData.auth = {
        ...data.auth,
        pinHash: await hashPin(settingsForm.newPin),
      }
    }

    setData(nextData)
    setSettingsForm(current => ({ ...current, currentPin: '', newPin: '', confirmNewPin: '', success: 'Settings saved.' }))
  }

  const salesInRange = data.sales.filter(sale => {
    if (sale.date < reportFilters.startDate || sale.date > reportFilters.endDate) return false
    if (reportFilters.customerId !== 'all') {
      const id = reportFilters.customerId === 'walk-in' ? null : reportFilters.customerId
      if (sale.customerId !== id) return false
    }
    if (reportFilters.priceMode !== 'all' && sale.priceMode !== reportFilters.priceMode.toLowerCase()) return false
    return true
  })

  const purchasesInRange = data.stockIns.filter(stockIn => {
    if (stockIn.date < reportFilters.startDate || stockIn.date > reportFilters.endDate) return false
    if (reportFilters.supplierId !== 'all' && stockIn.supplierId !== reportFilters.supplierId) return false
    return true
  })

  const expensesInRange = Object.entries(data.expensesByDate)
    .filter(([date]) => date >= reportFilters.startDate && date <= reportFilters.endDate)
    .flatMap(([date, rows]) => rows.map(row => ({ ...row, date })))

  const ratesInRange = Object.entries(data.ratesByDate)
    .filter(([date]) => date >= reportFilters.startDate && date <= reportFilters.endDate)
    .flatMap(([date, rows]) => rows.map(row => ({ ...row, date })))
    .filter(row => reportFilters.itemId === 'all' || row.itemId === reportFilters.itemId)

  const currentCustomerLedger = reportFilters.customerId !== 'all' && reportFilters.customerId !== 'walk-in'
    ? getCustomerLedger(data, reportFilters.customerId).filter(entry => entry.date >= reportFilters.startDate && entry.date <= reportFilters.endDate)
    : []

  const currentSupplierLedger = reportFilters.supplierId !== 'all'
    ? getSupplierLedger(data, reportFilters.supplierId).filter(entry => entry.date >= reportFilters.startDate && entry.date <= reportFilters.endDate)
    : []

  const customerBalanceFor = customerId => getCustomerBalance(data, customerId)
  const supplierBalanceFor = supplierId => getSupplierBalance(data, supplierId)

  const value = {
    authenticated,
    authConfigured,
    bootstrapping,
    backendError,
    syncStatus,
    setAuthenticated,
    data,
    setData,
    dashboardView,
    setDashboardView,
    authForm,
    setAuthForm,
    authMode,
    handleAuthSubmit,
    handleLogout,
    customerForm,
    setCustomerForm,
    supplierForm,
    setSupplierForm,
    itemForm,
    setItemForm,
    customerQuery,
    setCustomerQuery,
    supplierQuery,
    setSupplierQuery,
    itemQuery,
    setItemQuery,
    sellSearch,
    setSellSearch,
    sellSearchRef,
    selectedCustomerId,
    setSelectedCustomerId,
    priceMode,
    setPriceMode,
    paymentMode,
    setPaymentMode,
    cart,
    setCart,
    discount,
    setDiscount,
    sellError,
    setSellError,
    stockInForm,
    setStockInForm,
    expensesDate,
    setExpensesDate,
    expenseDraft,
    setExpenseDraft,
    ratesDate,
    setRatesDate,
    rateDraft,
    setRateDraft,
    reportType,
    setReportType,
    reportFilters,
    setReportFilters,
    settingsForm,
    setSettingsForm,
    activeCustomers,
    activeSuppliers,
    activeItems,
    currency,
    dashboardMetrics,
    displayDate,
    filteredCustomers,
    filteredSuppliers,
    filteredItems,
    sellItems,
    cartSummary,
    saveCustomer,
    toggleCustomerActiveState,
    saveSupplier,
    toggleSupplierActiveState,
    saveItem,
    toggleItemActiveState,
    updateStockLine,
    saveStockIn,
    addToCart,
    saveSale,
    saveExpenses,
    saveRates,
    saveSettings,
    salesInRange,
    purchasesInRange,
    expensesInRange,
    ratesInRange,
    currentCustomerLedger,
    currentSupplierLedger,
    customerBalanceFor,
    supplierBalanceFor,
  }

  return <BusinessOSContext.Provider value={value}>{children}</BusinessOSContext.Provider>
}

export function useBusinessOS() {
  const context = useContext(BusinessOSContext)
  if (!context) throw new Error('useBusinessOS must be used within BusinessOSProvider')
  return context
}
