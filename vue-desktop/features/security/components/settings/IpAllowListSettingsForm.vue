<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'
import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'

import IpAllowListSettingsSection from './IpAllowListSettingsSection.vue'
import { useIpAllowListSettingsForm } from '../../composables/useIpAllowListSettingsForm'

const IP_ALLOW_LIST_TAB_NAME = 'ip-allow-list'
const { onShow } = useIpAllowListSettingsForm()

useSettingsTabLifecycle(IP_ALLOW_LIST_TAB_NAME, {
  onShow,
})
</script>

<template>
  <IpAllowListSettingsSection />
</template>
