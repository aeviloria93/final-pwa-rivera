<script>
import { RouterLink } from 'vue-router'
import { getDashboardData } from '../services/dashboardService'
import { getSavingGoals } from '../services/savingGoals'
import ingresoIcon from '../assets/images/iconos/ingreso.png'
import gastoIcon from '../assets/images/iconos/gasto.png'
import balanceIcon from '../assets/images/iconos/balance.png'
import ahorroIcon from '../assets/images/iconos/ahorro.png'

export default {
  name: 'DashboardView',
  components: { RouterLink },
  data() {
    const today = new Date()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    return {
      expenses: [],
      incomes: [],
      goals: [],
      loading: false,
      errorMsg: '',
      selectedMonth: `${today.getFullYear()}-${month}`,
      ingresoIcon,
      gastoIcon,
      balanceIcon,
      ahorroIcon,
    }
  },
  computed: {
    monthlyExpenses() {
      return this.expenses.filter((expense) =>
        this.isSameMonth(expense.expense_date, this.selectedMonth)
      )
    },
    monthlyIncomes() {
      return this.incomes.filter((income) =>
        this.isSameMonth(income.income_date, this.selectedMonth)
      )
    },
    totalExpenses() {
      return this.sumAmounts(this.monthlyExpenses)
    },
    totalIncomes() {
      return this.sumAmounts(this.monthlyIncomes)
    },
    balance() {
      return Math.round((this.totalIncomes - this.totalExpenses) * 100) / 100
    },
    savingRate() {
      return this.totalIncomes > 0 ? Math.round((this.balance / this.totalIncomes) * 100) : null
    },
    lastMovements() {
      const incomes = this.monthlyIncomes.map((income) => ({
        id: `income-${income.id}`,
        type: 'income',
        title: income.source,
        subtitle: income.income_type,
        date: income.income_date,
        amount: Number(income.amount),
        createdAt: income.created_at || '',
      }))
      const expenses = this.monthlyExpenses.map((expense) => ({
        id: `expense-${expense.id}`,
        type: 'expense',
        title: expense.category,
        subtitle: expense.expense_type,
        date: expense.expense_date,
        amount: Number(expense.amount),
        createdAt: expense.created_at || '',
      }))
      return [...incomes, ...expenses]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
    },
    expensesByCategory() {
      const categories = {}
      this.monthlyExpenses.forEach((expense) => {
        const category = expense.category || 'Sin categoría'
        categories[category] = (categories[category] || 0) + Number(expense.amount)
      })
      return Object.entries(categories)
        .map(([category, total]) => ({ category, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
    },
    monthlyEvolution() {
      if (!this.selectedMonth) return []
      const [year, month] = this.selectedMonth.split('-').map(Number)
      const months = []
      for (let offset = 5; offset >= 0; offset--) {
        const date = new Date(year, month - 1 - offset, 1)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        months.push({
          key,
          label: date.toLocaleDateString('es-AR', { month: 'short' }),
          incomes: this.sumAmounts(
            this.incomes.filter((income) => this.isSameMonth(income.income_date, key))
          ),
          expenses: this.sumAmounts(
            this.expenses.filter((expense) => this.isSameMonth(expense.expense_date, key))
          ),
        })
      }
      return months
    },
    chartMax() {
      return Math.max(
        1,
        ...this.monthlyEvolution.map((month) => Math.max(month.incomes, month.expenses))
      )
    },
    hasEvolutionData() {
      return this.monthlyEvolution.some((month) => month.incomes > 0 || month.expenses > 0)
    },
    recentGoals() {
      return this.goals.slice(0, 3)
    },
  },
  methods: {
    isSameMonth(dateValue, month) {
      return Boolean(dateValue && month && dateValue.slice(0, 7) === month)
    },
    sumAmounts(records) {
      return (
        Math.round(records.reduce((total, record) => total + Number(record.amount), 0) * 100) / 100
      )
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(value)
    },
    formatDate(date) {
      return date ? new Date(date + 'T00:00:00').toLocaleDateString('es-AR') : '-'
    },
    getMonthLabel(monthValue) {
      if (!monthValue) return 'ningún mes seleccionado'
      const [year, month] = monthValue.split('-').map(Number)
      return new Date(year, month - 1, 1).toLocaleDateString('es-AR', {
        month: 'long',
        year: 'numeric',
      })
    },
    barHeight(value) {
      return `${Math.max(0, (value / this.chartMax) * 100)}%`
    },
    getGoalProgress(goal) {
      const target = Number(goal.target_amount)
      const current = Number(goal.current_amount || 0)
      if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(current)) return 0
      return Math.max(0, Math.min(Math.round((current / target) * 100), 100))
    },
    async loadDashboardData() {
      this.loading = true
      this.errorMsg = ''
      try {
        const [data, goals] = await Promise.all([getDashboardData(), getSavingGoals()])
        this.expenses = data.expenses
        this.incomes = data.incomes
        this.goals = goals
      } catch (error) {
        console.error(error)
        this.errorMsg = 'No se pudo cargar el resumen financiero.'
      } finally {
        this.loading = false
      }
    },
  },
  mounted() {
    this.loadDashboardData()
  },
}
</script>

<template>
  <div class="w-full">
    <!-- Header -->
    <header
      class="relative mb-8 overflow-hidden rounded-4xl bg-emerald-800 px-8 py-8 text-white shadow-xl shadow-emerald-900/10"
    >
      <div class="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 class="mb-3 text-sm font-black uppercase tracking-[0.35em] text-emerald-100">
            Resumen
          </h1>

          <p class="text-4xl font-black tracking-tight md:text-5xl">Tu resumen financiero</p>

          <p class="mt-4 max-w-2xl text-base leading-relaxed text-emerald-50">
            Este es tu resumen financiero de {{ getMonthLabel(selectedMonth) }}. Revisá tus
            ingresos, gastos y balance para tomar mejores decisiones.
          </p>
        </div>

        <div
          class="rounded-3xl bg-white/95 p-4 text-blue-950 shadow-xl shadow-emerald-950/10 backdrop-blur"
        >
          <label for="dashboard-month" class="mb-2 block text-sm font-black text-blue-800">
            Mes consultado
          </label>

          <input
            id="dashboard-month"
            v-model="selectedMonth"
            required
            type="month"
            class="rounded-2xl border border-emerald-100 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-green-100"
          />
        </div>
      </div>
    </header>

    <p
      v-if="errorMsg"
      class="mb-6 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600"
    >
      {{ errorMsg }}
    </p>

    <div v-if="loading" class="rounded-4xl bg-white p-8 text-center text-slate-500 shadow-sm">
      Cargando resumen...
    </div>

    <template v-else-if="!errorMsg">
      <!-- Summary cards -->
      <section class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <!-- Ingresos -->
        <section class="rounded-[1.7rem] bg-white p-5 shadow-sm">
          <div class="flex items-center gap-4">
            <div
              class="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-emerald-50"
            >
              <img :src="ingresoIcon" alt="Icono de ingresos" class="h-20 w-20 object-contain" />
            </div>

            <div>
              <p class="text-sm font-bold text-slate-500">Ingresos del mes</p>

              <p class="mt-1 text-2xl font-black text-emerald-700">
                {{ formatCurrency(totalIncomes) }}
              </p>
            </div>
          </div>

          <p class="mt-4 text-xs font-semibold text-slate-400">
            {{ getMonthLabel(selectedMonth) }}
          </p>
        </section>

        <!-- Gastos -->
        <section class="rounded-[1.7rem] bg-white p-5 shadow-sm">
          <div class="flex items-center gap-4">
            <div class="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-rose-50">
              <img :src="gastoIcon" alt="Icono de gastos" class="h-20 w-20 object-contain" />
            </div>

            <div>
              <p class="text-sm font-bold text-slate-500">Gastos del mes</p>

              <p class="mt-1 text-2xl font-black text-gray-700">
                {{ formatCurrency(totalExpenses) }}
              </p>
            </div>
          </div>

          <p class="mt-4 text-xs font-semibold text-slate-400">
            {{ monthlyExpenses.length }} movimientos registrados
          </p>
        </section>

        <!-- Balance -->
        <section class="rounded-[1.7rem] bg-white p-5 shadow-sm">
          <div class="flex items-center gap-4">
            <div
              class="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl"
              :class="balance >= 0 ? 'bg-blue-50' : 'bg-rose-50'"
            >
              <img
                :src="balanceIcon"
                alt="Icono de balance disponible"
                class="h-20 w-20 object-contain"
              />
            </div>

            <div>
              <p class="text-sm font-bold text-slate-500">Balance disponible</p>

              <p
                class="mt-1 text-2xl font-black"
                :class="balance >= 0 ? 'text-blue-800' : 'text-rose-600'"
              >
                {{ formatCurrency(balance) }}
              </p>
            </div>
          </div>

          <p class="mt-4 text-xs font-semibold text-slate-400">Ingresos menos gastos</p>
        </section>

        <!-- Ahorro -->
        <section class="rounded-[1.7rem] bg-white p-5 shadow-sm">
          <div class="flex items-center gap-4">
            <div
              class="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl"
              :class="savingRate === null || savingRate >= 0 ? 'bg-emerald-50' : 'bg-rose-50'"
            >
              <img
                :src="ahorroIcon"
                alt="Icono de ahorro estimado"
                class="h-20 w-20 object-contain"
              />
            </div>

            <div>
              <p class="text-sm font-bold text-slate-500">Ahorro estimado</p>

              <p
                class="mt-1 text-2xl font-black"
                :class="
                  savingRate === null || savingRate >= 0 ? 'text-emerald-700' : 'text-rose-800'
                "
              >
                {{ savingRate === null ? '—' : `${savingRate}%` }}
              </p>
            </div>
          </div>

          <p class="mt-4 text-xs font-semibold text-slate-400">
            {{ savingRate === null ? 'Sin ingresos en el mes' : 'Sobre tus ingresos del mes' }}
          </p>
        </section>
      </section>

      <!-- Análisis financiero -->
      <!-- Visual analytics -->
      <section class="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <!-- Evolución mensual -->
        <section
          class="relative overflow-hidden rounded-4xl border border-emerald-100 bg-white/90 p-6 shadow-sm shadow-emerald-900/5"
        >
          <div class="relative z-10">
            <div class="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p class="mb-2 text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
                  Tendencia
                </p>

                <h2 class="text-2xl font-black text-blue-950">Evolución mensual</h2>

                <p class="mt-1 text-sm text-slate-500">
                  Compará los ingresos y gastos de los seis meses hasta el mes seleccionado.
                </p>
              </div>

              <span
                class="w-fit rounded-full bg-emerald-50 px-4 py-2 text-xs font-black text-emerald-700"
              >
                {{ getMonthLabel(selectedMonth) }}
              </span>
            </div>

            <p
              v-if="!hasEvolutionData"
              class="rounded-3xl bg-slate-50 p-6 text-center text-sm text-slate-500"
            >
              No hay movimientos en este período.
            </p>
            <div v-else class="rounded-3xl bg-slate-50/80 p-3 sm:p-5">
              <p class="mb-3 text-xs text-slate-500">
                Escala máxima: {{ formatCurrency(chartMax) }}
              </p>
              <div class="grid grid-cols-6 gap-1 sm:gap-3">
                <div v-for="month in monthlyEvolution" :key="month.key" class="min-w-0 text-center">
                  <div
                    class="flex h-40 items-end justify-center gap-1"
                    role="img"
                    :aria-label="`${getMonthLabel(month.key)}: ingresos ${formatCurrency(month.incomes)}, gastos ${formatCurrency(month.expenses)}`"
                  >
                    <div
                      class="w-1/3 max-w-5 rounded-t-lg bg-emerald-500 transition-all duration-300"
                      :style="{ height: barHeight(month.incomes) }"
                    ></div>
                    <div
                      class="w-1/3 max-w-5 rounded-t-lg bg-blue-700 transition-all duration-300"
                      :style="{ height: barHeight(month.expenses) }"
                    ></div>
                  </div>
                  <span class="mt-2 block text-xs font-bold capitalize text-slate-500">{{
                    month.label
                  }}</span>
                </div>
              </div>
              <details class="mt-4 text-sm text-slate-600">
                <summary class="cursor-pointer font-semibold">Ver importes por mes</summary>
                <div
                  v-for="month in monthlyEvolution"
                  :key="month.key"
                  class="mt-2 border-b border-slate-200 pb-2"
                >
                  <p class="font-bold capitalize">{{ getMonthLabel(month.key) }}</p>
                  <p>Ingresos: {{ formatCurrency(month.incomes) }}</p>
                  <p>Gastos: {{ formatCurrency(month.expenses) }}</p>
                </div>
              </details>
            </div>

            <div class="mt-5 flex flex-wrap items-center gap-5 text-sm font-black text-slate-500">
              <span class="flex items-center gap-2">
                <span class="h-3 w-3 rounded-full bg-emerald-500"></span>
                Ingresos
              </span>

              <span class="flex items-center gap-2">
                <span class="h-3 w-3 rounded-full bg-blue-700"></span>
                Gastos
              </span>
            </div>
          </div>
        </section>

        <!-- Gastos por categoría -->
        <section
          class="relative overflow-hidden rounded-4xl border border-emerald-100 bg-white/90 p-6 shadow-sm shadow-emerald-900/5"
        >
          <div
            class="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-emerald-100/50 blur-2xl"
          />

          <div class="relative z-10">
            <div class="mb-6">
              <p class="mb-2 text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
                Distribución
              </p>

              <h2 class="text-2xl font-black text-blue-950">Gastos por categoría</h2>

              <p class="mt-1 text-sm text-slate-500">
                Categorías con mayor peso en el mes seleccionado.
              </p>
            </div>

            <div
              v-if="expensesByCategory.length === 0"
              class="rounded-3xl bg-slate-50 p-6 text-center text-sm font-semibold text-slate-500"
            >
              No hay gastos por categoría este mes.
            </div>

            <div v-else class="space-y-5">
              <div
                v-for="item in expensesByCategory"
                :key="item.category"
                class="rounded-3xl bg-slate-50/70 p-4"
              >
                <div class="mb-3 flex items-center justify-between gap-4 text-sm">
                  <span class="font-black text-blue-950">
                    {{ item.category }}
                  </span>

                  <span class="font-black text-slate-600">
                    {{ formatCurrency(item.total) }}
                  </span>
                </div>

                <div class="h-3 overflow-hidden rounded-full bg-white">
                  <div
                    class="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    :style="{ width: `${Math.min((item.total / totalExpenses) * 100, 100)}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </section>

      <!-- Bottom content -->
      <section class="grid grid-cols-1 gap-6 2xl:grid-cols-3">
        <!-- Últimos movimientos -->
        <section class="rounded-4xl bg-white p-6 shadow-sm">
          <div class="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 class="text-xl font-black text-blue-950">Últimos movimientos</h2>

              <p class="text-sm text-slate-500">Ingresos y gastos recientes</p>
            </div>
          </div>

          <div
            v-if="lastMovements.length === 0"
            class="rounded-2xl bg-slate-50 p-5 text-center text-slate-500"
          >
            No hay movimientos registrados este mes.
          </div>

          <div v-else class="divide-y divide-slate-100">
            <section
              v-for="movement in lastMovements"
              :key="movement.id"
              class="flex items-center justify-between gap-4 py-4"
            >
              <div class="flex items-center gap-3">
                <div
                  class="flex h-11 w-11 items-center justify-center rounded-full text-lg"
                  :class="
                    movement.type === 'income'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-600'
                  "
                >
                  {{ movement.type === 'income' ? '↓' : '↑' }}
                </div>

                <div>
                  <h3 class="font-black text-blue-950">
                    {{ movement.title }}
                  </h3>

                  <p class="text-sm text-slate-500">
                    {{ movement.subtitle }} · {{ formatDate(movement.date) }}
                  </p>
                </div>
              </div>

              <p
                class="font-black"
                :class="movement.type === 'income' ? 'text-emerald-700' : 'text-rose-600'"
              >
                {{ movement.type === 'income' ? '+' : '-' }}
                {{ formatCurrency(movement.amount) }}
              </p>
            </section>
          </div>
        </section>

        <!-- Metas reales -->
        <section class="rounded-4xl bg-white p-6 shadow-sm">
          <div class="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 class="text-xl font-black text-blue-950">Metas de ahorro</h2>

              <p class="text-sm text-slate-500">Progreso actual de tus objetivos</p>
            </div>

            <RouterLink to="/goals" class="text-sm font-black text-emerald-700">
              Ver todas
            </RouterLink>
          </div>

          <p
            v-if="recentGoals.length === 0"
            class="rounded-2xl bg-slate-50 p-5 text-center text-sm text-slate-500"
          >
            Todavía no creaste metas de ahorro.
          </p>
          <div v-else class="space-y-5">
            <div v-for="goal in recentGoals" :key="goal.id">
              <div class="mb-2 flex items-center justify-between gap-2 text-sm">
                <span class="font-black text-blue-950">{{ goal.title }}</span>
                <span class="font-black text-emerald-700">{{ getGoalProgress(goal) }}%</span>
              </div>
              <div
                class="h-3 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                :aria-label="goal.title"
                :aria-valuenow="getGoalProgress(goal)"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  class="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  :style="{ width: `${getGoalProgress(goal)}%` }"
                ></div>
              </div>
              <p class="mt-1 text-xs text-slate-500">
                {{ formatCurrency(goal.current_amount || 0) }} /
                {{ formatCurrency(goal.target_amount) }}
              </p>
            </div>
          </div>
        </section>

        <!-- Insight card -->
        <section
          class="rounded-4xl p-6 shadow-sm"
          :class="balance >= 0 ? 'bg-emerald-50' : 'bg-rose-50'"
        >
          <div
            class="mb-5 flex h-16 w-16 items-center justify-center rounded-full text-3xl"
            :class="balance >= 0 ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'"
          >
            {{ balance >= 0 ? '↗' : '↘' }}
          </div>

          <h2
            class="text-xl font-black"
            :class="balance >= 0 ? 'text-emerald-900' : 'text-rose-900'"
          >
            <template v-if="totalIncomes === 0 && totalExpenses === 0">
              Sin movimientos este mes
            </template>

            <template v-else-if="balance > 0"> Vas con balance positivo </template>

            <template v-else-if="balance === 0"> Estás justo en equilibrio </template>

            <template v-else> Tus gastos superan tus ingresos </template>
          </h2>

          <p class="mt-3 text-sm leading-relaxed text-slate-600">
            <template v-if="totalIncomes === 0 && totalExpenses === 0">
              Registrá ingresos y gastos para que Finpers pueda analizar tu situación financiera.
            </template>

            <template v-else-if="balance > 0">
              Te queda disponible {{ formatCurrency(balance) }}. Podés destinar parte de ese monto a
              tus metas de ahorro.
            </template>

            <template v-else-if="balance === 0">
              No hay margen de ahorro por ahora. Conviene revisar tus gastos variables.
            </template>

            <template v-else>
              Estás en negativo por {{ formatCurrency(Math.abs(balance)) }}. Revisá tus gastos
              principales antes de sumar nuevas deudas.
            </template>
          </p>

          <RouterLink
            to="/expenses"
            class="mt-6 block w-full rounded-2xl border border-emerald-600 px-4 py-3 text-center font-black text-emerald-700 transition hover:bg-white/70"
          >
            Revisar mis gastos
          </RouterLink>
        </section>
      </section>
    </template>
  </div>
</template>
