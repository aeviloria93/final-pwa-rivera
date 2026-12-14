<script>
const expenseTypes = [
  {
    label: 'Gasto fijo',
    value: 'fixed',
  },
  {
    label: 'Gasto variable',
    value: 'variable',
  },
  {
    label: 'Deuda',
    value: 'debt',
  },
]

const categoriesByType = {
  fixed: [
    'Alquiler',
    'Expensas',
    'Internet',
    'Celular',
    'Servicios',
    'Seguro',
    'Suscripciones',
    'Gimnasio',
    'Educación',
    'Otros',
  ],
  variable: [
    'Supermercado',
    'Comida',
    'Transporte',
    'Ropa',
    'Ocio',
    'Salud',
    'Mascotas',
    'Compras',
    'Regalos',
    'Otros',
  ],
  debt: [
    'Tarjeta de crédito',
    'Préstamo',
    'Compra en cuotas',
    'Pago mínimo',
    'Dinero prestado',
    'Crédito personal',
    'Otros',
  ],
}

function today() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export default {
  name: 'ExpenseForm',

  props: {
    initialExpense: { type: Object, default: null },
    saving: { type: Boolean, default: false },
    errorMessage: { type: String, default: '' },
    successMessage: { type: String, default: '' },
  },

  emits: ['save', 'cancel'],

  data() {
    const expense = this.initialExpense
    return {
      expenseTypes,
      categoriesByType,
      validationError: '',
      form: {
        expense_type: expense?.expense_type ?? 'variable',
        amount: expense?.amount ?? '',
        category: expense?.category ?? '',
        description: expense?.description ?? '',
        expense_date: expense?.expense_date ?? today(),
      },
    }
  },

  computed: {
    isEditing() {
      return this.initialExpense !== null
    },
    availableCategories() {
      return this.categoriesByType[this.form.expense_type] || []
    },
  },

  methods: {
    handleExpenseTypeChange() {
      this.form.category = ''
      this.validationError = ''
    },
    handleSubmit() {
      this.validationError = ''
      if (this.saving) return

      const amount = Number(this.form.amount)
      if (!Number.isFinite(amount) || amount <= 0) {
        this.validationError = 'Ingresá un monto válido.'
        return
      }
      if (!this.availableCategories.includes(this.form.category)) {
        this.validationError = 'Seleccioná una categoría válida.'
        return
      }
      if (!this.form.expense_date) {
        this.validationError = 'Seleccioná una fecha.'
        return
      }
      this.$emit('save', { ...this.form, amount })
    },
    cancelEdit() {
      this.$emit('cancel')
    },
  },
}
</script>

<template>
  <div class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
    <h2 class="mb-1 text-xl font-semibold text-slate-900">
      {{ isEditing ? 'Editar gasto' : 'Nuevo gasto' }}
    </h2>

    <p class="mb-5 text-sm text-slate-500">
      {{
        isEditing
          ? 'Modificá los datos del movimiento seleccionado.'
          : 'Completá los datos para registrar un nuevo movimiento.'
      }}
    </p>

    <v-alert
      v-if="validationError || errorMessage"
      type="error"
      variant="tonal"
      density="compact"
      rounded="lg"
      class="mb-4"
    >
      {{ validationError || errorMessage }}
    </v-alert>

    <v-alert
      v-else-if="successMessage"
      type="success"
      variant="tonal"
      density="compact"
      rounded="lg"
      class="mb-4"
    >
      {{ successMessage }}
    </v-alert>

    <form class="space-y-4" @submit.prevent="handleSubmit">
      <fieldset :disabled="saving" class="min-w-0 space-y-4">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="expense_type">
            Tipo de gasto
          </label>

          <select
            id="expense_type"
            v-model="form.expense_type"
            class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            @change="handleExpenseTypeChange"
          >
            <option v-for="type in expenseTypes" :key="type.value" :value="type.value">
              {{ type.label }}
            </option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="category">
            Categoría
          </label>

          <select
            id="category"
            v-model="form.category"
            class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          >
            <option value="">Seleccionar categoría</option>

            <option v-for="category in availableCategories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="amount"> Monto </label>

          <input
            id="amount"
            v-model="form.amount"
            type="number"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            placeholder="Ej: 12500"
            min="0"
            step="0.01"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="description">
            Descripción
          </label>

          <input
            id="description"
            v-model="form.description"
            type="text"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            placeholder="Ej: Compra semanal"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="expense_date">
            Fecha
          </label>

          <input
            id="expense_date"
            v-model="form.expense_date"
            type="date"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <v-btn
          type="submit"
          block
          rounded="xl"
          size="large"
          :disabled="saving"
          :loading="saving"
          :color="isEditing ? 'secondary' : 'primary'"
          v-bind:class="isEditing ? 'font-bold' : 'font-semibold'"
        >
          {{ isEditing ? 'Actualizar gasto' : 'Guardar gasto' }}
        </v-btn>
        <button
          v-if="isEditing"
          type="button"
          class="w-full rounded-xl bg-slate-100 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-200"
          @click="cancelEdit"
        >
          Cancelar edición
        </button>
      </fieldset>
    </form>
  </div>
</template>
