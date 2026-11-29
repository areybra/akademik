<template>
  <div ref="rootEl" class="relative">
    <button
      type="button"
      class="relative p-2 text-slate-500 hover:text-slate-700 transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      :aria-label="ariaLabel"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      @click="toggle"
    >
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
      <span
        v-if="notificationStore.unreadCount > 0"
        class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-solid-rose text-white text-[10px] font-bold leading-[18px] text-center"
        aria-hidden="true"
      >
        {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
      </span>
    </button>

    <div
      v-if="isOpen"
      class="absolute right-0 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-panel shadow-xl z-50 overflow-hidden"
      role="dialog"
      aria-label="Daftar notifikasi"
    >
      <div class="flex items-center justify-between gap-2 px-4 py-3 border-b border-line">
        <p class="text-sm font-bold text-slate-800">Notifikasi</p>
        <button
          v-if="notificationStore.unreadCount > 0"
          type="button"
          class="text-[11px] font-semibold text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          @click="markAll"
        >
          Tandai semua dibaca
        </button>
      </div>

      <div class="max-h-[24rem] overflow-y-auto custom-scrollbar">
        <div v-if="notificationStore.loading && notificationStore.items.length === 0" class="px-4 py-8 text-center text-xs text-slate-500">
          Memuat notifikasi...
        </div>
        <div v-else-if="notificationStore.error" class="px-4 py-6 text-center">
          <p class="text-xs text-rose-600">{{ notificationStore.error }}</p>
          <button type="button" class="mt-2 text-xs font-semibold text-brand-700 hover:underline" @click="refresh">Coba lagi</button>
        </div>
        <div v-else-if="notificationStore.items.length === 0" class="px-4 py-10 text-center">
          <svg class="w-8 h-8 mx-auto text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <p class="mt-2 text-xs font-semibold text-slate-600">Belum ada notifikasi</p>
          <p class="mt-1 text-[11px] text-slate-500">Pemberitahuan untuk pekerjaan Anda akan muncul di sini.</p>
        </div>
        <ul v-else class="divide-y divide-line">
          <li v-for="item in notificationStore.items" :key="item.id">
            <div
              class="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors"
              :class="item.readAt ? 'bg-panel' : 'bg-brand-50/60'"
            >
              <button
                type="button"
                class="flex flex-1 items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                @click="openItem(item)"
              >
                <span
                  class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
                  :class="toneOf(item.type).wrap"
                >
                  <StatusMark :kind="toneOf(item.type).icon" size="sm" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center gap-2">
                    <span class="truncate text-sm font-semibold text-slate-800">{{ item.title }}</span>
                    <span v-if="!item.readAt" class="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-label="Belum dibaca"></span>
                  </span>
                  <span class="mt-0.5 block text-xs leading-relaxed text-slate-500">{{ item.message }}</span>
                  <span class="mt-1 block text-[10px] font-medium text-slate-500">{{ relativeTime(item.createdAt) }}</span>
                </span>
              </button>
              <button
                type="button"
                class="mt-0.5 rounded p-1 text-slate-300 hover:text-rose-500 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Hapus notifikasi"
                @click="notificationStore.remove(item.id)"
              >
                <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import StatusMark from './StatusMark.vue'
import { useNotificationStore, type AppNotification } from '../../stores/notifications'
import { useAuthStore } from '../../stores/auth'

const notificationStore = useNotificationStore()
const authStore = useAuthStore()
const router = useRouter()

const isOpen = ref(false)
const rootEl = ref<HTMLElement | null>(null)

const ariaLabel = computed(() =>
  notificationStore.unreadCount > 0
    ? `Notifikasi, ${notificationStore.unreadCount} belum dibaca`
    : 'Notifikasi'
)

const toneMap: Record<string, { icon: 'check' | 'cross' | 'clock'; wrap: string }> = {
  'session-missed': { icon: 'cross', wrap: 'border-rose-100 bg-rose-50 text-rose-600' },
  'attendance-alfa': { icon: 'cross', wrap: 'border-rose-100 bg-rose-50 text-rose-600' },
  'session-ending': { icon: 'clock', wrap: 'border-amber-100 bg-amber-50 text-amber-600' },
  'session-unlocked': { icon: 'clock', wrap: 'border-amber-100 bg-amber-50 text-amber-600' },
  'bill-proof': { icon: 'clock', wrap: 'border-amber-100 bg-amber-50 text-amber-600' },
  'session-submitted': { icon: 'check', wrap: 'border-emerald-100 bg-emerald-50 text-emerald-600' },
  'grade-new': { icon: 'check', wrap: 'border-emerald-100 bg-emerald-50 text-emerald-600' },
  'bill-paid': { icon: 'check', wrap: 'border-emerald-100 bg-emerald-50 text-emerald-600' },
  'bill-rejected': { icon: 'cross', wrap: 'border-rose-100 bg-rose-50 text-rose-600' }
}

const toneOf = (type: string) => toneMap[type] || { icon: 'clock' as const, wrap: 'border-line bg-slate-50 text-slate-500' }

const relativeTime = (iso: string) => {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return ''
  const diff = Date.now() - time
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} hari lalu`
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const refresh = () => notificationStore.load()

const toggle = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) await refresh()
}

const openItem = async (item: AppNotification) => {
  if (!item.readAt) await notificationStore.markRead(item.id)
  if (item.link) {
    isOpen.value = false
    router.push(item.link)
  }
}

const markAll = async () => {
  await notificationStore.markAllRead()
}

const handleOutside = (event: MouseEvent) => {
  if (!isOpen.value) return
  if (rootEl.value && !rootEl.value.contains(event.target as Node)) isOpen.value = false
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isOpen.value = false
}

let pollTimer: ReturnType<typeof setInterval> | null = null

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

const startPolling = () => {
  if (pollTimer) return
  notificationStore.load()
  pollTimer = setInterval(() => {
    if (!document.hidden) notificationStore.load()
  }, 60000)
}

onMounted(() => {
  document.addEventListener('mousedown', handleOutside)
  document.addEventListener('keydown', handleKeydown)
  // Hanya panggil API notifikasi bila sudah login. Tanpa ini request 401
  // memicu redirect dan reload berulang sebelum form login tampil.
  if (authStore.isAuthenticated) startPolling()
})

// Ikuti perubahan sesi: mulai polling setelah login, hentikan saat logout.
watch(
  () => authStore.isAuthenticated,
  (isAuthenticated) => {
    if (isAuthenticated) {
      startPolling()
    } else {
      stopPolling()
      isOpen.value = false
      notificationStore.reset()
    }
  }
)

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleOutside)
  document.removeEventListener('keydown', handleKeydown)
  stopPolling()
  notificationStore.reset()
})
</script>
