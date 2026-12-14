import { createRemoteRecord, updateRemoteRecord, deleteRemoteRecord } from './apiService.js'

const QUEUE_KEY = 'finpers_sync_queue'
const RESOURCES = {
  finpers_expenses: 'expenses',
  finpers_incomes: 'incomes',
  finpers_goals: 'goals',
}

let syncing = false
let lastError = ''
let completedSyncs = 0
const listeners = new Set()

function readQueue() {
  return JSON.parse(localStorage.getItem(QUEUE_KEY) || '{"initialized":false,"operations":[]}')
}

function writeQueue(queue) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
}

function makeOperation(resource, action, id, data = null) {
  return { token: crypto.randomUUID(), resource, action, id, data }
}

// La primera vez, enviar también los registros creados antes de incorporar MySQL.
export function initializeSync() {
  const queue = readQueue()
  if (queue.initialized) return

  for (const [key, resource] of Object.entries(RESOURCES)) {
    const records = JSON.parse(localStorage.getItem(key) || '[]')
    for (const record of records) {
      queue.operations.push(makeOperation(resource, 'save', record.id, record))
    }
  }
  queue.initialized = true
  writeQueue(queue)
}

export function getSyncStatus() {
  return {
    pending: readQueue().operations.length,
    syncing,
    error: lastError,
    completedSyncs,
  }
}

function notify() {
  const status = getSyncStatus()
  for (const listener of listeners) listener(status)
}

// Una sola operación pendiente por registro: prevalece el cambio local más reciente.
export function enqueueSync(key, action, id, data = null) {
  const resource = RESOURCES[key]
  if (!resource) return

  initializeSync()

  const queue = readQueue()

  const previousOperation = queue.operations.find(
    (operation) => operation.resource === resource && operation.id === id
  )

  if (previousOperation?.action === 'create' && action === 'save') {
    action = 'create'
  }

  queue.operations = queue.operations.filter(
    (operation) => operation.resource !== resource || operation.id !== id
  )

  queue.operations.push(makeOperation(resource, action, id, data))

  writeQueue(queue)
  notify()

  void syncPending()
}

export async function syncPending() {
  if (syncing) return

  let processed = 0

  try {
    initializeSync()

    if (!readQueue().operations.length || !navigator.onLine) {
      lastError = ''
      return
    }

    syncing = true
    lastError = ''

    notify()

    while (true) {
      const operation = readQueue().operations[0]
      if (!operation) break

      if (operation.action === 'delete') {
        await deleteRemoteRecord(operation.resource, operation.id)
      } else if (operation.action === 'create') {
        try {
          await createRemoteRecord(operation.resource, operation.data)
        } catch (error) {
          if (error.status === 409) {
            await updateRemoteRecord(operation.resource, operation.data)
          } else {
            throw error
          }
        }
      } else {
        await updateRemoteRecord(operation.resource, operation.data)
      }

      const queue = readQueue()
      queue.operations = queue.operations.filter((item) => item.token !== operation.token)

      writeQueue(queue)

      processed++

      notify()
    }
  } catch (error) {
    lastError = navigator.onLine ? error.message || 'No se pudo sincronizar con MySQL.' : ''
  } finally {
    syncing = false

    if (processed > 0 && !lastError && !readQueue().operations.length) {
      completedSyncs++
    }

    notify()
  }
}

export function startSync(listener) {
  listeners.add(listener)
  void syncPending()

  // El evento online no detecta que Apache vuelve a iniciarse; por eso hay reintentos.
  const timer = window.setInterval(syncPending, 15000)
  window.addEventListener('online', syncPending)

  return () => {
    listeners.delete(listener)
    window.clearInterval(timer)
    window.removeEventListener('online', syncPending)
  }
}

export function getPendingAction(resource, id) {
  const operation = readQueue().operations.find(
    (item) => item.resource === resource && item.id === id
  )

  return operation?.action || null
}
