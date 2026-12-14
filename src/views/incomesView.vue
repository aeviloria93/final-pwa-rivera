<script>
import IncomeForm from '../components/incomes/IncomeForm.vue'
import IncomeList from '../components/incomes/IncomeList.vue'
import { createIncome, deleteIncome, getIncomes, updateIncome } from '../services/incomeService'

export default {
  name: 'IncomesView',
  components: { IncomeForm, IncomeList },

  data() {
    return {
      incomes: [],
      loading: false,
      saving: false,
      errorMessage: '',
      successMessage: '',
      editingIncome: null,
      formVersion: 0,
    }
  },

  computed: {
    totalIncomes() {
      return this.incomes.reduce((total, income) => total + Number(income.amount), 0)
    },
    fixedIncomesTotal() {
      return this.getTotalByType('fijo')
    },
    variableIncomesTotal() {
      return this.getTotalByType('variable')
    },
    eventualIncomesTotal() {
      return this.getTotalByType('eventual')
    },
  },

  methods: {
    getTotalByType(type) {
      return this.incomes
        .filter((income) => income.income_type === type)
        .reduce((total, income) => total + Number(income.amount), 0)
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2,
      }).format(value)
    },
    async loadIncomes() {
      this.loading = true
      this.errorMessage = ''
      try {
        this.incomes = await getIncomes()
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudieron cargar los ingresos.'
      } finally {
        this.loading = false
      }
    },
    resetForm() {
      this.editingIncome = null
      this.formVersion += 1
    },
    handleEdit(income) {
      this.editingIncome = income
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
    async handleSave(incomeData) {
      if (this.saving) return
      this.saving = true
      this.errorMessage = ''
      this.successMessage = ''
      try {
        if (this.editingIncome) {
          await updateIncome(this.editingIncome.id, incomeData)
          this.successMessage = 'Ingreso actualizado correctamente.'
        } else {
          await createIncome(incomeData)
          this.successMessage = 'Ingreso registrado correctamente.'
        }
        this.resetForm()
        await this.loadIncomes()
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudo guardar el ingreso.'
      } finally {
        this.saving = false
      }
    },
    async handleDelete(id) {
      if (this.saving || !window.confirm('¿Seguro que querés eliminar este ingreso?')) return
      this.saving = true
      this.errorMessage = ''
      this.successMessage = ''
      try {
        await deleteIncome(id)
        if (this.editingIncome?.id === id) this.resetForm()
        this.successMessage = 'Ingreso eliminado correctamente.'
        await this.loadIncomes()
      } catch (error) {
        console.error(error)
        this.errorMessage = 'No se pudo eliminar el ingreso.'
      } finally {
        this.saving = false
      }
    },
  },

  mounted() {
    this.loadIncomes()
  },
}
</script>

<template>
  <main class="min-h-screen bg-[#dff4ef] px-5 py-8">
    <section class="mx-auto max-w-6xl">
      <header
        class="mb-8 rounded-4xl border border-emerald-100 bg-white px-7 py-7 shadow-sm shadow-emerald-900/5"
      >
        <div class="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p class="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-emerald-700">
              Finpers
            </p>

            <h1 class="text-4xl font-bold tracking-tight text-blue-950 md:text-5xl">
              Registro de Ingresos
            </h1>

            <p class="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
              Registrá tus ingresos fijos, variables y eventuales para conocer cómo se compone tu
              dinero disponible.
            </p>
          </div>
        </div>
      </header>

      <!-- Resumen -->
      <section class="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article class="rounded-3xl bg-white p-5 shadow-sm">
          <p class="text-sm font-bold text-slate-500">Total ingresado</p>
          <p class="mt-2 text-3xl font-bold text-blue-950">
            {{ formatCurrency(totalIncomes) }}
          </p>
        </article>

        <article class="rounded-3xl bg-white p-5 shadow-sm">
          <p class="text-sm font-bold text-slate-500">Ingresos fijos</p>
          <p class="mt-2 text-3xl font-bold text-emerald-700">
            {{ formatCurrency(fixedIncomesTotal) }}
          </p>
        </article>

        <article class="rounded-3xl bg-white p-5 shadow-sm">
          <p class="text-sm font-bold text-slate-500">Ingresos variables</p>
          <p class="mt-2 text-3xl font-bold text-blue-800">
            {{ formatCurrency(variableIncomesTotal) }}
          </p>
        </article>
        <article class="rounded-3xl bg-white p-5 shadow-sm">
          <p class="text-sm font-bold text-slate-500">Ingresos eventuales</p>
          <p class="mt-2 text-3xl font-bold text-amber-700">
            {{ formatCurrency(eventualIncomesTotal) }}
          </p>
        </article>
      </section>

      <section class="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        <IncomeForm
          :key="formVersion"
          :initial-income="editingIncome"
          :saving="saving"
          :error-message="errorMessage"
          :success-message="successMessage"
          @save="handleSave"
          @cancel="cancelEdit"
        />
        <IncomeList
          :incomes="incomes"
          :loading="loading"
          :saving="saving"
          @refresh="loadIncomes"
          @edit="handleEdit"
          @delete="handleDelete"
        />
      </section>
    </section>
  </main>
</template>
