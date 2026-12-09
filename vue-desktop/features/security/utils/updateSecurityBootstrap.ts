import { patchAppDataSection } from '@/commons/utils/storages/storages'

import type { TwoFactorSecurityKey } from '../types/securitySettings'

export function updateTwoFactorAuthenticatorInBootstrap(enabled: boolean): void {
  patchAppDataSection('TwoFactorAuth', { AuthenticatorAppEnabled: enabled })
}

export function updateTwoFactorBackupCodesCountInBootstrap(count: number): void {
  patchAppDataSection('TwoFactorAuth', { BackupCodesCount: count })
}

export function updateTwoFactorShowRecommendationInBootstrap(show: boolean): void {
  patchAppDataSection('TwoFactorAuth', { ShowRecommendationToConfigure: show })
}

export function updateTwoFactorSecurityKeysInBootstrap(keys: TwoFactorSecurityKey[]): void {
  patchAppDataSection('TwoFactorAuth', {
    WebAuthKeysInfo: keys.map((key) => [key.id, key.keyName]),
  })
}

export function updateResetPasswordBootstrapSettings(
  recoveryEmail: string,
  recoveryAccount: string,
  recoveryEmailConfirmed: boolean,
): void {
  patchAppDataSection('StandardResetPassword', {
    RecoveryEmail: recoveryEmail,
    RecoveryAccount: recoveryAccount,
    RecoveryEmailConfirmed: recoveryEmailConfirmed,
  })
}
