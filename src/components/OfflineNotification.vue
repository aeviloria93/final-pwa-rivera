<script>
export default {
  name: 'OfflineNotification',

  data() {
    return {
      isOnline: navigator.onLine,
      showReconnected: false,
      notificationTimer: null,
    }
  },

  mounted() {
    window.addEventListener('online', this.updateConnection)
    window.addEventListener('offline', this.updateConnection)
  },

  beforeUnmount() {
    window.removeEventListener('online', this.updateConnection)
    window.removeEventListener('offline', this.updateConnection)

    clearTimeout(this.notificationTimer)
  },

  methods: {
    updateConnection() {
      const wasOffline = !this.isOnline

      this.isOnline = navigator.onLine

      clearTimeout(this.notificationTimer)
      this.showReconnected = false

      if (this.isOnline && wasOffline) {
        this.showReconnected = true

        this.notificationTimer = setTimeout(() => {
          this.showReconnected = false
        }, 3000)
      }
    },
  },
}
</script>

<template>
  <!-- Notificación sin conexión -->
  <div
    v-if="!isOnline"
    role="status"
    class="mb-4 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="h-6 w-6 shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path d="m3 3 18 18" />
      <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
      <path d="M10.66 5.16A15 15 0 0 1 22 8.82" />
      <path d="M5 12.86a10 10 0 0 1 5.24-2.64" />
      <path d="M16.76 11.07A10 10 0 0 1 19 12.86" />
      <path d="M8.5 16.43a5 5 0 0 1 7 0" />
      <path d="M12 20h.01" />
    </svg>

    <div>
      <p class="font-bold">Estás sin conexión</p>

      <p class="text-xs">
        Podés seguir utilizando Finpers. Tus cambios se sincronizarán cuando sea posible.
      </p>
    </div>
  </div>

  <!-- Notificación de conexión recuperada -->
  <div
    v-else-if="showReconnected"
    role="status"
    class="mb-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="h-6 w-6 shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M2 8.82a15 15 0 0 1 20 0" />
      <path d="M5 12.86a10 10 0 0 1 14 0" />
      <path d="M8.5 16.43a5 5 0 0 1 7 0" />
      <path d="M12 20h.01" />
    </svg>

    <div>
      <p class="font-bold">Conexión restablecida</p>

      <p class="text-xs">Volviste a estar en línea.</p>
    </div>
  </div>
</template>
