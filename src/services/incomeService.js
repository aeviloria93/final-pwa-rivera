import { getRecords, createRecord, updateRecord, deleteRecord } from './localStorageService'

const STORAGE_KEY = 'finpers_incomes'

export async function getIncomes() {
  return getRecords(STORAGE_KEY).sort((a, b) => b.income_date.localeCompare(a.income_date))
}

export async function createIncome(income) {
  return createRecord(STORAGE_KEY, income)
}

export async function deleteIncome(id) {
  return deleteRecord(STORAGE_KEY, id)
}

export async function updateIncome(id, income) {
  return updateRecord(STORAGE_KEY, id, income)
}
