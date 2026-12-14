const DB_NAME = 'finpersDB'
const DB_VERSION = 1
const STORE_NAME = 'recentExpenses'

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onerror = () => {
      reject(request.error)
    }
  })
}

async function runTransaction(mode, operation) {
  const db = await openDatabase()

  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, mode)
      const store = transaction.objectStore(STORE_NAME)
      const request = operation(store)

      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

export async function saveRecentExpense(id) {
  return runTransaction('readwrite', (store) =>
    store.put({
      id,
      viewedAt: Date.now(),
    })
  )
}

export async function getRecentExpenses() {
  const records = await runTransaction('readonly', (store) => store.getAll())

  return records.sort((a, b) => b.viewedAt - a.viewedAt)
}
