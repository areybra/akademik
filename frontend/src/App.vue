<template>
  <div v-if="!route.meta.layout || route.meta.layout !== 'auth'" class="app-viewport-min">
    <AppLayout>
      <router-view v-slot="{ Component, route: currentRoute }">
        <transition name="fade" mode="out-in">
          <div :key="currentRoute.path" class="min-h-full">
            <component :is="Component" />
          </div>
        </transition>
      </router-view>
    </AppLayout>
  </div>
  <div v-else class="app-viewport-min">
    <router-view v-slot="{ Component, route: currentRoute }">
      <transition name="fade" mode="out-in">
        <div :key="currentRoute.path" class="min-h-full">
          <component :is="Component" />
        </div>
      </transition>
    </router-view>
  </div>
  <AlertToast />
  <ConfirmDialog />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppLayout from './components/layout/AppLayout.vue'
import AlertToast from './components/ui/AlertToast.vue'
import ConfirmDialog from './components/ui/ConfirmDialog.vue'

const route = useRoute()
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

* {
  @apply antialiased;
}
</style>

