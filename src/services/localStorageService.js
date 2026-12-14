import { enqueueSync } from './syncService.js'

export function getRecords(key) {
  const records = localStorage.getItem(key)
  return records ? JSON.parse(records) : []
}

function saveRecords(key, records) {
  localStorage.setItem(key, JSON.stringify(records))
}

export function createRecord(key, data) {
  const records = getRecords(key)
  const newRecord = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  }
  records.push(newRecord)
  saveRecords(key, records)
  enqueueSync(key, 'create', newRecord.id, newRecord)
  return newRecord
}

export function updateRecord(key, id, data) {
  const records = getRecords(key)
  const index = records.findIndex((record) => record.id === id)
  if (index === -1) throw new Error('No se encontró el registro.')

  records[index] = { ...records[index], ...data, id }
  saveRecords(key, records)
  enqueueSync(key, 'save', id, records[index])
  return records[index]
}

export function deleteRecord(key, id) {
  const records = getRecords(key)
  const updatedRecords = records.filter((record) => record.id !== id)
  saveRecords(key, updatedRecords)
  enqueueSync(key, 'delete', id)
  return true
}
