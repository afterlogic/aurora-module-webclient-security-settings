<script setup lang="ts">
import { onMounted } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { useChangePasswordSettings } from '../../composables/useChangePasswordSettings'

const { openChangePasswordPopup } = useChangePasswordSettings()

onMounted(() => {
  // no-op lifecycle hook for section parity
})
</script>

<template>
  <div class="panel_change_password">
    <div class="panel_center">
      <div class="fields">
        <div class="fieldset">
          <div class="row">
            <b class="value">{{ t('CHANGEPASSWORDWEBCLIENT/HEADING_SETTINGS_TAB') }}</b>
          </div>
          <div class="row hint">
            <span class="value">{{ t('CHANGEPASSWORDWEBCLIENT/HINT_CHANGE_PASSWORD') }}</span>
          </div>
          <div class="buttons" style="text-align: left">
            <span class="button" @click="openChangePasswordPopup">
              <span>{{ t('COREWEBCLIENT/ACTION_CHANGE_PASSWORD') }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
