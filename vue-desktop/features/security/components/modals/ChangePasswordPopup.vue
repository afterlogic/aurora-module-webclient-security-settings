<script setup lang="ts">
import { ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { showError, showReport } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

const { resolve, reject, registerEnterHandler } = useModalInstance()

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const inProgress = ref(false)

async function changePassword(): Promise<void> {
  if (inProgress.value) {
    return
  }

  if (newPassword.value.trim() === '' || newPassword.value !== confirmPassword.value) {
    showError(t('COREWEBCLIENT/ERROR_PASSWORDS_DO_NOT_MATCH'))
    return
  }

  inProgress.value = true

  try {
    const response = await getAjax().post({
      module: 'Mail',
      method: 'ChangePassword',
      parameters: {
        CurrentPassword: currentPassword.value.trim(),
        NewPassword: newPassword.value.trim(),
      },
    })

    if (isFailedApiResult(response.Result)) {
      if (shouldDisplayApiError(response.ErrorCode)) {
        showErrorByCode(response)
      }
      return
    }

    if (response.Result === true) {
      showReport(t('CHANGEPASSWORDWEBCLIENT/REPORT_PASSWORD_CHANGED'))
      resolve(true)
    }
  } catch {
    showError(t('CHANGEPASSWORDWEBCLIENT/ERROR_PASSWORD_NOT_SAVED'))
  } finally {
    inProgress.value = false
  }
}

registerEnterHandler(() => {
  void changePassword()
})
</script>

<template>
  <div class="popup popup_change_password visible">
    <div class="mask" @click="reject()"></div>
    <div class="popup_panel">
      <span class="close" @click="reject()"></span>
      <div class="fields">
        <h1>{{ t('CHANGEPASSWORDWEBCLIENT/HEADING_CHANGE_PASSWORD_POPUP') }}</h1>
        <div class="fieldset">
          <div class="row">
            <span class="label">{{ t('CHANGEPASSWORDWEBCLIENT/LABEL_CURRENT_PASSWORD') }}</span>
            <input v-model="currentPassword" class="input value" type="password" autocomplete="current-password" />
          </div>
          <div class="row">
            <span class="label">{{ t('CHANGEPASSWORDWEBCLIENT/LABEL_NEW_PASSWORD') }}</span>
            <input v-model="newPassword" class="input value" type="password" autocomplete="new-password" />
          </div>
          <div class="row">
            <span class="label">{{ t('CHANGEPASSWORDWEBCLIENT/LABEL_CONFIRM_NEW_PASSWORD') }}</span>
            <input v-model="confirmPassword" class="input value" type="password" autocomplete="new-password" />
          </div>
          <div class="buttons">
            <button
              v-show="!inProgress"
              type="button"
              class="button"
              @click="changePassword"
            >
              {{ t('COREWEBCLIENT/ACTION_SAVE') }}
            </button>
            <button v-show="inProgress" type="button" class="button" disabled>
              {{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}
            </button>
            <button type="button" class="button secondary_button" @click="reject()">
              {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
