<script setup lang="ts">
import { ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { useModalInstance } from '@/commons/composables/useModalInstance'
import { showError, showReport } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { useAddIpToAllowlistMutation } from '@/features/security/queries/addIpToAllowlist.mutation'

const props = defineProps<{
  allowedIps: string[]
  currentIp: string
}>()

const { resolve, reject, registerEnterHandler } = useModalInstance()
const modal = useModal()
const addIpMutation = useAddIpToAllowlistMutation()

const ip = ref('')
const comment = ref('')
const inProgress = ref(false)

async function addIp(): Promise<void> {
  if (ip.value.trim() === '' || inProgress.value) {
    showError(t('IPALLOWLIST/ERROR_IP_EMPTY'))
    return
  }

  inProgress.value = true

  try {
    const result = await addIpMutation.mutateAsync({
      IP: ip.value.trim(),
      Comment: comment.value.trim(),
    })

    if (result === true) {
      showReport(t('IPALLOWLIST/REPORT_ADD_IP'))
      resolve(true)
      return
    }

    showError(t('IPALLOWLIST/ERROR_ADD_IP'))
  } catch {
    showError(t('IPALLOWLIST/ERROR_ADD_IP'))
  } finally {
    inProgress.value = false
  }
}

async function validateAndAddIp(): Promise<void> {
  if (ip.value.trim() === '') {
    showError(t('IPALLOWLIST/ERROR_IP_EMPTY'))
    return
  }

  if (
    ip.value.trim() !== props.currentIp &&
    props.currentIp !== '' &&
    !props.allowedIps.includes(props.currentIp)
  ) {
    try {
      await modal.confirm({
        message: t('IPALLOWLIST/CONFIRM_NOT_CURRENT_IP', { CURRENTIP: props.currentIp }),
        okText: t('IPALLOWLIST/ACTION_PROCEED'),
      })
    } catch {
      return
    }
  }

  await addIp()
}

registerEnterHandler(() => {
  void validateAndAddIp()
})
</script>

<template>
  <span class="popup_heading">{{ t('IPALLOWLIST/HINT_ADD_IP') }}</span>
  <div class="fields">
    <div class="fieldset">
      <div class="row">
        <span class="label">{{ t('IPALLOWLIST/LABEL_IP') }}</span>
        <input v-model="ip" class="input value" type="text" @keydown.enter.prevent="validateAndAddIp" />
      </div>
      <div class="row">
        <span class="label">{{ t('IPALLOWLIST/LABEL_COMMENT') }}</span>
        <input v-model="comment" class="input value" type="text" />
      </div>
    </div>
    <div class="buttons">
      <span v-if="!inProgress" class="button" @click="validateAndAddIp">
        {{ t('COREWEBCLIENT/ACTION_SAVE') }}
      </span>
      <span v-else class="button">{{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}</span>
      <span v-if="!inProgress" class="button secondary_button" @click="reject()">
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
