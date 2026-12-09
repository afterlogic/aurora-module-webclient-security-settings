import { useMutation } from '@tanstack/vue-query'

import { postStandardResetPasswordMethod } from '../utils/standardResetPasswordApi'

export interface UpdateResetPasswordSettingsParameters extends Record<string, unknown> {
  RecoveryEmail: string
  Password: string
}

export interface UpdateResetPasswordSettingsResult {
  RecoveryEmail?: string
  RecoveryAccount?: string
  RecoveryEmailConfirmed?: boolean
}

export function useUpdateResetPasswordSettingsMutation() {
  return useMutation({
    mutationFn: async (parameters: UpdateResetPasswordSettingsParameters) =>
      postStandardResetPasswordMethod(
        'UpdateSettings',
        parameters,
      ) as Promise<UpdateResetPasswordSettingsResult>,
  })
}
