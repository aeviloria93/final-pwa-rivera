import { createRouter, createWebHistory } from 'vue-router'

import AppLayout from '../components/layouts/AppLayout.vue'

import DashboardView from '../views/dashboardView.vue'
import ExpensesView from '../views/expensesView.vue'
import IncomesView from '../views/incomesView.vue'
import GoalsView from '../views/savingGoalsView.vue'
import ExpenseDetailView from '../views/expenseDetailView.vue'

const routes = [
  {
    path: '/',
    component: AppLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: DashboardView,
      },
      {
        path: 'expenses',
        name: 'expenses',
        component: ExpensesView,
        children: [
          {
            path: ':id',
            name: 'expense-detail',
            component: ExpenseDetailView,
          },
        ],
      },
      {
        path: 'incomes',
        name: 'incomes',
        component: IncomesView,
      },
      {
        path: 'goals',
        name: 'goals',
        component: GoalsView,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
