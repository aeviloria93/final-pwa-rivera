<script>
import {
  getSavingGoals,
  createSavingGoal,
  updateSavingGoal,
  deleteSavingGoal,
} from '../services/savingGoals'

export default {
  name: 'SavingGoalsView',

  data() {
    return {
      goals: [],
      loading: false,
      errorMsg: '',
      successMsg: '',
      editingGoalId: null,
      title: '',
      targetAmount: '',
      currentAmount: '',
      deadline: '',
      description: '',
    }
  },

  computed: {
    isEditing() {
      return this.editingGoalId !== null
    },

    totalTarget() {
      return this.goals.reduce((total, goal) => total + Number(goal.target_amount || 0), 0)
    },

    totalSaved() {
      return this.goals.reduce((total, goal) => total + Number(goal.current_amount || 0), 0)
    },

    generalProgress() {
      if (this.totalTarget <= 0) return 0
      return Math.min(Math.round((this.totalSaved / this.totalTarget) * 100), 100)
    },

    pendingAmount() {
      return Math.max(this.totalTarget - this.totalSaved, 0)
    },
  },

  methods: {
    formatMoney(value) {
      return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        maximumFractionDigits: 2,
      }).format(Number(value || 0))
    },

    getProgress(goal) {
      const target = Number(goal.target_amount)
      const current = Number(goal.current_amount || 0)
      if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(current)) return 0
      return Math.max(0, Math.min(Math.round((current / target) * 100), 100))
    },

    resetForm() {
      this.editingGoalId = null
      this.title = ''
      this.targetAmount = ''
      this.currentAmount = ''
      this.deadline = ''
      this.description = ''
    },

    handleEditGoal(goal) {
      if (this.loading) return
      this.editingGoalId = goal.id
      this.title = goal.title
      this.targetAmount = goal.target_amount
      this.currentAmount = goal.current_amount
      this.deadline = goal.deadline || ''
      this.description = goal.description || ''
      this.errorMsg = ''
      this.successMsg = ''
      this.$nextTick(() => {
        this.$refs.goalForm?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        this.$refs.goalTitle?.focus({ preventScroll: true })
      })
    },

    handleCancelEdit() {
      this.resetForm()
      this.errorMsg = ''
      this.successMsg = ''
    },

    async loadGoals() {
      this.loading = true
      this.errorMsg = ''
      try {
        this.goals = await getSavingGoals()
      } catch (error) {
        this.errorMsg = error.message || 'No se pudieron cargar las metas.'
      } finally {
        this.loading = false
      }
    },

    async handleSubmitGoal() {
      if (this.loading) return
      this.errorMsg = ''
      this.successMsg = ''

      const title = this.title.trim()
      const target = Number(this.targetAmount)
      const current = Number(this.currentAmount || 0)

      if (!title || !this.targetAmount) {
        this.errorMsg = 'Completá el nombre y el monto objetivo de la meta.'
        return
      }
      if (!Number.isFinite(target) || target <= 0) {
        this.errorMsg = 'El monto objetivo debe ser mayor a cero.'
        return
      }
      if (!Number.isFinite(current) || current < 0) {
        this.errorMsg = 'El monto actual debe ser un número mayor o igual a cero.'
        return
      }

      this.loading = true
      try {
        const goalData = {
          title,
          target_amount: target,
          current_amount: current,
          deadline: this.deadline || null,
          description: this.description.trim() || null,
        }
        const editing = this.isEditing
        if (editing) {
          await updateSavingGoal(this.editingGoalId, goalData)
        } else {
          await createSavingGoal(goalData)
        }
        this.resetForm()
        this.successMsg = editing ? 'Meta actualizada correctamente.' : 'Meta creada correctamente.'
        this.goals = await getSavingGoals()
      } catch (error) {
        this.errorMsg = error.message || 'No se pudo guardar o actualizar la lista de metas.'
      } finally {
        this.loading = false
      }
    },

    async handleDeleteGoal(id) {
      if (this.loading || !window.confirm('¿Seguro que querés eliminar esta meta?')) return
      this.loading = true
      this.errorMsg = ''
      this.successMsg = ''
      try {
        await deleteSavingGoal(id)
        if (this.editingGoalId === id) this.resetForm()
        this.successMsg = 'Meta eliminada correctamente.'
        this.goals = await getSavingGoals()
      } catch (error) {
        this.errorMsg = error.message || 'No se pudo eliminar o actualizar la lista de metas.'
      } finally {
        this.loading = false
      }
    },
  },

  mounted() {
    this.loadGoals()
  },
}
</script>

<template>
  <main class="min-h-screen bg-[#dff4ef] px-5 py-6 sm:px-8 lg:px-10">
    <section class="mx-auto w-full max-w-7xl">
      <!-- Header -->
      <header
        class="mb-8 rounded-4xl border border-emerald-100 bg-white px-7 py-7 shadow-sm shadow-emerald-900/5"
      >
        <div class="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p class="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-emerald-700">
              Finpers
            </p>

            <h1 class="text-4xl font-bold tracking-tight text-blue-950 md:text-5xl">
              Metas de ahorro
            </h1>

            <p class="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
              Definí objetivos concretos, registrá cuánto llevás ahorrado y actualizá tu progreso
              mes a mes para mantener el control de tus metas.
            </p>
          </div>
        </div>
      </header>

      <!-- Resumen superior -->
      <section class="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article class="rounded-4xl bg-white p-6 shadow-sm shadow-emerald-900/5">
          <p class="text-sm font-bold text-slate-500">Progreso general</p>

          <h2 class="mt-2 text-3xl font-black text-blue-950">{{ generalProgress }}%</h2>

          <v-progress-linear
            :model-value="generalProgress"
            color="primary"
            bg-color="primary"
            :bg-opacity="0.12"
            :height="12"
            rounded
            rounded-bar
            aria-label="Progreso de ahorro"
            class="mt-5"
          />
        </article>

        <article class="rounded-4xl bg-white p-6 shadow-sm shadow-emerald-900/5">
          <p class="text-sm font-bold text-slate-500">Ahorrado</p>

          <h2 class="mt-2 text-2xl font-black text-[#2e7d32]">
            {{ formatMoney(totalSaved) }}
          </h2>

          <p class="mt-3 text-sm text-slate-500">Monto acumulado hasta ahora.</p>
        </article>

        <article class="rounded-4xl bg-white p-6 shadow-sm shadow-emerald-900/5">
          <p class="text-sm font-bold text-slate-500">Objetivo total</p>

          <h2 class="mt-2 text-2xl font-black text-blue-950">
            {{ formatMoney(totalTarget) }}
          </h2>

          <p class="mt-3 text-sm text-slate-500">Suma de todas tus metas.</p>
        </article>

        <article class="rounded-4xl bg-white p-6 shadow-sm shadow-emerald-900/5">
          <p class="text-sm font-bold text-slate-500">Falta ahorrar</p>

          <h2 class="mt-2 text-2xl font-black text-blue-900">
            {{ formatMoney(pendingAmount) }}
          </h2>

          <p class="mt-3 text-sm text-slate-500">Diferencia pendiente.</p>
        </article>
      </section>

      <!-- Contenido principal -->
      <section class="grid gap-6 lg:grid-cols-[420px_1fr]">
        <!-- Formulario -->
        <section ref="goalForm" class="rounded-4xl bg-white p-6 shadow-sm shadow-emerald-900/5">
          <div class="mb-6">
            <span
              v-if="isEditing"
              class="mb-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#2e7d32]"
            >
              Editando meta
            </span>

            <h2 class="text-2xl font-black text-blue-950">
              {{ isEditing ? 'Editar meta' : 'Nueva meta' }}
            </h2>

            <p class="mt-2 text-sm leading-6 text-slate-500">
              {{
                isEditing
                  ? 'Actualizá el monto actual o ajustá los datos de esta meta.'
                  : 'Cargá una meta de ahorro y registrá cuánto llevás acumulado.'
              }}
            </p>
          </div>

          <form class="space-y-4" @submit.prevent="handleSubmitGoal">
            <div>
              <label class="mb-2 block text-sm font-black text-blue-950"> Nombre de la meta </label>

              <input
                ref="goalTitle"
                v-model="title"
                type="text"
                placeholder="Ej: Vacaciones diciembre"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-black text-blue-950"> Monto objetivo </label>

              <input
                v-model="targetAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="300000"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-black text-blue-950"> Monto actual </label>

              <input
                v-model="currentAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="80000"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-black text-blue-950"> Fecha límite </label>

              <input
                v-model="deadline"
                type="date"
                class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-black text-blue-950"> Descripción </label>

              <textarea
                v-model="description"
                placeholder="Opcional"
                rows="3"
                class="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2e7d32] focus:bg-white focus:ring-4 focus:ring-emerald-100"
              ></textarea>
            </div>

            <p
              v-if="errorMsg"
              class="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600"
            >
              {{ errorMsg }}
            </p>

            <p
              v-if="successMsg"
              class="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
            >
              {{ successMsg }}
            </p>

            <div class="space-y-3">
              <button
                type="submit"
                :disabled="loading"
                class="w-full rounded-2xl py-4 text-sm font-black text-white shadow-lg shadow-emerald-200 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                v-bind:class="
                  isEditing ? 'bg-blue-800 hover:bg-blue-900' : 'bg-[#2e7d32] hover:bg-[#256b2a]'
                "
              >
                {{ loading ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear meta' }}
              </button>

              <button
                v-if="isEditing"
                type="button"
                @click="handleCancelEdit"
                :disabled="loading"
                class="w-full rounded-2xl bg-slate-200 py-4 text-sm font-black text-slate-700 transition hover:bg-slate-300 disabled:opacity-50"
              >
                Cancelar edición
              </button>
            </div>
          </form>
        </section>

        <!-- Lista de metas -->
        <section class="rounded-4xl bg-white p-6 shadow-sm shadow-emerald-900/5">
          <div class="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 class="text-2xl font-black text-blue-950">Tus metas</h2>

              <p class="mt-2 text-sm text-slate-500">
                Revisá y actualizá el avance individual de cada objetivo.
              </p>
            </div>
          </div>

          <p
            v-if="loading && !goals.length"
            class="rounded-3xl bg-slate-50 p-5 text-sm font-semibold text-slate-500"
          >
            Cargando metas...
          </p>

          <TransitionGroup name="goal-list" tag="div" class="space-y-4">
            <article
              v-for="goal in goals"
              :key="goal.id"
              class="rounded-3xl border border-slate-100 bg-slate-50 p-5 transition hover:border-emerald-100 hover:bg-white"
              :class="editingGoalId === goal.id ? 'border-emerald-200 bg-emerald-50/40' : ''"
            >
              <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="text-lg font-black text-blue-950">
                      {{ goal.title }}
                    </h3>

                    <span
                      class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-[#2e7d32]"
                    >
                      {{ getProgress(goal) }}%
                    </span>
                  </div>

                  <p v-if="goal.description" class="mt-2 text-sm leading-6 text-slate-500">
                    {{ goal.description }}
                  </p>

                  <p
                    v-if="goal.deadline"
                    class="mt-3 text-xs font-black uppercase tracking-[0.16em] text-slate-400"
                  >
                    Fecha límite: {{ goal.deadline }}
                  </p>
                </div>

                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    @click="handleEditGoal(goal)"
                    :disabled="loading"
                    class="w-fit rounded-full bg-emerald-50 px-4 py-2 text-xs font-black text-[#2e7d32] transition hover:bg-emerald-100"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    @click="handleDeleteGoal(goal.id)"
                    :disabled="loading"
                    class="w-fit rounded-full bg-rose-50 px-4 py-2 text-xs font-black text-rose-800 transition hover:bg-rose-100"
                  >
                    Eliminar
                  </button>
                </div>
              </div>

              <div class="mt-5">
                <div class="mb-2 flex items-center justify-between gap-4 text-sm">
                  <span class="font-black text-[#2e7d32]">
                    {{ formatMoney(goal.current_amount) }}
                  </span>

                  <span class="font-bold text-slate-500">
                    de {{ formatMoney(goal.target_amount) }}
                  </span>
                </div>

                <v-progress-linear
                  :model-value="getProgress(goal)"
                  color="primary"
                  bg-color="primary"
                  :bg-opacity="0.12"
                  :height="12"
                  rounded
                  rounded-bar
                  aria-label="Progreso de ahorro"
                />
              </div>
            </article>
          </TransitionGroup>

          <div
            v-if="!loading && !goals.length"
            class="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center"
          >
            <h3 class="text-lg font-black text-blue-950">Todavía no creaste metas</h3>

            <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Cuando cargues una meta, vas a poder ver su avance y progreso desde esta pantalla.
            </p>
          </div>
        </section>
      </section>
    </section>
  </main>
</template>

<style scoped>
.goal-list-enter-active,
.goal-list-leave-active,
.goal-list-move {
  transition:
    opacity 250ms ease,
    transform 250ms ease;
}

.goal-list-enter-from,
.goal-list-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .goal-list-enter-active,
  .goal-list-leave-active,
  .goal-list-move {
    transition: none;
  }
}
</style>
