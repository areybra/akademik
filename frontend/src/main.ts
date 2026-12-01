import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useThemeStore } from './stores/theme'
import './index.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Sinkronkan tema tersimpan dengan atribut data-theme pada <html>.
useThemeStore(pinia).initTheme()

// Tunggu rute pertama (termasuk guard auth) selesai di-resolve sebelum mount.
// Tanpa ini AppLayout sempat dirender saat route.meta masih kosong, sehingga
// lonceng notifikasi memanggil API tanpa token dan memicu reload berulang.
router.isReady().then(() => {
  document.getElementById('boot-screen')?.remove()
  app.mount('#app')
})
