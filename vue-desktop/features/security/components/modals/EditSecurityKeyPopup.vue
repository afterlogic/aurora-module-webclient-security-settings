<script setup lang="ts">
import { ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { showError } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'

import { useUpdateSecurityKeyNameMutation } from '@/features/login/queries/updateSecurityKeyName.mutation'

const props = defineProps<{
  keyId: number
  keyName: string
  password: string
}>()

const { resolve, reject, registerEnterHandler } = useModalInstance()
const updateSecurityKeyNameMutation = useUpdateSecurityKeyNameMutation()

const name = ref(props.keyName)
const inProgress = ref(false)

async function save(): Promise<void> {
  const trimmed = name.value.trim()

  if (trimmed === '' || inProgress.value) {
    return
  }

  inProgress.value = true

  try {
    await updateSecurityKeyNameMutation.mutateAsync({
      Password: props.password,
      KeyId: props.keyId,
      NewName: trimmed,
    })
    resolve({ keyName: trimmed })
  } catch {
    showError(t('TWOFACTORAUTH/ERROR_SETUP_SECRET_KEY_NAME'))
  } finally {
    inProgress.value = false
  }
}

registerEnterHandler(() => {
  void save()
})
</script>

<template>
  <div class="popup popup_edit_security_key visible">
    <div class="mask" @click="reject()"></div>
    <div class="popup_panel">
      <span class="close" @click="reject()"></span>
      <div class="fields">
        <h1>{{ t('TWOFACTORAUTH/HEADING_SECURITY_KEY_NAME') }}</h1>
        <div class="fieldset">
          <div class="row hint">
            {{ t('TWOFACTORAUTH/HINT_SECURITY_KEY_NAME') }}
          </div>
          <input v-model="name" class="input" type="text" @keydown.enter.prevent="save" />
          <div class="buttons">
            <button
              v-show="!inProgress"
              type="button"
              class="button"
              :disabled="name.trim() === ''"
              @click="save"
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
