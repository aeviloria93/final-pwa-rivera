import { getRecords, createRecord, updateRecord, deleteRecord } from './localStorageService'

const STORAGE_KEY = 'finpers_goals'

export async function getSavingGoals() {
  return getRecords(STORAGE_KEY).sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export async function createSavingGoal(goal) {
  return createRecord(STORAGE_KEY, {
    ...goal,
    current_amount: Number(goal.current_amount || 0),
    deadline: goal.deadline || null,
    description: goal.description || null,
  })
}

export async function updateSavingGoal(id, goal) {
  return updateRecord(STORAGE_KEY, id, goal)
}

export async function deleteSavingGoal(id) {
  return deleteRecord(STORAGE_KEY, id)
}
