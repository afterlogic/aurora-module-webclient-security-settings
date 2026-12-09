import { markRaw } from 'vue'

import { isClientModuleAvailable } from '@/commons/utils/settings'
import { isMobileView } from '@/commons/utils/settings'
import { registerSettingsTab } from '@/features/settings/utils/settingsTabsRegistry'

import ChangePasswordSettingsSection from './components/settings/ChangePasswordSettingsSection.vue'
import IpAllowListSettingsForm from './components/settings/IpAllowListSettingsForm.vue'
import IpAllowListSettingsSection from './components/settings/IpAllowListSettingsSection.vue'
import ResetPasswordSettingsForm from './components/settings/ResetPasswordSettingsForm.vue'
import ResetPasswordSettingsSection from './components/settings/ResetPasswordSettingsSection.vue'
import SecuritySettingsForm from './components/settings/SecuritySettingsForm.vue'
import TwoFactorAuthSettingsForm from './components/settings/TwoFactorAuthSettingsForm.vue'
import TwoFactorAuthSettingsSection from './components/settings/TwoFactorAuthSettingsSection.vue'
import { parseChangePasswordBootstrapSettings } from './utils/parseSecuritySettings'
import { registerSecuritySection } from './utils/securitySectionsRegistry'

function isSecurityContainerEnabled(): boolean {
  return isClientModuleAvailable('SecuritySettingsWebclient')
}

/**
 * Registration order here IS render order (see useSecuritySettingsForm.ts —
 * legacy's ModulesOrder-based sort is dead code, so legacy actually renders
 * sections in module registration order). Legacy registers modules by a
 * directory scan of `modules/`, which comes back alphabetical by folder
 * name: ChangePasswordWebclient, IPAllowList, StandardResetPassword,
 * TwoFactorAuth. Keep this block in that exact order.
 */
function registerSecuritySections(): void {
  const changePasswordSettings = parseChangePasswordBootstrapSettings()

  if (
    changePasswordSettings.showInSecuritySettings &&
    isClientModuleAvailable('ChangePasswordWebclient')
  ) {
    registerSecuritySection({
      moduleName: 'ChangePasswordWebclient',
      component: markRaw(ChangePasswordSettingsSection),
    })
  }

  if (isClientModuleAvailable('IPAllowList')) {
    registerSecuritySection({
      moduleName: 'IPAllowList',
      component: markRaw(IpAllowListSettingsSection),
    })
  }

  if (isClientModuleAvailable('StandardResetPassword')) {
    registerSecuritySection({
      moduleName: 'StandardResetPassword',
      component: markRaw(ResetPasswordSettingsSection),
    })
  }

  if (isClientModuleAvailable('TwoFactorAuth')) {
    registerSecuritySection({
      moduleName: 'TwoFactorAuth',
      component: markRaw(TwoFactorAuthSettingsSection),
    })
  }
}

export function registerSecuritySettingsTabs(): void {
  if (isMobileView()) {
    return
  }

  registerSecuritySections()

  if (isSecurityContainerEnabled()) {
    registerSettingsTab({
      name: 'security',
      titleKey: 'SECURITYSETTINGSWEBCLIENT/LABEL_SETTINGS_TAB',
      component: markRaw(SecuritySettingsForm),
    })
    return
  }

  if (isClientModuleAvailable('TwoFactorAuth')) {
    registerSettingsTab({
      name: 'two-factor-auth',
      titleKey: 'TWOFACTORAUTH/LABEL_SETTINGS_TAB',
      component: markRaw(TwoFactorAuthSettingsForm),
    })
  }

  if (isClientModuleAvailable('IPAllowList')) {
    registerSettingsTab({
      name: 'ip-allow-list',
      titleKey: 'IPALLOWLIST/LABEL_SETTINGS_TAB',
      component: markRaw(IpAllowListSettingsForm),
    })
  }

  if (isClientModuleAvailable('StandardResetPassword')) {
    registerSettingsTab({
      name: 'reset-password',
      titleKey: 'STANDARDRESETPASSWORD/LABEL_SETTINGS_TAB',
      component: markRaw(ResetPasswordSettingsForm),
    })
  }
}
