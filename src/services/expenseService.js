import { getRecords, createRecord, updateRecord, deleteRecord } from './localStorageService'
import { getRemoteRecord } from './apiService.js'
import { getPendingAction } from './syncService.js'

const STORAGE_KEY = 'finpers_expenses'

export async function getExpenses() {
  return getRecords(STORAGE_KEY).sort((a, b) => b.expense_date.localeCompare(a.expense_date))
}

export async function createExpense(expense) {
  return createRecord(STORAGE_KEY, expense)
}

export async function deleteExpense(id) {
  return deleteRecord(STORAGE_KEY, id)
}

export async function updateExpense(id, expense) {
  return updateRecord(STORAGE_KEY, id, expense)
}

export async function getExpensesByDateRange(startDate, endDate) {
  const expenses = await getExpenses()

  return expenses.filter(
    (expense) => expense.expense_date >= startDate && expense.expense_date <= endDate
  )
}

export async function getExpenseById(id) {
  const getLocalExpense = () => getRecords(STORAGE_KEY).find((expense) => expense.id === id)

  const localExpense = getLocalExpense()
  const pendingAction = getPendingAction('expenses', id)

  if (pendingAction === 'delete') {
    return { expense: null, source: 'local' }
  }

  if (!navigator.onLine || pendingAction) {
    return {
      expense: localExpense || null,
      source: 'local',
    }
  }

  try {
    const remoteExpense = await getRemoteRecord('expenses', id)

    const latestLocal = getLocalExpense()
    const latestAction = getPendingAction('expenses', id)

    if (latestAction === 'delete') {
      return { expense: null, source: 'local' }
    }

    if (latestAction || JSON.stringify(latestLocal) !== JSON.stringify(localExpense)) {
      return {
        expense: latestLocal || null,
        source: 'local',
      }
    }

    return {
      expense: remoteExpense,
      source: 'remote',
    }
  } catch (error) {
    console.error(error)

    return {
      expense: getLocalExpense() || null,
      source: 'local',
      warning: 'No se pudo consultar el servidor.',
    }
  }
}
