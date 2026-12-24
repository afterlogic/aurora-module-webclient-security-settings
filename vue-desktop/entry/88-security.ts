import type { DesktopModule } from '@/commons/desktopModules'
import { redirectVerifySecurityKeyToBackendIfNeeded } from '@/features/security/utils/verifySecurityKeyRedirect'

export default {
  redirectBeforeBootstrap: redirectVerifySecurityKeyToBackendIfNeeded,
} satisfies DesktopModule
