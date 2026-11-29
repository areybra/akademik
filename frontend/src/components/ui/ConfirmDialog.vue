<template>
  <Modal
    :is-open="confirmStore.isOpen"
    :title="options?.title || 'Konfirmasi'"
    :confirm-text="options?.confirmText || 'Ya, lanjutkan'"
    :cancel-text="options?.cancelText || 'Batal'"
    :confirm-variant="options?.danger ? 'danger' : 'primary'"
    @close="confirmStore.cancel"
    @confirm="confirmStore.confirm"
  >
    <p class="text-sm leading-relaxed text-slate-600 whitespace-pre-line">{{ options?.message }}</p>
  </Modal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Modal from './Modal.vue'
import { useConfirmStore } from '../../stores/confirmStore'

const confirmStore = useConfirmStore()
const options = computed(() => confirmStore.options)
</script>
