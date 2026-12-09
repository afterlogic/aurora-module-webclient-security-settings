import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'
import { getUsedDevicesQueryKey } from './getUsedDevices.query'

export function useLogoutFromDeviceMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (deviceId: string) => postTwoFactorAuthMethod('LogoutFromDevice', { DeviceId: deviceId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: getUsedDevicesQueryKey() })
    },
  })
}
