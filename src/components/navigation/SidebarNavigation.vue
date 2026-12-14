<script>
import { markRaw } from 'vue'
import { RouterLink } from 'vue-router'
import trama from '../../assets/images/trama1.svg'
import logoFinpers from '../../assets/images/Group 34.svg'
import { icons } from '../../assets/icons'

export default {
  name: 'SidebarNavigation',

  components: { RouterLink },

  data() {
    return {
      trama,
      logoFinpers,
      deferredPrompt: null,
      canInstall: false,

      navItems: [
        { label: 'Inicio', to: '/dashboard', icon: icons.dashboard },
        { label: 'Gastos', to: '/expenses', icon: icons.expenses },
        { label: 'Ingresos', to: '/incomes', icon: icons.incomes },
        { label: 'Metas', to: '/goals', icon: icons.goals },
      ],
    }
  },

  mounted() {
    window.addEventListener('beforeinstallprompt', this.handleInstallPrompt)

    window.addEventListener('appinstalled', this.handleInstalled)
  },

  beforeUnmount() {
    window.removeEventListener('beforeinstallprompt', this.handleInstallPrompt)

    window.removeEventListener('appinstalled', this.handleInstalled)
  },

  methods: {
    handleInstallPrompt(event) {
      event.preventDefault()

      if (window.matchMedia('(display-mode: standalone)').matches) {
        return
      }

      this.deferredPrompt = markRaw(event)
      this.canInstall = true
    },

    async installApp() {
      if (!this.deferredPrompt) return

      const prompt = this.deferredPrompt

      this.deferredPrompt = null
      this.canInstall = false

      try {
        await prompt.prompt()

        const result = await prompt.userChoice

        console.log('Instalación:', result.outcome)
      } catch (error) {
        console.error('Error de instalación:', error)
      }
    },

    handleInstalled() {
      this.canInstall = false
      this.deferredPrompt = null
    },
  },
}
</script>

<template>
  <aside
    class="relative hidden overflow-hidden border-r border-emerald-100 bg-white/80 px-6 py-8 backdrop-blur lg:flex lg:flex-col"
  >
    <div
      class="pointer-events-none absolute inset-0"
      :style="{
        backgroundImage: `url(${trama})`,
        backgroundSize: '1400px auto',
        backgroundPosition: 'center',
        backgroundRepeat: 'repeat',
      }"
    />

    <div class="pointer-events-none absolute inset-0 bg-white/55" />

    <div class="relative z-10 flex h-full flex-col">
      <div class="mb-10">
        <h1 class="hidden text-3xl font-black text-blue-950">Finpers</h1>

        <img :src="logoFinpers" alt="Logo Finpers" class="mx-auto mb-2 h-auto w-64" />

        <p class="mt-1 text-center text-sm font-semibold text-slate-500">Finanzas personales</p>
      </div>

      <!-- Navegación desktop -->
      <nav
        class="space-y-2 rounded-[2rem] border border-white/70 bg-white/75 p-3 shadow-sm backdrop-blur"
      >
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group flex items-center gap-3 rounded-2xl border border-transparent px-4 py-3 font-bold text-slate-600 transition hover:border-emerald-100 hover:bg-white hover:text-emerald-700"
          active-class="!border-emerald-100 !bg-white !font-black !text-emerald-700 "
        >
          <span class="flex h-8 w-8 items-center justify-center">
            <img
              :src="item.icon"
              alt=""
              class="h-6 w-6 object-contain opacity-80 transition group-hover:opacity-100"
            />
          </span>

          <span>{{ item.label }}</span>
        </RouterLink>
        <button
          v-if="canInstall"
          type="button"
          @click="installApp"
          class="flex w-full items-center gap-3 rounded-2xl border border-transparent px-4 py-3 font-bold text-emerald-700 transition hover:border-emerald-100 hover:bg-emerald-50"
        >
          <span class="flex h-8 w-8 items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 16v4h14v-4" />
            </svg>
          </span>

          <span>Instalar Finpers</span>
        </button>
      </nav>

      <div class="mt-auto rounded-[2rem] bg-white/80 p-5 shadow-sm backdrop-blur">
        <h2 class="font-black text-blue-950">Tus finanzas, en un lugar</h2>

        <p class="mt-2 text-sm leading-relaxed text-slate-500">
          Consultá tus movimientos y el progreso de tus metas desde el resumen.
        </p>
      </div>
    </div>
  </aside>

  <!-- Bottom navigation mobile -->
  <nav
    class="fixed bottom-0 left-0 right-0 z-50 border-t border-emerald-100 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
  >
    <div
      class="mx-auto grid max-w-md items-center gap-2"
      :class="canInstall ? 'grid-cols-5' : 'grid-cols-4'"
    >
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex flex-col items-center justify-center rounded-2xl px-2 py-2 transition hover:bg-slate-50"
        active-class="!bg-emerald-100"
      >
        <img :src="item.icon" alt="" class="h-6 w-6 object-contain opacity-80" />

        <span class="mt-1 text-[10px] font-semibold text-slate-600">
          {{ item.label }}
        </span>
      </RouterLink>
      <button
        v-if="canInstall"
        type="button"
        @click="installApp"
        class="flex flex-col items-center justify-center rounded-2xl px-2 py-2 transition hover:bg-emerald-50"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 16v4h14v-4" />
        </svg>

        <span class="mt-1 text-[10px] font-semibold text-emerald-700"> Instalar </span>
      </button>
    </div>
  </nav>
</template>
