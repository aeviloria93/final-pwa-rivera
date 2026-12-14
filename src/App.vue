<script>
import OfflineNotification from './components/OfflineNotification.vue'

export default {
  name: 'App',

  components: {
    OfflineNotification,
  },
}
</script>

<template>
  <v-app class="finpers-app">
    <OfflineNotification />

    <router-view />
  </v-app>
</template>

<style scoped>
.finpers-app {
  font-family: 'Nunito Variable', sans-serif;
}
</style>
