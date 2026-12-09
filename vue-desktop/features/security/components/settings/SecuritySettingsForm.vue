<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useSecuritySettingsForm } from '../../composables/useSecuritySettingsForm'

const { visibleSections, showContainerHeading, setActiveSection } = useSecuritySettingsForm()

function handleEnterSubPage(moduleName: string): void {
  setActiveSection(moduleName)
}

function handleBack(): void {
  setActiveSection(null)
}
</script>

<template>
  <div class="security">
    <div v-if="showContainerHeading" class="panel_top">
      <h2 class="settings_heading">{{ t('SECURITYSETTINGSWEBCLIENT/HEADING_SETTINGS_TAB') }}</h2>
    </div>

    <component
      :is="section.component"
      v-for="section in visibleSections"
      :key="section.moduleName"
      embedded
      @back="handleBack"
      @enter-sub-page="handleEnterSubPage(section.moduleName)"
    />
  </div>
</template>

<style lang="less">
@import '@/assets/styles/features/security/two-factor-settings.less';
</style>
