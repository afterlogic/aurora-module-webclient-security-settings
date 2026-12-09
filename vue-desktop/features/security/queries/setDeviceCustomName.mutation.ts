import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'
import { getUsedDevicesQueryKey } from './getUsedDevices.query'

export function useSetDeviceCustomNameMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (parameters: { DeviceId: string; DeviceCustomName: string }) =>
      postTwoFactorAuthMethod('SetDeviceCustomName', parameters),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: getUsedDevicesQueryKey() })
    },
  })
}
