import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'
import { getUsedDevicesQueryKey } from './getUsedDevices.query'

export function useRemoveDeviceMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (deviceId: string) => postTwoFactorAuthMethod('RemoveDevice', { DeviceId: deviceId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: getUsedDevicesQueryKey() })
    },
  })
}
