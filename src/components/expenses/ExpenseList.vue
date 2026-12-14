<script>
export default {
  name: 'ExpenseList',

  props: {
    expenses: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
  },

  emits: ['refresh', 'edit', 'delete', 'detail'],

  methods: {
    refresh() {
      this.$emit('refresh')
    },
    handleEdit(expense) {
      this.$emit('edit', expense)
    },
    handleDelete(id) {
      this.$emit('delete', id)
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        minimumFractionDigits: 0,
      }).format(value)
    },
    getExpenseTypeLabel(type) {
      return { fixed: 'fijo', variable: 'variable', debt: 'deuda' }[type] || 'sin tipo'
    },
    getExpenseTypeColor(type) {
      return { fixed: '#1d4ed8', variable: '#047857', debt: '#b91c1c' }[type] || '#475569'
    },
    handleDetail(expense) {
      this.$emit('detail', expense.id)
    },
  },
}
</script>

<template>
  <div class="rounded-4xl bg-white p-6 shadow-sm">
    <div class="mb-6 flex items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold text-blue-950">Historial de gastos</h2>

        <p class="text-sm text-slate-500">Últimos gastos registrados</p>
      </div>

      <button
        type="button"
        class="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        @click="refresh"
        :disabled="saving || loading"
      >
        Actualizar
      </button>
    </div>

    <p v-if="loading" class="text-slate-500">Cargando gastos...</p>

    <p v-else-if="expenses.length === 0" class="rounded-2xl bg-slate-50 p-4 text-slate-500">
      Todavía no cargaste gastos.
    </p>

    <div v-else class="space-y-4">
      <section
        v-for="expense in expenses"
        :key="expense.id"
        @click="handleDetail(expense)"
        class="flex cursor-pointer flex-col items-start justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-4 transition hover:bg-emerald-50 sm:flex-row sm:gap-5"
      >
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-base font-bold text-blue-950">
              <button
                type="button"
                class="text-left hover:text-emerald-700"
                @click.stop="handleDetail(expense)"
              >
                {{ expense.category }}
              </button>
            </h3>

            <v-chip
              :color="getExpenseTypeColor(expense.expense_type)"
              variant="tonal"
              size="small"
              class="font-bold lowercase"
            >
              {{ getExpenseTypeLabel(expense.expense_type) }}
            </v-chip>
          </div>

          <p class="mt-2 text-sm text-slate-500">
            {{ expense.expense_date }}
          </p>

          <p class="mt-2 text-sm text-slate-700">
            {{ expense.description || 'Sin descripción' }}
          </p>
        </div>

        <div class="flex w-full shrink-0 flex-col items-end gap-2 text-right sm:w-auto">
          <strong class="text-xl font-bold text-emerald-700">
            {{ formatCurrency(expense.amount) }}
          </strong>

          <button
            type="button"
            class="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
            :disabled="saving"
            @click.stop="handleEdit(expense)"
          >
            Editar
          </button>

          <button
            type="button"
            class="rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
            @click.stop="handleDelete(expense.id)"
            :disabled="saving"
          >
            Eliminar
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
