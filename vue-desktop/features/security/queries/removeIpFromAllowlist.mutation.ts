import { useMutation } from '@tanstack/vue-query'

import { postIpAllowListMethod } from '../utils/ipAllowListApi'

export interface RemoveIpFromAllowlistParameters extends Record<string, unknown> {
  IP: string
}

export function useRemoveIpFromAllowlistMutation() {
  return useMutation({
    mutationFn: async (parameters: RemoveIpFromAllowlistParameters) =>
      postIpAllowListMethod('RemoveIpFromAllowlist', parameters),
  })
}
