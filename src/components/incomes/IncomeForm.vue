<script>
function today() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export default {
  name: 'IncomeForm',
  props: {
    initialIncome: { type: Object, default: null },
    saving: { type: Boolean, default: false },
    errorMessage: { type: String, default: '' },
    successMessage: { type: String, default: '' },
  },
  emits: ['save', 'cancel'],
  data() {
    const income = this.initialIncome
    return {
      validationError: '',
      form: {
        income_type: income?.income_type ?? 'fijo',
        amount: income?.amount ?? '',
        source: income?.source ?? '',
        description: income?.description ?? '',
        income_date: income?.income_date ?? today(),
      },
    }
  },
  computed: {
    isEditing() {
      return this.initialIncome !== null
    },
  },
  methods: {
    handleSubmit() {
      if (this.saving) return
      this.validationError = ''
      const amount = Number(this.form.amount)
      if (!Number.isFinite(amount) || amount <= 0) {
        this.validationError = 'Ingresá un monto mayor a cero.'
        return
      }
      if (!this.form.source.trim() || !this.form.income_date) {
        this.validationError = 'Completá el origen y la fecha del ingreso.'
        return
      }
      if (!['fijo', 'variable', 'eventual'].includes(this.form.income_type)) {
        this.validationError = 'Seleccioná un tipo de ingreso válido.'
        return
      }
      this.$emit('save', {
        ...this.form,
        amount,
        source: this.form.source.trim(),
        description: this.form.description.trim(),
      })
    },
    cancelEdit() {
      this.$emit('cancel')
    },
  },
}
</script>

<template>
  <article class="rounded-4xl bg-white p-6 shadow-sm">
    <h2 class="mb-5 text-xl font-bold text-blue-950">
      {{ isEditing ? 'Editar ingreso' : 'Registrar ingreso' }}
    </h2>

    <form @submit.prevent="handleSubmit">
      <fieldset :disabled="saving" class="min-w-0 space-y-4">
        <div>
          <label for="income-income_type" class="mb-2 block text-sm font-bold text-blue-800">
            Tipo de ingreso
          </label>

          <select
            id="income-income_type"
            v-model="form.income_type"
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-green-100"
          >
            <option value="fijo">Fijo</option>
            <option value="variable">Variable</option>
            <option value="eventual">Eventual</option>
          </select>
        </div>

        <div>
          <label for="income-amount" class="mb-2 block text-sm font-bold text-blue-800">
            Monto
          </label>

          <input
            id="income-amount"
            v-model="form.amount"
            type="number"
            min="0"
            step="0.01"
            placeholder="Ej: 850000"
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-green-100"
          />
        </div>

        <div>
          <label for="income-source" class="mb-2 block text-sm font-bold text-blue-800">
            Origen
          </label>

          <input
            id="income-source"
            v-model="form.source"
            type="text"
            placeholder="Ej: Sueldo, freelance, venta"
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-green-100"
          />
        </div>

        <div>
          <label for="income-description" class="mb-2 block text-sm font-bold text-blue-800">
            Descripción
          </label>

          <textarea
            id="income-description"
            v-model="form.description"
            rows="3"
            placeholder="Detalle opcional del ingreso"
            class="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-green-100"
          ></textarea>
        </div>

        <div>
          <label for="income-income_date" class="mb-2 block text-sm font-bold text-blue-800">
            Fecha
          </label>

          <input
            id="income-income_date"
            v-model="form.income_date"
            type="date"
            class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-green-100"
          />
        </div>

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
          {{ isEditing ? 'Actualizar ingreso' : 'Guardar ingreso' }}
        </v-btn>
        <button
          v-if="isEditing"
          type="button"
          class="w-full rounded-2xl bg-slate-100 py-3 font-bold text-slate-700 hover:bg-slate-200"
          @click="cancelEdit"
        >
          Cancelar edición
        </button>
      </fieldset>
    </form>
  </article>
</template>
