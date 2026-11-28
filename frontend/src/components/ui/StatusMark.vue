<template>
  <svg
    :class="sizeClass"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.5"
    aria-hidden="true"
  >
    <path
      v-if="kind === 'check'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M5 13l4 4L19 7"
    />
    <path
      v-else-if="kind === 'cross'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
    <template v-else>
      <circle cx="12" cy="12" r="9" stroke-linecap="round" />
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 7.5V12l3 2" />
    </template>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ kind: 'check' | 'cross' | 'clock'; size?: 'sm' | 'md' }>(),
  { size: 'sm' }
)

const sizeClass = computed(() => (props.size === 'md' ? 'h-4 w-4' : 'h-3 w-3'))
</script>
