import type { Component } from 'vue'

export interface SecuritySectionDefinition {
  moduleName: string
  component: Component
  visible?: () => boolean
}

export interface IpAllowlistEntry {
  ip: string
  comment: string
}

export interface TwoFactorDevice {
  deviceId: string
  deviceName: string
  deviceCustomName: string
  isCurrentDevice: boolean
  isAuthenticated: boolean
  trustTillDateTime: number
  lastUsageDateTime: number
  deviceExpiresDate: string
  deviceLastUsageDate: string
}

export interface TwoFactorSecurityKey {
  id: number
  keyName: string
}

export interface TwoFactorBootstrapSettings {
  showRecommendationToConfigure: boolean
  mandatoryToConfigure: boolean
  userActivityTimeoutSeconds: number
  allowBackupCodes: boolean
  backupCodesCount: number
  allowSecurityKeys: boolean
  allowAuthenticatorApp: boolean
  authenticatorAppEnabled: boolean
  allowUsedDevices: boolean
  trustDevicesForDays: number
  allowTrustedDevices: boolean
  securityKeys: TwoFactorSecurityKey[]
}

export interface IpAllowListBootstrapSettings {
  currentIp: string
}

export interface ResetPasswordBootstrapSettings {
  recoveryEmail: string
  recoveryEmailConfirmed: boolean
  recoveryAccount: string
}

export interface ChangePasswordBootstrapSettings {
  showInSecuritySettings: boolean
}
