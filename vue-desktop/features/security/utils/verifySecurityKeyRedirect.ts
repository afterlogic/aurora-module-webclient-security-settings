import { getLegacyAppBaseUrl, isIntegratedDesktop, isViteDevServer } from '@/commons/config/api'
import { getRequestParam } from '@/commons/utils/url'

/**
 * Vite `define` defaults `VITE_API_PATH` to `/`, but PHP lives under `/aurora-corporate-8/`
 * (same as `WEBCLIENT_BACKEND_PATH` in vite.config / oauthCallback).
 */
const DEV_LEGACY_WEBCLIENT_PATH = '/aurora-corporate-8/'

function getVerifySecurityKeyRedirectBase(): string {
  if (isViteDevServer()) {
    const origin =
      import.meta.env.VITE_WEBCLIENT_BACKEND_ORIGIN ||
      import.meta.env.VITE_OAUTH_BACKEND_ORIGIN ||
      'http://localhost:8081'

    return new URL(DEV_LEGACY_WEBCLIENT_PATH, `${String(origin).replace(/\/$/, '')}/`).href
  }

  const base = getLegacyAppBaseUrl()
  return base.endsWith('/') ? base : `${base}/`
}

/**
 * Mobile WebAuthn verification (`?verify-security-key&login=…&password=…&package_name=…`)
 * is a standalone PHP page (`TwoFactorAuth::EntryVerifySecurityKey`), not part of the Vue SPA.
 *
 * Redirect to the legacy webclient root (API_PATH / {@link getLegacyAppBaseUrl};
 * in Vite DEV — same PHP folder as oauth backend redirects).
 */
export function redirectVerifySecurityKeyToBackendIfNeeded(): boolean {
  if (isIntegratedDesktop || getRequestParam('verify-security-key') === null) {
    return false
  }

  const backendUrl = new URL(getVerifySecurityKeyRedirectBase())
  backendUrl.search = window.location.search

  window.location.href = backendUrl.toString()

  return true
}
