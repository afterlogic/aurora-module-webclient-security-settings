import { useModal } from '@/commons/composables/useModal'

import ChangePasswordPopup from '../components/modals/ChangePasswordPopup.vue'

export function useChangePasswordSettings() {
  const modal = useModal()

  async function openChangePasswordPopup(): Promise<void> {
    try {
      await modal.openModal(ChangePasswordPopup).promise
    } catch {
      // dismissed
    }
  }

  return {
    openChangePasswordPopup,
  }
}
