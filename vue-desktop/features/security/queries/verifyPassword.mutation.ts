import { useMutation } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'

export interface VerifyPasswordParameters extends Record<string, unknown> {
  Password: string
}

export interface VerifyPasswordResult {
  UserToken: string
}

export function useVerifyPasswordMutation() {
  return useMutation({
    mutationFn: async (parameters: VerifyPasswordParameters) => {
      return postTwoFactorAuthMethod('VerifyPassword', parameters) as Promise<VerifyPasswordResult>
    },
  })
}
