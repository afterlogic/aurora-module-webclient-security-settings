import { getRawSetting } from '@/commons/utils/settings'

import type {
  ChangePasswordBootstrapSettings,
  IpAllowListBootstrapSettings,
  ResetPasswordBootstrapSettings,
  TwoFactorBootstrapSettings,
  TwoFactorSecurityKey,
} from '../types/securitySettings'

function readSection(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>
  }

  return {}
}

function readBool(value: unknown, defaultValue: boolean): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (value === false || value === 'false' || value === 'False') {
    return false
  }

  return defaultValue
}

function readString(value: unknown, defaultValue = ''): string {
  return typeof value === 'string' ? value : defaultValue
}

function readPositiveInt(value: unknown, defaultValue: number): number {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    return defaultValue
  }

  return Math.trunc(parsed)
}

function parseSecurityKeys(raw: unknown): TwoFactorSecurityKey[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw
    .map((entry): TwoFactorSecurityKey | null => {
      if (!Array.isArray(entry) || entry.length < 2) {
        return null
      }

      const id = typeof entry[0] === 'number' ? entry[0] : Number(entry[0])
      const keyName = typeof entry[1] === 'string' ? entry[1] : ''

      if (!Number.isFinite(id)) {
        return null
      }

      return { id, keyName }
    })
    .filter((entry): entry is TwoFactorSecurityKey => entry != null)
}

export function parseTwoFactorBootstrapSettings(): TwoFactorBootstrapSettings {
  const section = readSection(getRawSetting('TwoFactorAuth'))
  const trustDevicesForDays = readPositiveInt(section.TrustDevicesForDays, 0)

  return {
    showRecommendationToConfigure: readBool(section.ShowRecommendationToConfigure, true),
    mandatoryToConfigure: readBool(section.MandatoryToConfigure, false),
    userActivityTimeoutSeconds: readPositiveInt(section.UserActivityTimeoutSeconds, 30),
    allowBackupCodes: readBool(section.AllowBackupCodes, false),
    backupCodesCount: readPositiveInt(section.BackupCodesCount, 0),
    allowSecurityKeys: readBool(section.AllowSecurityKeys, false),
    allowAuthenticatorApp: readBool(section.AllowAuthenticatorApp, false),
    authenticatorAppEnabled:
      readBool(section.AllowAuthenticatorApp, false) &&
      readBool(section.AuthenticatorAppEnabled, false),
    allowUsedDevices: readBool(section.AllowUsedDevices, false),
    trustDevicesForDays,
    allowTrustedDevices: trustDevicesForDays > 0,
    securityKeys: parseSecurityKeys(section.WebAuthKeysInfo),
  }
}

export function parseIpAllowListBootstrapSettings(): IpAllowListBootstrapSettings {
  const section = readSection(getRawSetting('IPAllowList'))

  return {
    currentIp: readString(section.CurrentIP),
  }
}

export function parseResetPasswordBootstrapSettings(): ResetPasswordBootstrapSettings {
  const section = readSection(getRawSetting('StandardResetPassword'))

  return {
    recoveryEmail: readString(section.RecoveryEmail),
    recoveryEmailConfirmed: readBool(section.RecoveryEmailConfirmed, false),
    recoveryAccount: readString(section.RecoveryAccount),
  }
}

export function parseChangePasswordBootstrapSettings(): ChangePasswordBootstrapSettings {
  const section = readSection(getRawSetting('ChangePasswordWebclient'))

  return {
    showInSecuritySettings: readBool(section.ShowSingleMailChangePasswordInSecuritySettings, false),
  }
}
