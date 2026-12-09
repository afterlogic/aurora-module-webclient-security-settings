import { computed, ref } from 'vue'

import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'
import { getSettingsTabSectionLifecycles } from '@/features/settings/utils/settingsTabSectionLifecycleRegistry'

import { getRegisteredSecuritySections } from '../utils/securitySectionsRegistry'

const SECURITY_SETTINGS_TAB_NAME = 'security'

export function useSecuritySettingsForm() {
  const activeSectionModule = ref<string | null>(null)

  // Reference (legacy) CSecuritySettingsFormView.registerTabSection sorts by
  // `Settings.ModulesOrder`, but keys the sort on `oSection.sModuleName` —
  // a property none of the section view classes (IPAllowList,
  // StandardResetPassword, TwoFactorAuth, ChangePasswordWebclient) ever set.
  // `_.indexOf` on `undefined` is always -1, so every section ties and
  // `_.sortBy`'s stable sort leaves them in registration order — the config
  // array is effectively dead code. Registration order there is each
  // module's directory-scan (alphabetical) init order, so section order
  // here MUST follow `registerSecuritySections()`'s registration order
  // as-is (alphabetical by moduleName — see that function), not the
  // ModulesOrder bootstrap setting, or it'll disagree with what legacy
  // actually renders.
  const visibleSections = computed(() =>
    getRegisteredSecuritySections().filter((section) => {
      if (activeSectionModule.value == null) {
        return true
      }

      return section.moduleName === activeSectionModule.value
    }),
  )

  const showContainerHeading = computed(() => activeSectionModule.value == null)

  function setActiveSection(moduleName: string | null): void {
    activeSectionModule.value = moduleName
  }

  function onShow(): void {
    activeSectionModule.value = null
    getSettingsTabSectionLifecycles(SECURITY_SETTINGS_TAB_NAME).forEach((section) =>
      section.onShow?.(),
    )
  }

  useSettingsTabLifecycle(SECURITY_SETTINGS_TAB_NAME, {
    onShow,
  })

  return {
    visibleSections,
    showContainerHeading,
    activeSectionModule,
    setActiveSection,
    onShow,
  }
}
