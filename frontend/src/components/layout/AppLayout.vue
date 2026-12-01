<template>
  <div class="flex app-viewport bg-canvas overflow-hidden">
    <!-- Overlay for mobile -->
    <div v-if="isMobileMenuOpen" class="fixed inset-0 bg-black/50 z-40 lg:hidden" aria-hidden="true" @click="closeMobileMenu()"></div>
    
    <!-- Sidebar -->
    <aside
      id="app-sidebar"
      :inert="isMobile && !isMobileMenuOpen"
      class="w-64 flex flex-col h-full bg-sidebar border-r border-sidebar-border z-50 transition-all duration-300 fixed lg:static inset-y-0 left-0 overflow-hidden"
      :class="[
        isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
      aria-label="Navigasi utama"
    >
      <!-- Logo Section -->
      <div
        class="h-14 sm:h-16 flex items-center gap-2 border-b border-sidebar-border px-4 sm:px-6"
        :class="isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''"
      >
        <div class="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center border border-sidebar-border shadow-sm shrink-0">
          <img src="../../assets/logo-nj.jpg" alt="SMK Nurul Jadid" class="w-full h-full object-cover" />
        </div>
        <span
          class="text-sm font-bold tracking-tight text-sidebar-ink uppercase"
          :class="isSidebarCollapsed ? 'lg:hidden' : ''"
        >
          Akademik <span class="text-sidebar-accent">SMK</span>
        </span>
        <button
          ref="closeButtonRef"
          type="button"
          class="ml-auto p-3 text-sidebar-muted hover:text-sidebar-ink hover:bg-sidebar-hover rounded-lg lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Tutup menu navigasi"
          @click="closeMobileMenu()"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <template v-for="(group, groupIndex) in navigationItems" :key="group.category">
          <div
            v-if="isSidebarCollapsed && groupIndex > 0"
            class="hidden lg:block h-px bg-sidebar-border mx-2 my-2"
            aria-hidden="true"
          ></div>
          <h2
            class="px-3 py-2 text-[10px] font-bold text-sidebar-muted uppercase tracking-wider mb-1"
            :class="isSidebarCollapsed ? 'lg:hidden' : ''"
          >
            {{ group.category }}
          </h2>
          <RouterLink
            v-for="item in group.items"
            :key="item.path"
            :to="item.path"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :class="[
              isActive(item.path)
                ? 'bg-sidebar-active text-sidebar-active-ink'
                : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-ink',
              isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''
            ]"
            :title="isSidebarCollapsed ? item.label : undefined"
            :aria-label="item.label"
            :aria-current="isActive(item.path) ? 'page' : undefined"
            @click="closeMobileMenu(false)"
          >
            <div class="w-5 h-5 shrink-0" v-html="item.icon"></div>
            <span :class="isSidebarCollapsed ? 'lg:hidden' : ''">{{ item.label }}</span>
          </RouterLink>
        </template>
      </nav>

      <!-- User Profile (Bottom) -->
      <div class="p-4 border-t border-sidebar-border bg-sidebar-footer">
        <div
          class="flex items-center gap-3 mb-4"
          :class="isSidebarCollapsed ? 'lg:justify-center' : ''"
        >
          <img
            v-if="authStore.user?.avatar"
            :src="authStore.user.avatar"
            alt=""
            class="w-9 h-9 shrink-0 rounded-full object-cover border border-sidebar-border"
          />
          <div
            v-else
            class="w-9 h-9 shrink-0 rounded-full border border-sidebar-border bg-sidebar-active text-sidebar-active-ink flex items-center justify-center text-xs font-bold"
            aria-hidden="true"
          >
            {{ userInitials }}
          </div>
          <div class="min-w-0" :class="isSidebarCollapsed ? 'lg:hidden' : ''">
            <p class="text-xs font-semibold text-sidebar-ink truncate">{{ authStore.user?.name }}</p>
            <p class="text-[10px] font-medium text-sidebar-muted uppercase tracking-wider">{{ userRolesLabel }}</p>
          </div>
        </div>
        <button 
          @click="handleLogout"
          class="w-full h-10 flex items-center justify-center gap-2 px-3 text-xs font-semibold text-sidebar-muted hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :title="isSidebarCollapsed ? 'Keluar' : undefined"
          aria-label="Keluar"
        >
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span :class="isSidebarCollapsed ? 'lg:hidden' : ''">Keluar</span>
        </button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top Bar -->
      <header class="h-14 sm:h-16 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 bg-panel border-b border-line shrink-0">
        <div class="flex items-center gap-4 min-w-0">
          <button
            @click="toggleSidebar"
            class="hidden lg:inline-flex p-3 shrink-0 text-slate-500 hover:bg-slate-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="isSidebarCollapsed ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'"
            :aria-expanded="!isSidebarCollapsed"
            :title="isSidebarCollapsed ? 'Tampilkan sidebar (Ctrl+B)' : 'Sembunyikan sidebar (Ctrl+B)'"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <rect x="3" y="4" width="18" height="16" rx="2" stroke-width="2" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 4v16" />
            </svg>
          </button>
          <button ref="menuButtonRef" @click="openMobileMenu" :aria-expanded="isMobileMenuOpen" aria-controls="app-sidebar" aria-label="Buka menu navigasi" class="lg:hidden p-2.5 shrink-0 text-slate-500 hover:bg-slate-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
             <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
             </svg>
          </button>
          <span class="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-widest truncate">{{ currentRouteLabel }}</span>
        </div>
        
        <div class="flex items-center gap-4 shrink-0">
          <div class="hidden sm:block h-8 w-px bg-slate-200"></div>
          <ThemeSwitcher />
          <NotificationBell />
        </div>
      </header>

      <!-- Scrollable Content -->
      <div class="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 custom-scrollbar">
        <div class="max-w-6xl mx-auto">
          <slot />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import ThemeSwitcher from '../ui/ThemeSwitcher.vue'
import NotificationBell from '../ui/NotificationBell.vue'
import type { UserRole } from '../../types'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const isMobileMenuOpen = ref(false)
const menuButtonRef = ref<HTMLButtonElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)
const isMobile = ref(false)
let mobileQuery: MediaQueryList | null = null

const syncMobile = () => {
  isMobile.value = mobileQuery?.matches ?? false
  if (!isMobile.value) isMobileMenuOpen.value = false
}

const openMobileMenu = () => {
  isMobileMenuOpen.value = true
  nextTick(() => closeButtonRef.value?.focus())
}

const closeMobileMenu = (restoreFocus = true) => {
  if (!isMobileMenuOpen.value) return
  isMobileMenuOpen.value = false
  if (restoreFocus) nextTick(() => menuButtonRef.value?.focus())
}

const SIDEBAR_STORAGE_KEY = 'sidebar-collapsed'
const isSidebarCollapsed = ref(localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1')

watch(isSidebarCollapsed, (collapsed) => {
  localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0')
})

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isMobileMenuOpen.value) {
    event.preventDefault()
    closeMobileMenu()
    return
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
    event.preventDefault()
    toggleSidebar()
  }
}

onMounted(() => {
  mobileQuery = window.matchMedia('(max-width: 1023px)')
  syncMobile()
  mobileQuery.addEventListener('change', syncMobile)
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  mobileQuery?.removeEventListener('change', syncMobile)
  window.removeEventListener('keydown', handleKeydown)
})

watch(() => route.path, () => {
  closeMobileMenu(false)
})

const ALL_ROLES = ['admin', 'supervisor', 'guru_mapel', 'wali_kelas', 'kepala_tu', 'staff_tu', 'guru', 'orang_tua']

const navigationConfig = [
  {
    category: 'Navigasi Utama',
    items: [
      { 
        label: 'Dashboard', 
        path: '/dashboard', 
        roles: ALL_ROLES,
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>'
      },
      {
        label: 'Pengaturan',
        path: '/settings',
        roles: ['admin'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>'
      },
    ]
  },
  {
    category: 'Data Master',
    items: [
      { 
        label: 'Siswa', 
        path: '/students', 
        roles: ['admin', 'supervisor', 'kepala_tu', 'staff_tu', 'wali_kelas'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>'
      },
      { 
        label: 'Kelas', 
        path: '/classes', 
        roles: ['admin', 'supervisor', 'kepala_tu', 'staff_tu', 'wali_kelas'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>'
      },
      { 
        label: 'Guru', 
        path: '/teachers', 
        roles: ['admin', 'supervisor', 'kepala_tu', 'staff_tu'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>'
      },
    ]
  },
  {
    category: 'Akademik',
    items: [
      { 
        label: 'Jadwal', 
        path: '/schedule', 
        roles: ALL_ROLES,
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>'
      },
      {
        label: 'Mengajar',
        monitorLabel: 'Monitoring Mengajar',
        path: '/teaching',
        roles: ['admin', 'supervisor', 'guru', 'guru_mapel', 'wali_kelas'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422A12.083 12.083 0 0121 17.5M12 14v7m-6.16-10.922A12.083 12.083 0 003 17.5" /></svg>'
      },
      { 
        label: 'Absensi', 
        path: '/attendance', 
        roles: ['admin', 'supervisor', 'kepala_tu', 'staff_tu'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>'
      },
      { 
        label: 'Nilai', 
        path: '/grades', 
        roles: ['admin', 'supervisor', 'kepala_tu', 'staff_tu'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>'
      },
      {
        label: 'Laporan Absensi',
        path: '/attendance',
        roles: ['orang_tua'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>'
      },
      {
        label: 'Laporan Nilai',
        path: '/grades',
        roles: ['orang_tua'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>'
      },
    ]
  },
  {
    category: 'Kegiatan Ekskul',
    items: [
      {
        label: 'Ekskul',
        path: '/ekskul',
        roles: ['admin', 'supervisor', 'guru', 'wali_kelas', 'orang_tua'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>'
      },
      {
        label: 'Prestasi',
        path: '/prestasi',
        roles: ['admin', 'supervisor', 'guru', 'wali_kelas', 'orang_tua'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5v10a2 2 0 002 2h10a2 2 0 002-2V5m-2 0l3-3m-3 3l3 3" /></svg>'
      },
    ]
  },
  {
    category: 'Keuangan',
    items: [
      {
        label: 'Tagihan',
        path: '/billing',
        roles: ['admin', 'supervisor', 'kepala_tu', 'staff_tu', 'wali_kelas', 'orang_tua'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 10c-4.418 0-8-1.79-8-4V8c0-2.21 3.582-4 8-4s8 1.79 8 4v6c0 2.21-3.582 4-8 4z" /></svg>'  },
    ]
  },
  {
    category: 'Akun',
    items: [
      {
        label: 'Manajemen Akun',
        path: '/accounts',
        roles: ['admin'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 8l2 2-2 2" /></svg>'
      },
      {
        label: 'Profil',
        path: '/profile',
        roles: ['orang_tua'],
        icon: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>'
      },
    ]
  }
]

const isMonitoring = computed(() =>
  authStore.hasAnyRole(['admin', 'supervisor'] as UserRole[])
)

const navigationItems = computed(() => {
  const userRoles = authStore.user?.roles || (authStore.user?.role ? [authStore.user.role] : [])
  return navigationConfig
    .map(group => ({
      category: group.category,
      items: group.items
        .filter(item => (item.roles as UserRole[]).some((r) => userRoles.includes(r)))
        .map(item => ({
          ...item,
          label: isMonitoring.value && 'monitorLabel' in item ? item.monitorLabel : item.label
        }))
    }))
    .filter(group => group.items.length > 0)
})

const userRolesLabel = computed(() => {
  const userRoles = authStore.user?.roles || (authStore.user?.role ? [authStore.user.role] : [])
  return userRoles.join(', ')
})

const userInitials = computed(() => {
  const name = authStore.user?.name?.trim() || ''
  if (!name) return '?'
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
})

const currentRouteLabel = computed(() => {
  for (const group of navigationItems.value) {
    const item = group.items.find(i => i.path === route.path)
    if (item) return item.label
  }
  return 'Halaman'
})

const isActive = (path: string) => {
  return route.path === path
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
