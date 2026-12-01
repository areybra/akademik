<template>
  <div class="app-viewport-min bg-slate-50 flex items-center justify-center p-4 sm:p-6 font-sans">
    <div class="w-full max-w-[420px]">
      <!-- Logo & Branding -->
      <div class="text-center mb-8 sm:mb-10">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-panel rounded-xl border border-slate-100 shadow-clean mb-6 overflow-hidden p-1">
          <img src="../../assets/logo-nj.jpg" alt="SMK Nurul Jadid" class="w-full h-full object-contain" />
        </div>
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Akademik SMK</h1>
        <p class="text-sm text-slate-500 mt-1">Masuk untuk mengakses sistem manajemen sekolah.</p>
      </div>

      <!-- Login Card -->
      <div class="bg-panel border border-slate-200 rounded-xl shadow-clean p-6 sm:p-8">
        <form @submit.prevent="handleLogin" class="space-y-5">
          <Input
            v-model="email"
            type="email"
            label="Email Institusi"
            placeholder="nama@sekolah.sch.id"
            required
          />
          
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-0.5">
              <label for="login-password" class="text-sm font-medium text-slate-700">Kata Sandi</label>
              <span class="text-[11px] font-semibold text-slate-500">Lupa sandi? Hubungi admin sekolah</span>
            </div>
            <Input
              id="login-password"
              v-model="password"
              type="password"
              placeholder="••••••••"
              required
              toggle-password
            />
          </div>

          <div v-if="authStore.error" class="p-3 bg-rose-50 border border-rose-100 rounded-lg">
            <p class="text-xs font-bold text-rose-600 text-center uppercase tracking-wider">{{ authStore.error }}</p>
          </div>

          <Button type="submit" variant="primary" block :loading="authStore.loading">
            Masuk ke Dashboard
          </Button>
        </form>

        <!-- Divider -->
        <div class="relative my-8">
          <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-slate-100"></div></div>
          <div class="relative flex justify-center text-[10px] uppercase tracking-wider font-bold">
            <span class="bg-panel px-4 text-slate-500">Akun Percobaan</span>
          </div>
        </div>

        <!-- Demo Accounts -->
        <div class="grid grid-cols-2 gap-3">
          <button 
            @click="fillDemo('admin@example.com', 'Password123')"
            class="px-3 py-2.5 rounded-lg border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/50 transition-all text-left group"
          >
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-indigo-600">Admin</p>
            <p class="text-xs font-bold text-slate-700">Quick Fill</p>
          </button>
          <button 
            @click="fillDemo('guru@smk.id', 'guru123')"
            class="px-3 py-2.5 rounded-lg border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/50 transition-all text-left group"
          >
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-indigo-600">Guru</p>
            <p class="text-xs font-bold text-slate-700">Quick Fill</p>
          </button>
        </div>
      </div>

      <!-- Footer Info -->
      <p class="text-center mt-10 text-[11px] font-medium text-slate-500 uppercase tracking-widest">
        &copy; 2026 Sistem Akademik SMK &bull; V2.0 Clean
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import Input from '../../components/ui/Input.vue'
import Button from '../../components/ui/Button.vue'

const email = ref('')
const password = ref('')
const router = useRouter()
const authStore = useAuthStore()

const handleLogin = async () => {
  const success = await authStore.login(email.value, password.value)
  if (success) {
    router.push('/dashboard')
  }
}

const fillDemo = (e: string, p: string) => {
  email.value = e
  password.value = p
}
</script>
