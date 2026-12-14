<script>
import { RouterView } from 'vue-router'
import SidebarNavigation from '../navigation/SidebarNavigation.vue'
import { startSync, syncPending, getSyncStatus } from '../../services/syncService.js'

export default {
  name: 'AppLayout',

  components: { SidebarNavigation, RouterView },

  data() {
    return {
      syncStatus: getSyncStatus(),
      stopSync: null,
      showSyncSuccess: false,
      syncNotificationTimer: null,
    }
  },

  watch: {
    syncStatus(newStatus, oldStatus) {
      if (newStatus.syncing || newStatus.pending || newStatus.error) {
        clearTimeout(this.syncNotificationTimer)
        this.showSyncSuccess = false
        return
      }

      if (newStatus.completedSyncs > oldStatus.completedSyncs) {
        clearTimeout(this.syncNotificationTimer)

        this.showSyncSuccess = true

        this.syncNotificationTimer = setTimeout(() => {
          this.showSyncSuccess = false
        }, 3000)
      }
    },
  },

  methods: {
    retrySync() {
      void syncPending()
    },
  },

  mounted() {
    this.stopSync = startSync((status) => {
      this.syncStatus = status
    })
  },

  beforeUnmount() {
    this.stopSync?.()
    clearTimeout(this.syncNotificationTimer)
  },
}
</script>

<template>
  <main class="min-h-screen bg-[#dff4ef]">
    <div
      class="mx-auto grid min-h-screen max-w-[1500px] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]"
    >
      <SidebarNavigation />
      <section class="min-w-0 px-5 pt-6 pb-28 lg:px-8 lg:py-8">
        <div
          v-if="syncStatus.syncing || syncStatus.pending || showSyncSuccess"
          class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold"
          :class="{
            'border-blue-200 bg-blue-50 text-blue-800': syncStatus.syncing,

            'border-red-200 bg-red-50 text-red-800': !syncStatus.syncing && syncStatus.error,

            'border-amber-200 bg-amber-50 text-amber-800':
              !syncStatus.syncing && !syncStatus.error && syncStatus.pending,

            'border-emerald-200 bg-emerald-50 text-emerald-800':
              !syncStatus.syncing && !syncStatus.pending && showSyncSuccess,
          }"
          aria-live="polite"
        >
          <div>
            <template v-if="syncStatus.syncing">
              <p class="font-bold">Sincronizando datos...</p>
              <p>Enviando tus cambios al servidor.</p>
            </template>

            <template v-else-if="syncStatus.error">
              <p class="font-bold">Error de sincronización</p>
              <p>Tus datos permanecen guardados localmente.</p>
            </template>

            <template v-else-if="syncStatus.pending">
              <p class="font-bold">{{ syncStatus.pending }} operación(es) pendiente(s)</p>
              <p>Tus cambios se sincronizarán cuando sea posible.</p>
            </template>

            <template v-else-if="showSyncSuccess">
              <p class="font-bold">Datos sincronizados correctamente</p>
              <p>Tus cambios se guardaron en el servidor.</p>
            </template>
          </div>

          <button
            v-if="syncStatus.pending && !syncStatus.syncing"
            type="button"
            class="rounded-lg bg-white px-3 py-1.5 hover:opacity-80"
            @click="retrySync"
          >
            {{ syncStatus.error ? 'Reintentar' : 'Sincronizar' }}
          </button>
        </div>
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </section>
    </div>
  </main>
</template>

<style scoped>
.page-enter-active,
.page-leave-active {
  transition:
    opacity 160ms ease,
    transform 160ms ease;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(5px);
}
@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}
</style>
