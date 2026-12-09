<script setup lang="ts">
import { ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { showError } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'

import { useVerifyPasswordMutation } from '../../queries/verifyPassword.mutation'

const { resolve, reject, registerEnterHandler } = useModalInstance()
const verifyPasswordMutation = useVerifyPasswordMutation()

const password = ref('')
const inProgress = ref(false)

async function verifyPassword(): Promise<void> {
  if (inProgress.value) {
    return
  }

  inProgress.value = true

  try {
    const result = await verifyPasswordMutation.mutateAsync({ Password: password.value })

    if (result?.UserToken) {
      resolve({ password: password.value, userToken: result.UserToken })
      return
    }

    showError(t('TWOFACTORAUTH/ERROR_WRONG_PASSWORD'))
  } catch {
    showError(t('TWOFACTORAUTH/ERROR_WRONG_PASSWORD'))
  } finally {
    inProgress.value = false
  }
}

registerEnterHandler(() => {
  void verifyPassword()
})
</script>

<template>
  <div class="fields">
    <div class="hint">{{ t('TWOFACTORAUTH/HINT_ABOUT_CONFIRMATION') }}</div>
    <div class="fieldset">
      <div class="row">
        <label class="label" for="two-factor-confirm-password">
          {{ t('COREWEBCLIENT/LABEL_PASSWORD') }}
        </label>
        <input
          id="two-factor-confirm-password"
          v-model="password"
          class="value input"
          type="password"
          autocomplete="new-password"
          spellcheck="false"
          maxlength="255"
          autofocus
          @keydown.enter.stop.prevent="verifyPassword"
        />
      </div>
    </div>
    <div class="buttons">
      <span
        v-if="!inProgress"
        class="button"
        :class="{ disabled: password.trim() === '' }"
        @click="verifyPassword"
      >
        {{ t('TWOFACTORAUTH/ACTION_VERIFY_PASSWORD') }}
      </span>
      <span v-else class="button">{{ t('TWOFACTORAUTH/ACTION_VERIFY_PASSWORD_IN_PROGRESS') }}</span>
      <span class="button secondary_button" @click="reject()">
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
