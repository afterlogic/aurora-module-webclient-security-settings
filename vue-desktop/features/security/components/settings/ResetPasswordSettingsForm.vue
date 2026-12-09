<script setup lang="ts">
import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'

import ResetPasswordSettingsSection from './ResetPasswordSettingsSection.vue'
import { useResetPasswordSettingsForm } from '../../composables/useResetPasswordSettingsForm'

const RESET_PASSWORD_TAB_NAME = 'reset-password'
const { onShow } = useResetPasswordSettingsForm()

useSettingsTabLifecycle(RESET_PASSWORD_TAB_NAME, {
  onShow,
})
</script>

<template>
  <ResetPasswordSettingsSection />
</template>
