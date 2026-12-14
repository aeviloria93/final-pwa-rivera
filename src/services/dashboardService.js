import { getExpenses } from './expenseService'
import { getIncomes } from './incomeService'

export async function getDashboardData() {
  const [expenses, incomes] = await Promise.all([getExpenses(), getIncomes()])

  return {
    expenses,
    incomes,
  }
}
