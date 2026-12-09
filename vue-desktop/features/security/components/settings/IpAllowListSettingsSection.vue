<script setup lang="ts">
import { onMounted } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { useIpAllowListSettingsForm } from '../../composables/useIpAllowListSettingsForm'

defineProps<{
  embedded?: boolean
}>()

const { ipAllowlist, currentIp, onShow, addIpToAllowlist, askRemoveIp } =
  useIpAllowListSettingsForm()

onMounted(() => {
  onShow()
})
</script>

<template>
  <div class="panel_ip_allow_list">
    <div v-if="!embedded" class="panel_top">
      <h2 class="settings_heading">{{ t('IPALLOWLIST/HEADING_IP_ALLOWLIST') }}</h2>
    </div>

    <div class="panel_center">
      <div class="fields">
        <div class="fieldset">
          <div class="fieldgroup">
            <div class="row">
              <b>{{ t('IPALLOWLIST/HEADING_IP_ALLOWLIST') }}</b>
            </div>

            <div v-if="ipAllowlist.length === 0" class="row hint">
              <span class="value">{{ t('IPALLOWLIST/INFO_EMPTY_ALLOWLIST') }}</span>
            </div>
            <div v-else class="row hint">
              <span class="value">{{ t('IPALLOWLIST/INFO_ALLOWLIST') }}</span>
            </div>

            <div v-if="ipAllowlist.length > 0" class="row folders">
              <div class="folders items_list">
                <div v-for="entry in ipAllowlist" :key="entry.ip" class="item canSelect">
                  <span class="title">
                    <span class="controls">
                      <span
                        class="button delete_device"
                        :title="t('IPALLOWLIST/ACTION_REMOVE_IP')"
                        @click="askRemoveIp(entry.ip)"
                      ></span>
                    </span>
                    <span class="name">
                      <span class="text">
                        <span
                          v-if="entry.ip === currentIp"
                          class="device-active-icon"
                          :title="t('IPALLOWLIST/LABEL_CURRENT_IP')"
                        ></span>
                        <span>{{ entry.ip }}</span>
                        <div v-if="entry.comment" class="text_hint">{{ entry.comment }}</div>
                      </span>
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div class="buttons" style="text-align: left">
              <span class="button" @click="addIpToAllowlist">
                <span>{{ t('IPALLOWLIST/ACTION_ADD_IP') }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
