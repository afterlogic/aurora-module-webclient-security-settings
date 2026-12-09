<script setup lang="ts">
import { ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { t } from '@/commons/i18n/i18n'

import { useSetDeviceCustomNameMutation } from '../../queries/setDeviceCustomName.mutation'

const props = defineProps<{
  deviceId: string
  deviceName: string
  deviceCustomName: string
}>()

const { resolve, reject, registerEnterHandler } = useModalInstance()
const setDeviceCustomNameMutation = useSetDeviceCustomNameMutation()

const customName = ref(props.deviceCustomName)
const inProgress = ref(false)

async function saveCustomName(): Promise<void> {
  if (inProgress.value) {
    return
  }

  inProgress.value = true

  try {
    await setDeviceCustomNameMutation.mutateAsync({
      DeviceId: props.deviceId,
      DeviceCustomName: customName.value,
    })
    resolve(true)
  } catch {
    // error already reported by API wrapper
  } finally {
    inProgress.value = false
  }
}

registerEnterHandler(() => {
  void saveCustomName()
})
</script>

<template>
  <div class="fields">
    <div class="hint">{{ t('TWOFACTORAUTH/HINT_DEVICE_CUSTOM_NAME') }}</div>
    <div class="fieldset">
      <div class="row">
        <span class="label">{{ t('TWOFACTORAUTH/LABEL_DEVICE_UA_NAME') }}</span>
        <span class="value">{{ deviceName }}</span>
      </div>
      <div class="row">
        <span class="label">{{ t('TWOFACTORAUTH/LABEL_DEVICE_CUSTOM_NAME') }}</span>
        <input
          v-model="customName"
          class="value input"
          type="text"
          spellcheck="false"
          maxlength="255"
          @keydown.enter.prevent="saveCustomName"
        />
      </div>
    </div>
    <div class="buttons">
      <span v-if="!inProgress" class="button" @click="saveCustomName">
        {{ t('COREWEBCLIENT/ACTION_SAVE') }}
      </span>
      <span v-else class="button">{{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}</span>
      <span v-if="!inProgress" class="button secondary_button" @click="reject()">
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
