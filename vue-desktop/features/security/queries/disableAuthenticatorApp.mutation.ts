import { useMutation } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'

export interface DisableAuthenticatorAppParameters extends Record<string, unknown> {
  Password: string
}

export function useDisableAuthenticatorAppMutation() {
  return useMutation({
    mutationFn: async (parameters: DisableAuthenticatorAppParameters) => {
      return postTwoFactorAuthMethod('DisableAuthenticatorApp', parameters)
    },
  })
}
