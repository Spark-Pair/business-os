export const TOKEN_KEY = 'business-os-token'

const API_BASE = '/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  if (!response.ok) {
    throw new Error(payload?.error || 'Request failed.')
  }

  return payload
}

export function bootstrapApp(token) {
  return request('/bootstrap', { token })
}

export function setupPin(pin) {
  return request('/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  })
}

export function loginPin(pin) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  })
}

export function logoutPin(token) {
  return request('/auth/logout', {
    method: 'POST',
    token,
    body: JSON.stringify({}),
  })
}

export function saveRemoteState(data, token) {
  return request('/state', {
    method: 'PUT',
    token,
    body: JSON.stringify({ data }),
  })
}

export function createCustomer(payload, token) {
  return request('/customers', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateCustomer(customerId, payload, token) {
  return request(`/customers/${customerId}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateCustomerStatus(customerId, isActive, token) {
  return request(`/customers/${customerId}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ isActive }),
  })
}

export function createSupplier(payload, token) {
  return request('/suppliers', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateSupplier(supplierId, payload, token) {
  return request(`/suppliers/${supplierId}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateSupplierStatus(supplierId, isActive, token) {
  return request(`/suppliers/${supplierId}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ isActive }),
  })
}

export function fetchItems(token) {
  return request('/items', { token })
}

export function createItem(payload, token) {
  return request('/items', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateItem(itemId, payload, token) {
  return request(`/items/${itemId}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateItemStatus(itemId, isActive, token) {
  return request(`/items/${itemId}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ isActive }),
  })
}
