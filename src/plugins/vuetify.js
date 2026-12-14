import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import { VApp, VAlert, VBtn, VChip, VProgressLinear } from 'vuetify/components'

export default createVuetify({
  components: { VApp, VAlert, VBtn, VChip, VProgressLinear },
  theme: {
    defaultTheme: 'finpers',
    themes: {
      finpers: {
        dark: false,
        colors: {
          primary: '#2e7d32',
          secondary: '#1d4ed8',
          background: '#dff4ef',
          surface: '#ffffff',
          error: '#b91c1c',
          success: '#047857',
        },
      },
    },
  },
})
