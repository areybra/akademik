import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useApi } from '../composables/useApi'

export interface AppNotification {
  id: string
  type: string
  title: string
  message: string
  link: string | null
  readAt: string | null
  createdAt: string
}

export const useNotificationStore = defineStore('notifications', () => {
  const items = ref<AppNotification[]>([])
  const unreadCount = ref(0)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const { fetchWithAuth } = useApi()

  const hasUnread = computed(() => unreadCount.value > 0)

  const load = async (limit = 30) => {
    // Jangan memanggil API tanpa token: 401 memicu redirect dan reload berulang.
    if (!localStorage.getItem('token')) {
      items.value = []
      unreadCount.value = 0
      error.value = null
      loading.value = false
      return
    }
    loading.value = true
    const { data, error: requestError } = await fetchWithAuth(`/notifications?limit=${limit}`)
    loading.value = false
    if (requestError || !data) {
      error.value = requestError || 'Gagal memuat notifikasi'
      return
    }
    error.value = null
    items.value = Array.isArray(data.items) ? data.items : []
    unreadCount.value = Number(data.unreadCount) || 0
  }

  const markRead = async (id: string) => {
    const target = items.value.find((item) => item.id === id)
    if (target && !target.readAt) {
      target.readAt = new Date().toISOString()
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    }
    await fetchWithAuth(`/notifications/${id}/read`, { method: 'POST' })
  }

  const markAllRead = async () => {
    const now = new Date().toISOString()
    for (const item of items.value) {
      if (!item.readAt) item.readAt = now
    }
    unreadCount.value = 0
    await fetchWithAuth('/notifications/read-all', { method: 'POST' })
  }

  const remove = async (id: string) => {
    const target = items.value.find((item) => item.id === id)
    items.value = items.value.filter((item) => item.id !== id)
    if (target && !target.readAt) unreadCount.value = Math.max(0, unreadCount.value - 1)
    await fetchWithAuth(`/notifications/${id}`, { method: 'DELETE' })
  }

  const reset = () => {
    items.value = []
    unreadCount.value = 0
    error.value = null
  }

  return { items, unreadCount, loading, error, hasUnread, load, markRead, markAllRead, remove, reset }
})
