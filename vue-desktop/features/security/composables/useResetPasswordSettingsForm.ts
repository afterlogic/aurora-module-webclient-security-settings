import { computed, ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'

import SetRecoveryEmailPopup from '../components/modals/SetRecoveryEmailPopup.vue'
import { parseResetPasswordBootstrapSettings } from '../utils/parseSecuritySettings'
import { updateResetPasswordBootstrapSettings } from '../utils/updateSecurityBootstrap'

export function useResetPasswordSettingsForm() {
  const modal = useModal()
  const bootstrapSettings = parseResetPasswordBootstrapSettings()

  const recoveryEmail = ref(bootstrapSettings.recoveryEmail)
  const recoveryEmailConfirmed = ref(bootstrapSettings.recoveryEmailConfirmed)
  const recoveryAccount = ref(bootstrapSettings.recoveryAccount)

  const recoveryEmailInfo = computed(() => {
    if (recoveryEmail.value === '') {
      return t('STANDARDRESETPASSWORD/INFO_NOT_SET_RECOVERY_EMAIL')
    }

    const langKey = recoveryEmailConfirmed.value
      ? 'STANDARDRESETPASSWORD/INFO_YOU_HAVE_RECOVERY_EMAIL'
      : 'STANDARDRESETPASSWORD/INFO_YOU_HAVE_NOT_CONFIRMED_RECOVERY_EMAIL'

    let text = t(langKey, { EMAIL: recoveryEmail.value })

    if (recoveryAccount.value !== '') {
      text += `<br><br>${t('STANDARDRESETPASSWORD/INFO_CURRENT_RECOVERY_ACCOUNT', {
        ACCOUNT: recoveryAccount.value,
      })}`
    }

    return text
  })

  async function setRecoveryEmail(): Promise<void> {
    try {
      const result = await modal.openModal<{
        recoveryEmail: string
        recoveryAccount: string
        recoveryEmailConfirmed: boolean
      }>(SetRecoveryEmailPopup, {
        currentRecoveryEmail: recoveryEmail.value,
      }, {
        rootClass: 'popup',
        closeOnBackdropClick: true,
        closeOnEscape: true,
      }).promise

      if (!result) {
        return
      }

      recoveryEmail.value = result.recoveryEmail
      recoveryAccount.value = result.recoveryAccount
      recoveryEmailConfirmed.value = result.recoveryEmailConfirmed
      updateResetPasswordBootstrapSettings(
        result.recoveryEmail,
        result.recoveryAccount,
        result.recoveryEmailConfirmed,
      )
    } catch {
      // dismissed
    }
  }

  function onShow(): void {
    const latest = parseResetPasswordBootstrapSettings()
    recoveryEmail.value = latest.recoveryEmail
    recoveryEmailConfirmed.value = latest.recoveryEmailConfirmed
    recoveryAccount.value = latest.recoveryAccount
  }

  return {
    recoveryEmailInfo,
    recoveryEmail,
    setRecoveryEmail,
    onShow,
  }
}
