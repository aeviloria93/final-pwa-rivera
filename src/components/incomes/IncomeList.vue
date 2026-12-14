<script>
export default {
  name: 'IncomeList',
  props: {
    incomes: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
  },
  emits: ['edit', 'delete', 'refresh'],
  methods: {
    formatCurrency(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2,
      }).format(value)
    },
    formatDate(date) {
      return new Date(date + 'T00:00:00').toLocaleDateString('es-AR')
    },
    handleEdit(income) {
      this.$emit('edit', income)
    },
    handleDelete(id) {
      this.$emit('delete', id)
    },
    refresh() {
      this.$emit('refresh')
    },
  },
}
</script>

<template>
  <article class="rounded-4xl bg-white p-6 shadow-sm">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold text-blue-950">Historial de ingresos</h2>
        <p class="text-sm text-slate-500">Últimos ingresos registrados</p>
      </div>

      <button
        type="button"
        class="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
        @click="refresh"
        :disabled="loading || saving"
      >
        Actualizar
      </button>
    </div>

    <div v-if="loading" class="rounded-2xl bg-slate-50 p-5 text-center text-slate-500">
      Cargando ingresos...
    </div>

    <div
      v-else-if="incomes.length === 0"
      class="rounded-2xl bg-slate-50 p-5 text-center text-slate-500"
    >
      Todavía no registraste ingresos.
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="income in incomes"
        :key="income.id"
        class="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <div class="mb-1 flex flex-wrap items-center gap-2">
            <h3 class="font-bold text-blue-950">
              {{ income.source }}
            </h3>

            <span
              class="rounded-full px-3 py-1 text-xs font-bold"
              :class="
                income.income_type === 'fijo'
                  ? 'bg-emerald-100 text-emerald-700'
                  : income.income_type === 'variable'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-amber-100 text-amber-800'
              "
            >
              {{ income.income_type }}
            </span>
          </div>

          <p class="text-sm text-slate-500">
            {{ formatDate(income.income_date) }}
          </p>

          <p v-if="income.description" class="mt-1 text-sm text-slate-600">
            {{ income.description }}
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 md:flex-col md:items-end">
          <p class="text-xl font-bold text-emerald-700">
            {{ formatCurrency(income.amount) }}
          </p>

          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              :disabled="saving || loading"
              class="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100 disabled:opacity-50"
              @click="handleEdit(income)"
            >
              Editar
            </button>
            <button
              type="button"
              :disabled="saving || loading"
              class="w-fit rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
              @click="handleDelete(income.id)"
            >
              Eliminar
            </button>
          </div>
        </div>
      </article>
    </div>
  </article>
</template>
