import { ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'

import AddIpToAllowlistPopup from '../components/modals/AddIpToAllowlistPopup.vue'

import type { IpAllowlistEntry } from '../types/securitySettings'
import { parseIpAllowListBootstrapSettings } from '../utils/parseSecuritySettings'
import { useGetIpAllowlistMutation } from '@/features/security/queries/getIpAllowlist.mutation'
import { useRemoveIpFromAllowlistMutation } from '@/features/security/queries/removeIpFromAllowlist.mutation'

export function useIpAllowListSettingsForm() {
  const modal = useModal()
  const { showReport } = useReportPanel()
  const getAllowlistMutation = useGetIpAllowlistMutation()
  const removeIpMutation = useRemoveIpFromAllowlistMutation()

  const ipAllowlist = ref<IpAllowlistEntry[]>([])
  const currentIp = parseIpAllowListBootstrapSettings().currentIp
  const isLoading = ref(false)

  async function loadAllowlist(): Promise<void> {
    isLoading.value = true

    try {
      ipAllowlist.value = await getAllowlistMutation.mutateAsync()
    } catch {
      ipAllowlist.value = []
    } finally {
      isLoading.value = false
    }
  }

  async function addIpToAllowlist(): Promise<void> {
    const allowedIps = ipAllowlist.value.map((entry) => entry.ip)

    try {
      await modal.openModal(AddIpToAllowlistPopup, {
        allowedIps,
        currentIp,
      }, {
        rootClass: 'popup',
        closeOnBackdropClick: true,
        closeOnEscape: true,
      }).promise
      await loadAllowlist()
    } catch {
      // dismissed
    }
  }

  async function askRemoveIp(ip: string): Promise<void> {
    const isCurrentIp = ip === currentIp && ipAllowlist.value.length > 1
    const message = isCurrentIp
      ? t('IPALLOWLIST/CONFIRM_REMOVE_CURRENT_IP')
      : t('IPALLOWLIST/CONFIRM_REMOVE_IP')

    try {
      await modal.confirm({
        message,
        heading: t('IPALLOWLIST/CONFIRM_HEADING_REMOVE_IP', { IP: ip }),
        okText: t('IPALLOWLIST/ACTION_PROCEED'),
      })

      const result = await removeIpMutation.mutateAsync({ IP: ip })
      await loadAllowlist()

      if (result === true) {
        showReport(t('IPALLOWLIST/REPORT_REMOVE_IP'))
      }
    } catch {
      // dismissed or API error
    }
  }

  function onShow(): void {
    void loadAllowlist()
  }

  return {
    ipAllowlist,
    currentIp,
    isLoading,
    onShow,
    addIpToAllowlist,
    askRemoveIp,
  }
}
