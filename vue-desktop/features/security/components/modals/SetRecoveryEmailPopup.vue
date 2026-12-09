<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { showError } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { isCorrectEmail } from '@/commons/utils/addressUtils'
import { updateResetPasswordBootstrapSettings } from '@/features/security/utils/updateSecurityBootstrap'

import { getUserPublicId } from '@/commons/utils/user'

import { useUpdateResetPasswordSettingsMutation } from '../../queries/updateResetPasswordSettings.mutation'

const props = defineProps<{
  currentRecoveryEmail?: string
}>()

const currentUserPublicId = getUserPublicId()

const { resolve, reject, registerEnterHandler } = useModalInstance()
const updateResetPasswordSettingsMutation = useUpdateResetPasswordSettingsMutation()

const recoveryEmail = ref('')
const recoveryEmailInputRef = ref<HTMLInputElement | null>(null)
const password = ref('')
const inProgress = ref(false)

const updateMode = computed(() => (props.currentRecoveryEmail ?? '').trim() !== '')

const recoveryEmailInfo = computed(() => {
  if (!updateMode.value) {
    return ''
  }

  return t('STANDARDRESETPASSWORD/INFO_YOUR_CURRENT_RECOVERY_EMAIL', {
    EMAIL: props.currentRecoveryEmail ?? '',
  })
})

const headingKey = computed(() =>
  updateMode.value
    ? 'STANDARDRESETPASSWORD/HEADING_UPDATE_RECOVERY_EMAIL'
    : 'STANDARDRESETPASSWORD/HEADING_SET_RECOVERY_EMAIL',
)

const emailLabelKey = computed(() =>
  updateMode.value
    ? 'STANDARDRESETPASSWORD/LABEL_NEW_RECOVERY_EMAIL'
    : 'STANDARDRESETPASSWORD/LABEL_RECOVERY_EMAIL',
)

async function save(): Promise<void> {
  if (inProgress.value) {
    return
  }

  const trimmedEmail = recoveryEmail.value.trim()
  const trimmedPassword = password.value.trim()

  if (trimmedEmail !== '' && !isCorrectEmail(trimmedEmail)) {
    showError(t('STANDARDRESETPASSWORD/ERROR_INCORRECT_EMAIL'))
    recoveryEmailInputRef.value?.focus()
    return
  }

  if (trimmedPassword === '') {
    showError(t('STANDARDRESETPASSWORD/ERROR_EMPTY_PASSWORD'))
    return
  }

  inProgress.value = true

  try {
    const result = await updateResetPasswordSettingsMutation.mutateAsync({
      RecoveryEmail: trimmedEmail,
      Password: trimmedPassword,
    })

    const savedRecoveryEmail = result.RecoveryEmail ?? trimmedEmail
    const savedRecoveryAccount = result.RecoveryAccount ?? ''
    const recoveryEmailConfirmed = result.RecoveryEmailConfirmed ?? false

    updateResetPasswordBootstrapSettings(
      savedRecoveryEmail,
      savedRecoveryAccount,
      recoveryEmailConfirmed,
    )

    resolve({
      recoveryEmail: savedRecoveryEmail,
      recoveryAccount: savedRecoveryAccount,
      recoveryEmailConfirmed,
    })
  } catch {
    showError(t('STANDARDRESETPASSWORD/ERROR_SET_RECOVERY_EMAIL'))
  } finally {
    inProgress.value = false
  }
}

registerEnterHandler(() => {
  void save()
})

onMounted(() => {
  recoveryEmailInputRef.value?.focus()
})
</script>

<template>
  <span class="popup_heading">{{ t(headingKey) }}</span>
  <div class="fields">
    <div class="fieldset">
      <div v-if="recoveryEmailInfo" class="row">
        <span>{{ recoveryEmailInfo }}</span>
      </div>
      <div class="row">
        <span class="label">{{ t(emailLabelKey) }}</span>
        <input
          ref="recoveryEmailInputRef"
          v-model="recoveryEmail"
          class="input value"
          type="text"
          spellcheck="false"
          maxlength="255"
          autocomplete="email"
          @keydown.enter.prevent="save"
        />
      </div>
      <div class="row" style="margin: 30px 0 0">
        <h3>
          {{ t('STANDARDRESETPASSWORD/INFO_YOUR_ACCOUNT_PASSWORD') }}
          <template v-if="currentUserPublicId !== ''">
            ({{ currentUserPublicId }})
          </template>
        </h3>
      </div>
      <div class="row">
        <span class="label">{{ t('COREWEBCLIENT/LABEL_PASSWORD') }}</span>
        <!-- fake fields are a workaround for autofill getting the wrong fields -->
        <input style="display: none" type="text" name="fakeusernameremembered" />
        <input style="display: none" type="password" name="fakepasswordremembered" />
        <input
          v-model="password"
          class="input value"
          type="password"
          spellcheck="false"
          maxlength="255"
          autocomplete="current-password"
          @keydown.enter.prevent="save"
        />
      </div>
    </div>
    <div class="buttons">
      <span v-if="!inProgress" class="button" @click="save">
        {{ t('COREWEBCLIENT/ACTION_SAVE') }}
      </span>
      <span v-else class="button">{{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}</span>
      <span v-if="!inProgress" class="button secondary_button" @click="reject()">
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
