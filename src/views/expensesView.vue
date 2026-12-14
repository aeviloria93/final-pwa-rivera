<script>
import ExpenseForm from '../components/expenses/ExpenseForm.vue'
import ExpenseList from '../components/expenses/ExpenseList.vue'
import {
  createExpense,
  deleteExpense,
  getExpenses,
  updateExpense,
} from '../services/expenseService'

import { saveRecentExpense, getRecentExpenses } from '../services/indexedDBService.js'

export default {
  name: 'ExpensesView',
  components: { ExpenseForm, ExpenseList },

  data() {
    return {
      expenses: [],
      loading: false,
      saving: false,
      errorMessage: '',
      successMessage: '',
      editingExpense: null,
      formVersion: 0,
      recentExpenses: [],
    }
  },

  computed: {
    totalExpenses() {
      return this.expenses.reduce((total, expense) => total + Number(expense.amount), 0)
    },
    fixedExpensesTotal() {
      return this.getTotalByType('fixed')
    },
    variableExpensesTotal() {
      return this.getTotalByType('variable')
    },
    debtExpensesTotal() {
      return this.getTotalByType('debt')
    },
    recentlyViewedExpenses() {
      return this.recentExpenses
        .map((recent) => this.expenses.find((expense) => expense.id === recent.id))
        .filter(Boolean)
        .slice(0, 3)
    },
  },

  methods: {
    getTotalByType(type) {
      return this.expenses
        .filter((expense) => expense.expense_type === type)
        .reduce((total, expense) => total + Number(expense.amount), 0)
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        minimumFractionDigits: 0,
      }).format(value)
    },
    async loadExpenses() {
      this.loading = true
      this.errorMessage = ''
      try {
        this.expenses = await getExpenses()
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudieron cargar los gastos.'
      } finally {
        this.loading = false
      }
    },
    resetForm() {
      this.editingExpense = null
      this.formVersion += 1
    },
    handleEdit(expense) {
      this.editingExpense = expense
      this.formVersion += 1
      this.errorMessage = ''
      this.successMessage = ''
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    cancelEdit() {
      this.resetForm()
      this.errorMessage = ''
      this.successMessage = ''
    },
    async handleSave(expenseData) {
      if (this.saving) return
      this.saving = true
      this.errorMessage = ''
      this.successMessage = ''
      try {
        if (this.editingExpense) {
          await updateExpense(this.editingExpense.id, expenseData)
          this.successMessage = 'Gasto actualizado correctamente.'
        } else {
          await createExpense(expenseData)
          this.successMessage = 'Gasto registrado correctamente.'
        }
        this.resetForm()
        await this.loadExpenses()
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudo guardar el gasto.'
      } finally {
        this.saving = false
      }
    },
    async handleDelete(id) {
      if (this.saving || !window.confirm('¿Seguro que querés eliminar este gasto?')) return
      this.saving = true
      this.errorMessage = ''
      this.successMessage = ''
      try {
        await deleteExpense(id)
        if (this.editingExpense?.id === id) this.resetForm()
        this.successMessage = 'Gasto eliminado correctamente.'
        await this.loadExpenses()
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudo eliminar el gasto.'
      } finally {
        this.saving = false
      }
    },
    async handleDetail(id) {
      await this.$router.push({
        name: 'expense-detail',
        params: { id },
      })

      try {
        await saveRecentExpense(id)
        await this.loadRecentExpenses()
      } catch (error) {
        console.error('Error al guardar en IndexedDB:', error)
      }
    },
    async loadRecentExpenses() {
      try {
        this.recentExpenses = await getRecentExpenses()
      } catch (error) {
        console.error('Error al consultar IndexedDB:', error)
      }
    },
  },

  mounted() {
    this.loadExpenses()
    this.loadRecentExpenses()
  },
}
</script>

<template>
  <main class="min-h-screen bg-slate-50 px-4 py-8">
    <header
      class="mx-auto mb-8 max-w-6xl rounded-4xl border border-emerald-100 bg-white px-7 py-7 shadow-sm shadow-emerald-900/5"
    >
      <div class="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p class="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-emerald-700">Finpers</p>

          <h1 class="text-4xl font-bold tracking-tight text-blue-950 md:text-5xl">
            Registro de gastos
          </h1>

          <p class="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
            Cargá tus gastos diarios y clasificalos entre gastos fijos, gastos variables y deudas.
            Esto te ayuda a entender mejor cómo se distribuye tu dinero cada mes.
          </p>
        </div>
      </div>
    </header>

    <section class="mx-auto mb-6 grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-4">
      <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <p class="text-sm text-slate-500">Total gastado</p>

        <h2 class="mt-1 text-2xl font-bold text-slate-900">
          {{ formatCurrency(totalExpenses) }}
        </h2>
      </section>

      <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <p class="text-sm text-slate-500">Gastos fijos</p>

        <h2 class="mt-1 text-2xl font-bold text-blue-800">
          {{ formatCurrency(fixedExpensesTotal) }}
        </h2>
      </section>

      <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <p class="text-sm text-slate-500">Gastos variables</p>

        <h2 class="mt-1 text-2xl font-bold text-emerald-700">
          {{ formatCurrency(variableExpensesTotal) }}
        </h2>
      </section>

      <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <p class="text-sm text-slate-500">Deudas</p>

        <h2 class="mt-1 text-2xl font-bold text-red-700">
          {{ formatCurrency(debtExpensesTotal) }}
        </h2>
      </section>
    </section>
    <section
      v-if="recentlyViewedExpenses.length"
      class="mx-auto mb-6 max-w-6xl rounded-4xl border border-emerald-100 bg-white p-6 shadow-sm"
    >
      <h2 class="text-xl font-bold text-blue-950">Consultados recientemente</h2>

      <p class="mb-5 mt-1 text-sm text-slate-500">Accedé rápidamente a tus últimas consultas.</p>

      <div class="grid gap-3 md:grid-cols-3">
        <button
          v-for="expense in recentlyViewedExpenses"
          :key="expense.id"
          type="button"
          class="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-left transition hover:bg-emerald-100"
          @click="handleDetail(expense.id)"
        >
          <p class="font-bold text-blue-950">
            {{ expense.category }}
          </p>

          <p class="mt-1 text-xl font-bold text-emerald-700">
            {{ formatCurrency(expense.amount) }}
          </p>

          <p class="mt-2 text-xs text-slate-500">
            {{ expense.expense_date }}
          </p>
        </button>
      </div>
    </section>

    <section class="mx-auto grid max-w-6xl gap -6 lg:grid-cols-[420px_1fr]">
      <ExpenseForm
        :key="formVersion"
        :initial-expense="editingExpense"
        :saving="saving"
        :error-message="errorMessage"
        :success-message="successMessage"
        @save="handleSave"
        @cancel="cancelEdit"
      />

      <ExpenseList
        :expenses="expenses"
        :loading="loading"
        :saving="saving"
        @refresh="loadExpenses"
        @edit="handleEdit"
        @delete="handleDelete"
        @detail="handleDetail"
      />
    </section>
    <router-view />
  </main>
</template>
