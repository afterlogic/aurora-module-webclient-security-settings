import { useMutation } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'

export interface UpdateTwoFactorSettingsParameters extends Record<string, unknown> {
  ShowRecommendationToConfigure?: boolean
}

export function useUpdateTwoFactorSettingsMutation() {
  return useMutation({
    mutationFn: async (parameters: UpdateTwoFactorSettingsParameters) => {
      return postTwoFactorAuthMethod('UpdateSettings', parameters)
    },
  })
}
