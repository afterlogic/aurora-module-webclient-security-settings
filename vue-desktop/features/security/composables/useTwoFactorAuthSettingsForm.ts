import { computed, onUnmounted, reactive, ref, watch } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { useSettingsStore } from '@/commons/store'
import { getErrorByCode } from '@/commons/utils/apiErrors'
import { getStringSetting } from '@/commons/utils/settings'
import { getUserPublicId } from '@/commons/utils/user'
import { useDeleteSecurityKeyMutation } from '@/features/login/queries/deleteSecurityKey.mutation'
import { useRegisterAuthenticatorAppBeginMutation } from '@/features/login/queries/registerAuthenticatorAppBegin.mutation'
import { useRegisterAuthenticatorAppFinishMutation } from '@/features/login/queries/registerAuthenticatorAppFinish.mutation'
import { useRegisterSecurityKeyBeginMutation } from '@/features/login/queries/registerSecurityKeyBegin.mutation'
import { useRegisterSecurityKeyFinishMutation } from '@/features/login/queries/registerSecurityKeyFinish.mutation'
import { useUpdateSecurityKeyNameMutation } from '@/features/login/queries/updateSecurityKeyName.mutation'
import { useShowBackupCodes } from '@/features/login/composables/useShowBackupCodes'
import { generateAuthenticatorQrPngUrl } from '@/features/login/utils/qrCode'
import { arrayBufferToBase64, base64ToArrayBuffer } from '@/features/login/utils/webAuthnConvert'

import ConfirmPasswordPopup from '../components/modals/ConfirmPasswordPopup.vue'
import EditDevicePopup from '../components/modals/EditDevicePopup.vue'
import EditSecurityKeyPopup from '../components/modals/EditSecurityKeyPopup.vue'
import { useDisableAuthenticatorAppMutation } from '../queries/disableAuthenticatorApp.mutation'

import { useGetUsedDevicesQuery } from '../queries/getUsedDevices.query'
import { useUpdateTwoFactorSettingsMutation } from '../queries/updateTwoFactorSettings.mutation'
import type { TwoFactorSecurityKey } from '../types/securitySettings'
import { parseTwoFactorBootstrapSettings } from '../utils/parseSecuritySettings'
import {
  updateTwoFactorAuthenticatorInBootstrap,
  updateTwoFactorBackupCodesCountInBootstrap,
  updateTwoFactorSecurityKeysInBootstrap,
  updateTwoFactorShowRecommendationInBootstrap,
} from '../utils/updateSecurityBootstrap'
import { useLogoutFromDeviceMutation } from '../queries/logoutFromDevice.mutation'
import { useRemoveDeviceMutation } from '../queries/removeDevice.mutation'
import { useRevokeTrustFromAllDevicesMutation } from '../queries/revokeTrustFromAllDevices.mutation'

const securityKeysNotSupported = !(navigator.credentials && navigator.credentials.create)
const isHttps = window.location.protocol === 'https:'

export function useTwoFactorAuthSettingsForm() {
  const settingsStore = useSettingsStore()
  const modal = useModal()
  const { showReport, showError } = useReportPanel()

  const bootstrapSettings = parseTwoFactorBootstrapSettings()
  const currentDeviceId = getStringSetting('CoreWebclient.CurrentDeviceId', '')

  const state = reactive({
    subPage: false,
    showRecommendationToConfigure:
      bootstrapSettings.showRecommendationToConfigure && !bootstrapSettings.mandatoryToConfigure,
    password: '',
    userToken: '',
    hasAuthenticatorApp: bootstrapSettings.authenticatorAppEnabled,
    hasBackupCodes: bootstrapSettings.backupCodesCount > 0,
    backupCodesCount: bootstrapSettings.backupCodesCount,
    securityKeys: [...bootstrapSettings.securityKeys] as TwoFactorSecurityKey[],
    configureAuthenticatorVisible: false,
    authenticatorQrCodeUrl: '',
    authenticatorSecret: '',
    authenticatorCode: '',
    authenticatorSaveInProgress: false,
    authenticatorQrCodeLoading: false,
    createSecurityKeyVisible: false,
    securityKeyName: '',
    securityKeyId: 0,
    securityKeyInProgress: false,
    securityKeySaveInProgress: false,
    securityKeyError: false,
    securityKeyCanceled: false,
  })

  let userActivityTimer: ReturnType<typeof setTimeout> | null = null

  const disableAuthenticatorMutation = useDisableAuthenticatorAppMutation()
  const updateSettingsMutation = useUpdateTwoFactorSettingsMutation()
  const deleteSecurityKeyMutation = useDeleteSecurityKeyMutation()
  const registerAuthenticatorAppBeginMutation = useRegisterAuthenticatorAppBeginMutation()
  const registerAuthenticatorAppFinishMutation = useRegisterAuthenticatorAppFinishMutation()
  const registerSecurityKeyBeginMutation = useRegisterSecurityKeyBeginMutation()
  const registerSecurityKeyFinishMutation = useRegisterSecurityKeyFinishMutation()
  const updateSecurityKeyNameMutation = useUpdateSecurityKeyNameMutation()
  const revokeAllMutation = useRevokeTrustFromAllDevicesMutation()
  const logoutDeviceMutation = useLogoutFromDeviceMutation()
  const removeDeviceMutation = useRemoveDeviceMutation()
  const showBackupCodesPopup = useShowBackupCodes()

  const allowUsedDevicesQueryEnabled = computed(
    () => bootstrapSettings.allowUsedDevices && !state.subPage,
  )
  const { data: devices, refetch: refetchDevices } = useGetUsedDevicesQuery(
    allowUsedDevicesQueryEnabled,
    currentDeviceId,
    bootstrapSettings.allowTrustedDevices,
  )

  const isEnabledTwoFactorAuth = computed(
    () => state.hasAuthenticatorApp || state.securityKeys.length > 0,
  )

  const showSetupOptions = computed(
    () =>
      settingsStore.twoFactorSettings.allowSecurityKeys ||
      settingsStore.twoFactorSettings.allowAuthenticatorApp,
  )

  const allowBackupCodes = computed(
    () =>
      settingsStore.twoFactorSettings.allowBackupCodes &&
      state.subPage &&
      (state.hasAuthenticatorApp || state.securityKeys.length > 0),
  )

  const backupCodesInfoText = computed(() =>
    state.hasBackupCodes
      ? t('TWOFACTORAUTH/INFO_SHOW_BACKUP_CODES', { COUNT: String(state.backupCodesCount) })
      : '',
  )

  const allowUsedDevices = computed(
    () => bootstrapSettings.allowUsedDevices && (devices.value?.length ?? 0) > 0,
  )

  const allowRevokeAll = computed(
    () =>
      bootstrapSettings.allowTrustedDevices &&
      (devices.value?.some((device) => device.deviceExpiresDate !== '') ?? false),
  )

  const canSaveAuthenticator = computed(
    () =>
      state.authenticatorQrCodeUrl !== '' &&
      state.authenticatorSecret !== '' &&
      state.authenticatorCode.trim() !== '',
  )

  function populateSettings(): void {
    const latest = parseTwoFactorBootstrapSettings()
    state.showRecommendationToConfigure =
      latest.showRecommendationToConfigure && !latest.mandatoryToConfigure
    state.hasAuthenticatorApp = latest.authenticatorAppEnabled
    state.hasBackupCodes = latest.backupCodesCount > 0
    state.backupCodesCount = latest.backupCodesCount
    state.securityKeys = [...latest.securityKeys]
  }

  function clearActivityTimer(): void {
    if (userActivityTimer) {
      clearTimeout(userActivityTimer)
      userActivityTimer = null
    }
  }

  function clearAll(): void {
    clearActivityTimer()
    if (showBackupCodesPopup.state.visible) {
      showBackupCodesPopup.close()
    }

    state.subPage = false
    state.password = ''
    state.userToken = ''
    state.configureAuthenticatorVisible = false
    state.createSecurityKeyVisible = false
    state.securityKeyId = 0
    state.securityKeyName = ''
    state.securityKeyInProgress = false
    state.securityKeySaveInProgress = false
    state.securityKeyError = false
    state.securityKeyCanceled = false
    populateSettings()

    if (bootstrapSettings.allowUsedDevices) {
      void refetchDevices()
    }
  }

  function resetActivityTimer(): void {
    clearActivityTimer()
    userActivityTimer = setTimeout(() => {
      clearAll()
    }, bootstrapSettings.userActivityTimeoutSeconds * 1000)
  }

  function onUserActivity(): void {
    if (state.subPage) {
      resetActivityTimer()
    }
  }

  watch(
    () => state.subPage,
    (subPage) => {
      if (subPage) {
        document.body.addEventListener('click', onUserActivity)
        document.body.addEventListener('keyup', onUserActivity)
        resetActivityTimer()
      } else {
        document.body.removeEventListener('click', onUserActivity)
        document.body.removeEventListener('keyup', onUserActivity)
        clearActivityTimer()
      }
    },
  )

  onUnmounted(() => {
    document.body.removeEventListener('click', onUserActivity)
    document.body.removeEventListener('keyup', onUserActivity)
    clearActivityTimer()
  })

  async function confirmPassword(): Promise<void> {
    if (state.userToken) {
      state.subPage = true
      return
    }

    try {
      const result = await modal.openModal<{
        password: string
        userToken: string
      }>(ConfirmPasswordPopup, {}, {
        rootClass: 'popup',
        closeOnBackdropClick: true,
        closeOnEscape: true,
      }).promise

      if (!result) {
        return
      }

      state.password = result.password
      state.userToken = result.userToken
      state.subPage = true
    } catch {
      // dismissed
    }
  }

  async function refuseConfigure(): Promise<void> {
    if (!state.showRecommendationToConfigure) {
      return
    }

    try {
      await updateSettingsMutation.mutateAsync({ ShowRecommendationToConfigure: false })
      state.showRecommendationToConfigure = false
      updateTwoFactorShowRecommendationInBootstrap(false)
      populateSettings()
    } catch {
      // handled by API wrapper
    }
  }

  async function setupAuthenticatorApp(): Promise<void> {
    state.configureAuthenticatorVisible = true
    state.authenticatorQrCodeUrl = ''
    state.authenticatorSecret = ''
    state.authenticatorCode = ''
    state.authenticatorQrCodeLoading = true

    try {
      const response = await registerAuthenticatorAppBeginMutation.mutateAsync({
        UserToken: state.userToken,
      })
      const result = response.Result

      if (result?.Secret && result.QRCodeName) {
        const otpAuthUrl = `otpauth://totp/${result.QRCodeName}?secret=${result.Secret}`
        state.authenticatorQrCodeUrl = generateAuthenticatorQrPngUrl(otpAuthUrl)
        state.authenticatorSecret = result.Secret
        state.authenticatorQrCodeLoading = false
        return
      }

      state.authenticatorQrCodeLoading = false
      showError(
        getErrorByCode(response, t('TWOFACTORAUTH/ERROR_SECRET_GENERATION_FAILED')),
      )
    } catch {
      state.authenticatorQrCodeLoading = false
      showError(t('TWOFACTORAUTH/ERROR_SECRET_GENERATION_FAILED'))
    }
  }

  function closeConfigureAuthenticator(): void {
    state.configureAuthenticatorVisible = false
    state.authenticatorQrCodeUrl = ''
    state.authenticatorSecret = ''
    state.authenticatorCode = ''
    state.authenticatorSaveInProgress = false
    state.authenticatorQrCodeLoading = false
  }

  async function saveAuthenticatorApp(): Promise<void> {
    if (!canSaveAuthenticator.value || state.authenticatorSaveInProgress) {
      return
    }

    state.authenticatorSaveInProgress = true

    try {
      const response = await registerAuthenticatorAppFinishMutation.mutateAsync({
        UserToken: state.userToken,
        Code: state.authenticatorCode.trim(),
        Secret: state.authenticatorSecret,
        NeedReloginAfterSetup: false,
      })

      state.authenticatorSaveInProgress = false

      if (response.Result === true) {
        state.hasAuthenticatorApp = true
        updateTwoFactorAuthenticatorInBootstrap(true)
        closeConfigureAuthenticator()
        await disableShowRecommendation()
        return
      }

      showError(t('TWOFACTORAUTH/ERROR_WRONG_CODE'))
    } catch {
      state.authenticatorSaveInProgress = false
      showError(t('TWOFACTORAUTH/ERROR_WRONG_CODE'))
    }
  }

  async function disableShowRecommendation(): Promise<void> {
    if (!state.showRecommendationToConfigure) {
      return
    }

    state.showRecommendationToConfigure = false

    try {
      await updateSettingsMutation.mutateAsync({ ShowRecommendationToConfigure: false })
      updateTwoFactorShowRecommendationInBootstrap(false)
    } catch {
      // non-critical
    }
  }

  async function askDisableAuthenticatorApp(): Promise<void> {
    try {
      await modal.confirm({
        message: t('TWOFACTORAUTH/CONFIRM_DISABLE_AUTHENTICATOR_APP'),
      })
      await disableAuthenticatorMutation.mutateAsync({ Password: state.password })
      state.hasAuthenticatorApp = false
      updateTwoFactorAuthenticatorInBootstrap(false)
      populateSettings()
    } catch {
      // dismissed or API error
    }
  }

  function showBackupCodes(): void {
    showBackupCodesPopup.open(
      {
        password: state.password,
        hasExistingCodes: state.hasBackupCodes,
        userPublicId: getUserPublicId(),
      },
      {
        onClose: (backupCodesCount) => {
          if (backupCodesCount > 0) {
            state.hasBackupCodes = true
            state.backupCodesCount = backupCodesCount
            updateTwoFactorBackupCodesCountInBootstrap(backupCodesCount)
          }
        },
        showError,
      },
    )
  }

  async function addSecurityKey(): Promise<void> {
    state.createSecurityKeyVisible = true
    await registerSecurityKey()
  }

  async function registerSecurityKey(): Promise<void> {
    if (securityKeysNotSupported) {
      state.securityKeyInProgress = false
      state.securityKeyError = true
      return
    }

    state.securityKeyId = 0
    state.securityKeyName = ''
    state.securityKeyInProgress = true
    state.securityKeyError = false
    state.securityKeyCanceled = false

    try {
      const response = await registerSecurityKeyBeginMutation.mutateAsync({
        Password: state.password,
      })
      const createArgs = response.Result

      if (!createArgs?.publicKey) {
        state.securityKeyInProgress = false
        state.securityKeyError = true
        showError(getErrorByCode(response, t('TWOFACTORAUTH/ERROR_ADD_SECURITY_KEY')))
        return
      }

      const publicKey = { ...createArgs.publicKey }
      publicKey.challenge = base64ToArrayBuffer(publicKey.challenge as unknown as string)

      if (publicKey.user) {
        publicKey.user = {
          ...publicKey.user,
          id: base64ToArrayBuffer(publicKey.user.id as unknown as string),
        }
      }

      const credentials = (await navigator.credentials.create({
        publicKey,
      })) as PublicKeyCredential | null

      const credsResponse = credentials?.response as AuthenticatorAttestationResponse | undefined
      const finishResponse = await registerSecurityKeyFinishMutation.mutateAsync({
        Password: state.password,
        Attestation: {
          attestationObject: credsResponse?.attestationObject
            ? arrayBufferToBase64(credsResponse.attestationObject)
            : null,
          clientDataJSON: credsResponse?.clientDataJSON
            ? arrayBufferToBase64(credsResponse.clientDataJSON)
            : null,
        },
      })

      const keyId = typeof finishResponse.Result === 'number' ? finishResponse.Result : null
      state.securityKeyInProgress = false

      if (keyId != null) {
        state.securityKeyId = keyId
        return
      }

      state.securityKeyError = true
      showError(t('TWOFACTORAUTH/ERROR_ADD_SECURITY_KEY'))
    } catch {
      state.securityKeyInProgress = false
      state.securityKeyCanceled = true
    }
  }

  async function saveSecurityKeyName(): Promise<void> {
    if (!state.securityKeyName.trim() || state.securityKeySaveInProgress) {
      return
    }

    state.securityKeySaveInProgress = true

    try {
      await updateSecurityKeyNameMutation.mutateAsync({
        Password: state.password,
        KeyId: state.securityKeyId,
        NewName: state.securityKeyName.trim(),
      })

      const nextKeys = [
        ...state.securityKeys,
        { id: state.securityKeyId, keyName: state.securityKeyName.trim() },
      ]
      state.securityKeys = nextKeys
      updateTwoFactorSecurityKeysInBootstrap(nextKeys)
      state.createSecurityKeyVisible = false
      state.securityKeyId = 0
      state.securityKeyName = ''
      state.securityKeyError = false
      state.securityKeyCanceled = false
      await disableShowRecommendation()
    } catch {
      // handled by API
    } finally {
      state.securityKeySaveInProgress = false
    }
  }

  function closeCreateSecurityKey(): void {
    state.createSecurityKeyVisible = false
    state.securityKeyId = 0
    state.securityKeyName = ''
    state.securityKeyInProgress = false
    state.securityKeySaveInProgress = false
    state.securityKeyError = false
    state.securityKeyCanceled = false
  }

  async function askRemoveSecurityKey(keyId: number, keyName: string): Promise<void> {
    try {
      await modal.confirm({
        message: t('TWOFACTORAUTH/CONFIRM_REMOVE_SECURITY_KEY', { KEYNAME: keyName }),
      })

      const response = await deleteSecurityKeyMutation.mutateAsync({
        Password: state.password,
        KeyId: keyId,
      })

      if (response.Result === true) {
        const nextKeys = state.securityKeys.filter((key) => key.id !== keyId)
        state.securityKeys = nextKeys
        updateTwoFactorSecurityKeysInBootstrap(nextKeys)
        showReport(t('TWOFACTORAUTH/REPORT_DELETE_SECURITY_KEY'))
        return
      }

      showError(getErrorByCode(response, t('TWOFACTORAUTH/ERROR_DELETE_SECURITY_KEY')))
    } catch {
      // dismissed or API error
    }
  }

  async function askRenameSecurityKey(keyId: number, keyName: string): Promise<void> {
    try {
      const result = await modal.openModal<{ keyName: string }>(EditSecurityKeyPopup, {
        keyId,
        keyName,
        password: state.password,
      }).promise

      if (!result) {
        return
      }

      const nextKeys = state.securityKeys.map((key) =>
        key.id === keyId ? { ...key, keyName: result.keyName } : key,
      )
      state.securityKeys = nextKeys
      updateTwoFactorSecurityKeysInBootstrap(nextKeys)
    } catch {
      // dismissed
    }
  }

  async function askEditDevice(
    deviceId: string,
    deviceName: string,
    deviceCustomName: string,
  ): Promise<void> {
    try {
      await modal.openModal(
        EditDevicePopup,
        {
          deviceId,
          deviceName,
          deviceCustomName,
        },
        {
          rootClass: 'popup',
          closeOnBackdropClick: true,
          closeOnEscape: true,
        },
      ).promise
      await refetchDevices()
    } catch {
      // dismissed
    }
  }

  async function askRevokeAll(): Promise<void> {
    try {
      await modal.confirm({
        message: t('TWOFACTORAUTH/CONFIRM_REVOKE_ALL'),
        heading: t('TWOFACTORAUTH/CONFIRM_HEADING_REVOKE_ALL'),
      })
      await revokeAllMutation.mutateAsync()
    } catch {
      // dismissed or API error
    }
  }

  async function askLogoutDevice(deviceId: string, deviceName: string): Promise<void> {
    try {
      await modal.confirm({
        message: t('TWOFACTORAUTH/CONFIRM_LOGOUT_DEVICE'),
        heading: t('TWOFACTORAUTH/CONFIRM_HEADING_LOGOUT_DEVICE', { NAME: deviceName }),
      })
      await logoutDeviceMutation.mutateAsync(deviceId)
    } catch {
      // dismissed or API error
    }
  }

  async function askRemoveDevice(deviceId: string, deviceName: string): Promise<void> {
    try {
      await modal.confirm({
        message: t('TWOFACTORAUTH/CONFIRM_LOGOUT_DEVICE'),
        heading: t('TWOFACTORAUTH/CONFIRM_HEADING_REMOVE_DEVICE', { NAME: deviceName }),
      })
      await removeDeviceMutation.mutateAsync(deviceId)
    } catch {
      // dismissed or API error
    }
  }

  function onShow(): void {
    clearAll()
  }

  function hasUnsavedChanges(): boolean {
    return (
      state.subPage ||
      state.configureAuthenticatorVisible ||
      state.createSecurityKeyVisible ||
      state.password !== '' ||
      state.userToken !== ''
    )
  }

  function revert(): void {
    clearAll()
  }

  return {
    state,
    bootstrapSettings,
    settingsStore,
    devices,
    isEnabledTwoFactorAuth,
    showSetupOptions,
    allowBackupCodes,
    backupCodesInfoText,
    allowUsedDevices,
    allowRevokeAll,
    canSaveAuthenticator,
    mandatoryToConfigure: bootstrapSettings.mandatoryToConfigure,
    clearAll,
    onShow,
    hasUnsavedChanges,
    revert,
    confirmPassword,
    refuseConfigure,
    setupAuthenticatorApp,
    closeConfigureAuthenticator,
    saveAuthenticatorApp,
    askDisableAuthenticatorApp,
    showBackupCodes,
    addSecurityKey,
    registerSecurityKey,
    saveSecurityKeyName,
    closeCreateSecurityKey,
    askRemoveSecurityKey,
    askRenameSecurityKey,
    askEditDevice,
    askRevokeAll,
    askLogoutDevice,
    askRemoveDevice,
    securityKeysNotSupported,
    isHttps,
  }
}
