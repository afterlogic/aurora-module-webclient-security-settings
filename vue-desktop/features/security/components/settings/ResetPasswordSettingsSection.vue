<script setup lang="ts">
import { onMounted } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { useResetPasswordSettingsForm } from '../../composables/useResetPasswordSettingsForm'

defineProps<{
  embedded?: boolean
}>()

const { recoveryEmail, recoveryEmailInfo, setRecoveryEmail, onShow } = useResetPasswordSettingsForm()

onMounted(() => {
  onShow()
})
</script>

<template>
  <div class="panel_reset_password">
    <div v-if="!embedded" class="panel_top">
      <h2 class="settings_heading">{{ t('STANDARDRESETPASSWORD/HEADING_SETTINGS_TAB') }}</h2>
    </div>

    <div class="panel_center">
      <div class="fields">
        <div class="fieldset">
          <div v-if="embedded" class="row">
            <b class="value">{{ t('STANDARDRESETPASSWORD/HEADING_SETTINGS_TAB') }}</b>
          </div>
          <div class="row hint">
            <span class="value" v-html="recoveryEmailInfo"></span>
          </div>
          <div class="buttons" style="text-align: left">
            <span v-if="!recoveryEmail" class="button" @click="setRecoveryEmail">
              <span>{{ t('STANDARDRESETPASSWORD/ACTION_SET_RECOVERY_EMAIL') }}</span>
            </span>
            <span v-else class="button" @click="setRecoveryEmail">
              <span>{{ t('STANDARDRESETPASSWORD/ACTION_CHANGE_RECOVERY_EMAIL') }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
