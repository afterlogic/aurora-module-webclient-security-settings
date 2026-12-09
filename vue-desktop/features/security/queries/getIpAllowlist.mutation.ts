import { useMutation } from '@tanstack/vue-query'

import { postIpAllowListMethod } from '../utils/ipAllowListApi'
import type { IpAllowlistEntry } from '../types/securitySettings'

function mapIpAllowlistResult(raw: unknown): IpAllowlistEntry[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return []
  }

  return Object.entries(raw as Record<string, { Comment?: string }>).map(([ip, data]) => ({
    ip,
    comment: typeof data?.Comment === 'string' ? data.Comment : '',
  }))
}

export function useGetIpAllowlistMutation() {
  return useMutation({
    mutationFn: async () => {
      const result = await postIpAllowListMethod('GetIpAllowlist', {})
      return mapIpAllowlistResult(result)
    },
  })
}
