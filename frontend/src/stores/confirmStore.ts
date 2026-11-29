import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ConfirmOptions {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

export const useConfirmStore = defineStore('confirm', () => {
  const isOpen = ref(false)
  const options = ref<ConfirmOptions | null>(null)
  let resolver: ((value: boolean) => void) | null = null

  const settle = (value: boolean) => {
    isOpen.value = false
    const done = resolver
    resolver = null
    if (done) done(value)
  }

  const ask = (next: ConfirmOptions) => {
    if (resolver) settle(false)
    options.value = next
    isOpen.value = true
    return new Promise<boolean>((resolve) => {
      resolver = resolve
    })
  }

  const confirm = () => settle(true)
  const cancel = () => settle(false)

  return { isOpen, options, ask, confirm, cancel }
})
