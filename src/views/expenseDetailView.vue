<script>
import { getExpenseById } from '../services/expenseService'

export default {
  name: 'ExpenseDetailView',

  data() {
    return {
      expense: null,
      loading: true,
      source: '',
      errorMessage: '',
      warningMessage: '',
    }
  },

  methods: {
    async loadExpense() {
      this.loading = true
      this.expense = null
      this.errorMessage = ''
      this.warningMessage = ''

      try {
        const result = await getExpenseById(this.$route.params.id)

        this.expense = result.expense
        this.source = result.source
        this.warningMessage = result.warning || ''

        if (!this.expense) {
          this.errorMessage = 'No se encontró el gasto.'
        }
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudo cargar el gasto.'
      } finally {
        this.loading = false
      }
    },

    closeDetail() {
      this.$router.replace({ name: 'expenses' })
    },

    formatCurrency(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
      }).format(value)
    },

    getExpenseTypeLabel(type) {
      return (
        {
          fixed: 'Fijo',
          variable: 'Variable',
          debt: 'Deuda',
        }[type] || 'Sin tipo'
      )
    },
  },

  mounted() {
    this.$refs.detailDialog.showModal()
    this.loadExpense()
  },

  beforeUnmount() {
    this.$refs.detailDialog?.close()
  },
}
</script>

<template>
  <dialog
    ref="detailDialog"
    aria-labelledby="expense-detail-title"
    class="expense-dialog rounded-4xl bg-white p-6 shadow-2xl"
    @cancel.prevent="closeDetail"
  >
    <header class="mb-6 flex items-center justify-between">
      <p
        id="expense-detail-title"
        class="text-xs font-bold uppercase tracking-widest text-emerald-700"
      >
        Detalle del gasto
      </p>

      <button
        type="button"
        aria-label="Cerrar detalle"
        class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-600 hover:bg-slate-200"
        @click="closeDetail"
      >
        ×
      </button>
    </header>

    <p v-if="loading" class="py-10 text-center text-slate-500">Cargando detalle...</p>

    <p v-else-if="errorMessage" class="rounded-2xl bg-rose-50 p-4 text-rose-700">
      {{ errorMessage }}
    </p>

    <div v-else-if="expense">
      <div class="mb-6 text-center">
        <h2 class="text-2xl font-bold text-blue-950">
          {{ expense.category }}
        </h2>

        <p class="mt-3 text-4xl font-black text-emerald-700">
          {{ formatCurrency(expense.amount) }}
        </p>

        <span
          class="mt-3 inline-block rounded-full bg-emerald-50 px-4 py-1 text-sm font-bold text-emerald-700"
        >
          {{ getExpenseTypeLabel(expense.expense_type) }}
        </span>
      </div>

      <div class="space-y-4 border-t border-slate-100 py-5">
        <div class="flex justify-between gap-3">
          <span class="text-sm text-slate-500">Categoría</span>

          <strong class="text-sm text-blue-950">
            {{ expense.category }}
          </strong>
        </div>

        <div class="flex justify-between gap-3">
          <span class="text-sm text-slate-500">Fecha</span>

          <strong class="text-sm text-blue-950">
            {{ expense.expense_date }}
          </strong>
        </div>

        <div class="rounded-2xl bg-slate-50 p-4">
          <p class="mb-2 text-xs font-bold text-slate-500">Descripción</p>

          <p class="break-words text-sm text-slate-700">
            {{ expense.description || 'Sin descripción' }}
          </p>
        </div>

        <p v-if="source === 'remote'" class="text-xs font-semibold text-emerald-700">
          Datos consultados desde el servidor
        </p>

        <p v-else class="text-xs font-semibold text-amber-700">
          Mostrando datos almacenados localmente
        </p>

        <p v-if="warningMessage" class="text-xs text-amber-800">
          {{ warningMessage }}
        </p>
      </div>
    </div>

    <button
      type="button"
      class="mt-4 w-full rounded-2xl bg-emerald-700 px-4 py-3 font-bold text-white transition hover:bg-emerald-800"
      @click="closeDetail"
    >
      Cerrar detalle
    </button>
  </dialog>
</template>

<style scoped>
.expense-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: calc(100% - 32px);
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  border: none;
}

.expense-dialog::backdrop {
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(3px);
}
</style>
