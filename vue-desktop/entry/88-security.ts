import type { DesktopModule } from '@/commons/desktopModules'
import { registerSecuritySettingsTabs } from '@/features/security/registerSettingsTabs'
import { redirectVerifySecurityKeyToBackendIfNeeded } from '@/features/security/utils/verifySecurityKeyRedirect'

export default {
  settingsTabs: { order: 140, register: registerSecuritySettingsTabs },
  redirectBeforeBootstrap: redirectVerifySecurityKeyToBackendIfNeeded,
} satisfies DesktopModule
