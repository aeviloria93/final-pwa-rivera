const API_URL = 'http://localhost/davinci/Finales2026/PWA/finpers-pwa/server/api.php'

async function request(resource, method = 'GET', data = null, id = null) {
  const url = new URL(API_URL)

  url.searchParams.set('resource', resource)

  if (id !== null) {
    url.searchParams.set('id', id)
  }

  const options = {
    method,
    signal: AbortSignal.timeout(5000),
  }

  if (data !== null) {
    options.headers = {
      'Content-Type': 'application/json',
    }

    options.body = JSON.stringify(data)
  }

  const response = await fetch(url, options)

  const result = await response.json()

  if (!response.ok) {
    const error = new Error(result.error || `Error HTTP: ${response.status}`)

    error.status = response.status

    throw error
  }

  return result
}

export function getRemoteRecord(resource, id) {
  return request(resource, 'GET', null, id)
}

export function createRemoteRecord(resource, data) {
  return request(resource, 'POST', data)
}

export function updateRemoteRecord(resource, data) {
  return request(resource, 'PUT', data)
}

export function deleteRemoteRecord(resource, id) {
  return request(resource, 'DELETE', null, id)
}
