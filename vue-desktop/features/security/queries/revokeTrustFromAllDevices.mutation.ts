import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'
import { getUsedDevicesQueryKey } from './getUsedDevices.query'

export function useRevokeTrustFromAllDevicesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => postTwoFactorAuthMethod('RevokeTrustFromAllDevices', {}),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: getUsedDevicesQueryKey() })
    },
  })
}
