import { useMutation } from '@tanstack/vue-query'

import { postIpAllowListMethod } from '../utils/ipAllowListApi'

export interface AddIpToAllowlistParameters extends Record<string, unknown> {
  IP: string
  Comment: string
}

export function useAddIpToAllowlistMutation() {
  return useMutation({
    mutationFn: async (parameters: AddIpToAllowlistParameters) =>
      postIpAllowListMethod('AddIpToAllowlist', parameters),
  })
}
