import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { postTwoFactorAuthMethod } from '../utils/twoFactorAuthApi'
import type { TwoFactorDevice } from '../types/securitySettings'

interface UsedDeviceApiEntry {
  DeviceId?: string
  DeviceName?: string
  DeviceCustomName?: string
  Authenticated?: boolean
  TrustTillDateTime?: number
  LastUsageDateTime?: number
}

function formatTrustTillDate(timestamp: number): string {
  if (timestamp <= 0) {
    return ''
  }

  return new Date(timestamp * 1000).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatLastUsageDate(timestamp: number): string {
  if (timestamp <= 0) {
    return ''
  }

  return new Date(timestamp * 1000).toLocaleString()
}

function mapUsedDevices(
  raw: unknown,
  currentDeviceId: string,
  allowTrustedDevices: boolean,
): TwoFactorDevice[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw
    .map((entry): TwoFactorDevice | null => {
      if (!entry || typeof entry !== 'object') {
        return null
      }

      const device = entry as UsedDeviceApiEntry
      const deviceId = typeof device.DeviceId === 'string' ? device.DeviceId : ''
      const trustTillDateTime =
        typeof device.TrustTillDateTime === 'number' ? device.TrustTillDateTime : 0
      const lastUsageDateTime =
        typeof device.LastUsageDateTime === 'number' ? device.LastUsageDateTime : 0

      if (deviceId === '') {
        return null
      }

      const trustActive = allowTrustedDevices && trustTillDateTime * 1000 > Date.now()

      return {
        deviceId,
        deviceName: typeof device.DeviceName === 'string' ? device.DeviceName : '',
        deviceCustomName:
          typeof device.DeviceCustomName === 'string' ? device.DeviceCustomName : '',
        isCurrentDevice: deviceId === currentDeviceId,
        isAuthenticated: device.Authenticated === true,
        trustTillDateTime,
        lastUsageDateTime,
        deviceExpiresDate: trustActive ? formatTrustTillDate(trustTillDateTime) : '',
        deviceLastUsageDate: formatLastUsageDate(lastUsageDateTime),
      }
    })
    .filter((entry): entry is TwoFactorDevice => entry != null)
}

export function useGetUsedDevicesQuery(
  enabled: Ref<boolean>,
  currentDeviceId: string,
  allowTrustedDevices: boolean,
) {
  return useQuery({
    queryKey: ['two-factor-auth', 'used-devices'],
    enabled,
    queryFn: async () => {
      const result = await postTwoFactorAuthMethod('GetUsedDevices', {})
      return mapUsedDevices(result, currentDeviceId, allowTrustedDevices)
    },
  })
}

export function getUsedDevicesQueryKey(): string[] {
  return ['two-factor-auth', 'used-devices']
}
