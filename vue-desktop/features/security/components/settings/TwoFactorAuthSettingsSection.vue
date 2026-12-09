<script setup lang="ts">
import { watch } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'
import { useSettingsTabSectionLifecycle } from '@/features/settings/composables/useSettingsTabSectionLifecycle'

import { useTwoFactorAuthSettingsForm } from '../../composables/useTwoFactorAuthSettingsForm'

const props = defineProps<{
  embedded?: boolean
}>()

const emit = defineEmits<{
  back: []
  enterSubPage: []
}>()

const TWO_FACTOR_AUTH_SECTION_ID = 'TwoFactorAuth'
const SECURITY_SETTINGS_TAB_NAME = 'security'

const {
  state,
  bootstrapSettings,
  devices,
  isEnabledTwoFactorAuth,
  showSetupOptions,
  allowBackupCodes,
  backupCodesInfoText,
  allowUsedDevices,
  allowRevokeAll,
  canSaveAuthenticator,
  mandatoryToConfigure,
  onShow,
  hasUnsavedChanges,
  revert,
  clearAll,
  confirmPassword,
  refuseConfigure,
  setupAuthenticatorApp,
  closeConfigureAuthenticator,
  saveAuthenticatorApp,
  askDisableAuthenticatorApp,
  showBackupCodes,
  addSecurityKey,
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
  registerSecurityKey,
} = useTwoFactorAuthSettingsForm()

const lifecycle = { hasUnsavedChanges, revert, onShow }
if (props.embedded) {
  useSettingsTabSectionLifecycle(SECURITY_SETTINGS_TAB_NAME, TWO_FACTOR_AUTH_SECTION_ID, lifecycle)
  watch(
    () => state.subPage,
    (subPage) => {
      if (subPage) {
        emit('enterSubPage')
      } else {
        emit('back')
      }
    },
  )
} else {
  useSettingsTabLifecycle('two-factor-auth', lifecycle)
}
</script>

<template>
  <div>
    <div v-if="!embedded || state.subPage" class="panel_top panel_security_two_factor">
      <h2 class="settings_heading">
        <span
          v-if="state.subPage"
          class="back-to-security-icon"
          role="button"
          tabindex="0"
          :aria-label="t('TWOFACTORAUTH/ACTION_BACK')"
          :title="t('TWOFACTORAUTH/ACTION_BACK')"
          @click="clearAll"
          @keydown.enter.prevent="clearAll"
          @keydown.space.prevent="clearAll"
        ></span>
        <span>{{ t('TWOFACTORAUTH/HEADING_SETTINGS_TAB') }}</span>
      </h2>
    </div>

    <div class="panel_center panel_security_two_factor" data-test-id="settings-2fa">
      <div class="fields">
        <template v-if="!state.subPage">
          <div
            v-show="showSetupOptions && !isEnabledTwoFactorAuth"
            class="fieldset"
          >
            <div class="row">
              <h3>{{ t('TWOFACTORAUTH/HEADING_TWA_VERIFICATION') }}</h3>
            </div>
            <div class="row hint">
              <span>{{ t('TWOFACTORAUTH/HINT_ABOUT_TWOFACTORAUTH') }}</span>
            </div>
            <div class="buttons">
              <button type="button" class="button" @click="confirmPassword">
                {{ t('TWOFACTORAUTH/ACTION_ENABLE_TWOFACTORAUTH') }}
              </button>
              <button
                v-show="state.showRecommendationToConfigure"
                type="button"
                class="button contour_button"
                @click="refuseConfigure"
              >
                {{ t('TWOFACTORAUTH/ACTION_REFUSE_CONFIGURE') }}
              </button>
            </div>
          </div>

          <div
            v-show="showSetupOptions && isEnabledTwoFactorAuth"
            class="fieldset"
          >
            <div class="row">
              <h3>{{ t('TWOFACTORAUTH/HEADING_TWA_VERIFICATION') }}</h3>
            </div>
            <div class="row hint">
              <span>{{ t('TWOFACTORAUTH/HINT_ABOUT_TWOFACTORAUTH_ENABLED') }}</span>
            </div>
            <div class="buttons">
              <button type="button" class="button" @click="confirmPassword">
                {{ t('TWOFACTORAUTH/ACTION_CONFIGURE') }}
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="fieldset">
            <div class="row hint">
              <span>{{ t('TWOFACTORAUTH/HINT_TWA_OPTIONS') }}</span>
            </div>
          </div>

          <div v-show="bootstrapSettings.allowSecurityKeys" class="fieldset">
            <div class="fieldgroup">
              <div class="row">
                <h3>
                  {{ t('TWOFACTORAUTH/HEADING_SECURITY_KEYS') }}
                  <label
                    v-show="state.securityKeys.length > 0"
                    class="custom_checkbox round checked"
                  >
                    <span class="icon"></span>
                  </label>
                </h3>
              </div>
              <div class="row hint">
                <span>{{ t('TWOFACTORAUTH/HINT_SECURITY_KEYS') }}</span>
              </div>
              <div v-show="state.securityKeys.length > 0" class="row folders">
                <div class="folders items_list">
                  <div
                    v-for="securityKey in state.securityKeys"
                    :key="securityKey.id"
                    class="item canSelect"
                  >
                    <span class="title">
                      <span class="controls">
                        <span
                          class="button rename"
                          :title="t('TWOFACTORAUTH/ACTION_RENAME')"
                          @click="askRenameSecurityKey(securityKey.id, securityKey.keyName)"
                        ></span>
                        <span
                          class="button delete"
                          :title="t('COREWEBCLIENT/ACTION_DELETE')"
                          @click="askRemoveSecurityKey(securityKey.id, securityKey.keyName)"
                        ></span>
                      </span>
                      <span class="name">
                        <span v-if="securityKey.keyName" class="text">{{ securityKey.keyName }}</span>
                        <span v-else class="text name_empty">
                          {{ t('TWOFACTORAUTH/LABEL_SECURITY_KEY_EMPTY_NAME') }}
                        </span>
                      </span>
                    </span>
                  </div>
                </div>
              </div>
              <div class="row buttons">
                <button type="button" class="button" @click="addSecurityKey">
                  {{ t('TWOFACTORAUTH/ACTION_ADD_SECURITY_KEY') }}
                </button>
              </div>
            </div>
          </div>

          <div v-show="bootstrapSettings.allowAuthenticatorApp" class="fieldset">
            <div class="fieldgroup">
              <div class="row">
                <h3>
                  {{ t('TWOFACTORAUTH/HEADING_AUTHENTICATOR_APP') }}
                  <label
                    v-show="state.hasAuthenticatorApp"
                    class="custom_checkbox round checked"
                  >
                    <span class="icon"></span>
                  </label>
                </h3>
              </div>
              <div class="row hint">
                <span>{{ t('TWOFACTORAUTH/HINT_AUTHENTICATOR_APP') }}</span>
              </div>
              <div class="row buttons">
                <button
                  v-show="!state.hasAuthenticatorApp"
                  type="button"
                  class="button"
                  @click="setupAuthenticatorApp"
                >
                  {{ t('TWOFACTORAUTH/ACTION_SETUP') }}
                </button>
                <button
                  v-show="state.hasAuthenticatorApp"
                  type="button"
                  class="button"
                  @click="setupAuthenticatorApp"
                >
                  {{ t('TWOFACTORAUTH/ACTION_CONFIGURE') }}
                </button>
                <button
                  v-show="
                    state.hasAuthenticatorApp &&
                    (!mandatoryToConfigure ||
                      (bootstrapSettings.allowSecurityKeys && state.securityKeys.length > 0))
                  "
                  type="button"
                  class="button"
                  @click="askDisableAuthenticatorApp"
                >
                  {{ t('TWOFACTORAUTH/ACTION_DISABLE') }}
                </button>
              </div>
            </div>
          </div>

          <div v-show="allowBackupCodes" class="fieldset">
            <div class="fieldgroup">
              <div class="row">
                <h3>
                  {{ t('TWOFACTORAUTH/HEADING_BACKUP_CODES') }}
                  <label v-show="state.hasBackupCodes" class="custom_checkbox round checked">
                    <span class="icon"></span>
                  </label>
                </h3>
              </div>
              <div class="row hint">
                <span v-show="!state.hasBackupCodes">
                  {{ t('TWOFACTORAUTH/INFO_SETUP_BACKUP_CODES') }}
                </span>
              </div>
              <div v-show="!state.hasBackupCodes" class="buttons">
                <button type="button" class="button" @click="showBackupCodes">
                  {{ t('TWOFACTORAUTH/ACTION_SETUP') }}
                </button>
              </div>
              <div class="row hint">
                <span v-show="state.hasBackupCodes">{{ backupCodesInfoText }}</span>
              </div>
              <div v-show="state.hasBackupCodes" class="buttons">
                <button type="button" class="button" @click="showBackupCodes">
                  {{ t('TWOFACTORAUTH/ACTION_SHOW_CODES') }}
                </button>
              </div>
            </div>
          </div>
        </template>

        <div v-if="!state.subPage && allowUsedDevices" class="fieldset">
          <div class="fieldgroup">
            <div class="row">
              <h3>{{ t('TWOFACTORAUTH/HEADING_YOUR_DEVICES') }}</h3>
            </div>
            <div class="folders items_list">
              <div>
                <div v-for="device in devices" :key="device.deviceId" class="item canSelect">
                  <span class="title">
                    <span class="controls">
                      <span
                        v-show="!device.isCurrentDevice && device.isAuthenticated"
                        class="button logout"
                        :title="t('TWOFACTORAUTH/ACTION_LOGOUT_DEVICE')"
                        @click="askLogoutDevice(device.deviceId, device.deviceName)"
                      ></span>
                      <span
                        v-show="!device.isCurrentDevice"
                        class="button delete_device"
                        :title="t('TWOFACTORAUTH/ACTION_REMOVE_DEVICE')"
                        @click="askRemoveDevice(device.deviceId, device.deviceName)"
                      ></span>
                      <span
                        class="button edit_device"
                        :title="t('TWOFACTORAUTH/ACTION_EDIT_DEVICE')"
                        @click="
                          askEditDevice(device.deviceId, device.deviceName, device.deviceCustomName)
                        "
                      ></span>
                    </span>
                    <span class="name">
                      <span class="text">
                        <span
                          v-show="device.isCurrentDevice"
                          class="device-active-icon"
                          :title="t('TWOFACTORAUTH/LABEL_CURRENT_DEVICE')"
                        ></span>
                        <span>{{ device.deviceCustomName || device.deviceName }}</span>
                        <span v-if="device.deviceCustomName && device.deviceName">
                          ({{ device.deviceName }})
                        </span>
                        <span v-if="device.deviceExpiresDate" class="text_hint">
                          {{ device.deviceExpiresDate }}
                        </span>
                        <div v-if="device.deviceLastUsageDate" class="text_hint">
                          {{ device.deviceLastUsageDate }}
                        </div>
                      </span>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div class="row hint">
              {{ t('TWOFACTORAUTH/INFO_TRUST_DEVICES') }}
            </div>
            <div class="row hint">
              {{ t('TWOFACTORAUTH/INFO_REVOKE_ALL') }}
            </div>
            <div v-show="allowRevokeAll" class="row buttons">
              <button type="button" class="button" @click="askRevokeAll">
                {{ t('TWOFACTORAUTH/ACTION_REVOKE_ALL') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport defer to=".popups">
      <div
        class="popup"
        :class="{ visible: state.configureAuthenticatorVisible }"
      >
        <div class="mask" @click="closeConfigureAuthenticator"></div>
        <div class="popup_panel popup_configure_authenticator_app">
          <span class="close" @click="closeConfigureAuthenticator"></span>
          <div class="fields">
            <h1><strong>{{ t('TWOFACTORAUTH/HEADING_AUTHENTICATOR_APP') }}</strong></h1>
            <div class="fieldset">
              <div class="fieldgroup">
                <h3><strong>{{ t('TWOFACTORAUTH/LABEL_QR_CODE') }}</strong></h3>
                <div class="authenticator_app_qr_code">
                  <div
                    v-show="state.authenticatorQrCodeLoading"
                    class="authenticator_app_qr_code_inprogress"
                  ></div>
                  <img
                    v-show="state.authenticatorQrCodeUrl"
                    :src="state.authenticatorQrCodeUrl"
                    alt=""
                  />
                </div>
              </div>
              <div class="fieldgroup">
                <h3><strong>{{ t('TWOFACTORAUTH/LABEL_SECRET_KEY') }}</strong></h3>
                <div class="authenticator_app_secret">{{ state.authenticatorSecret }}</div>
              </div>
              <div class="fieldgroup">
                <div class="row hint">
                  <span>{{ t('TWOFACTORAUTH/HINT_ENTER_CODE') }}</span>
                </div>
                <input
                  v-model="state.authenticatorCode"
                  class="input"
                  type="text"
                  autocomplete="off"
                  @keydown.enter.prevent="saveAuthenticatorApp"
                />
                <div class="buttons">
                  <button
                    v-show="!state.authenticatorSaveInProgress"
                    type="button"
                    class="button"
                    :disabled="!canSaveAuthenticator"
                    @click="saveAuthenticatorApp"
                  >
                    {{ t('COREWEBCLIENT/ACTION_SAVE') }}
                  </button>
                  <button
                    v-show="state.authenticatorSaveInProgress"
                    type="button"
                    class="button"
                    disabled
                  >
                    {{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}
                  </button>
                  <button type="button" class="button secondary_button" @click="closeConfigureAuthenticator">
                    {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <span class="helper"></span>
      </div>
    </Teleport>

    <div
      class="popup popup_create_security_key"
      :class="{ visible: state.createSecurityKeyVisible }"
    >
      <div class="mask" @click="closeCreateSecurityKey"></div>
      <div class="popup_panel">
        <span class="close" @click="closeCreateSecurityKey"></span>
        <div class="fields">
          <div class="fieldset">
            <h1>{{ t('TWOFACTORAUTH/HEADING_CREATE_SECURITY_KEY') }}</h1>
            <div v-show="state.securityKeyInProgress" class="hint">
              {{ t('TWOFACTORAUTH/HINT_CREATE_SECURITY_KEY') }}
            </div>
            <div
              v-show="state.securityKeyInProgress"
              class="block_security_key_inprogress"
            ></div>
            <h3 v-show="state.securityKeyCanceled">
              {{ t('TWOFACTORAUTH/HEADING_CREATE_SECURITY_KEY_CANCELED') }}
            </h3>

            <template v-if="state.securityKeyError">
              <h2>{{ t('TWOFACTORAUTH/HEADING_SECURITY_KEY_ERROR_VERIFICATION') }}</h2>
              <template v-if="securityKeysNotSupported">
                <div v-show="!isHttps" class="hint">
                  {{ t('TWOFACTORAUTH/INFO_SECURITY_KEY_ERROR_HTTPS_NEEDED') }}
                </div>
                <div v-show="isHttps" class="hint">
                  {{ t('TWOFACTORAUTH/INFO_SECURITY_KEY_ERROR_NOT_SUPPORTED') }}
                </div>
              </template>
              <template v-else>
                <div class="hint">
                  {{ t('TWOFACTORAUTH/INFO_SECURITY_KEY_ERROR_VERIFICATION_NO_OTHER_OPTIONS') }}
                </div>
              </template>
            </template>

            <template
              v-if="
                !state.securityKeyInProgress &&
                !state.securityKeyCanceled &&
                !state.securityKeyError
              "
            >
              <h1>{{ t('TWOFACTORAUTH/HEADING_SECURITY_KEY_NAME') }}</h1>
              <div class="hint">{{ t('TWOFACTORAUTH/HINT_SECURITY_KEY_NAME') }}</div>
              <input
                v-model="state.securityKeyName"
                class="input"
                type="text"
                @keydown.enter.prevent="saveSecurityKeyName"
              />
            </template>
          </div>

          <div
            v-show="!state.securityKeyInProgress && !state.securityKeyError"
            class="buttons"
          >
            <button
              v-show="!state.securityKeyCanceled && !state.securityKeySaveInProgress"
              type="button"
              class="button"
              :disabled="state.securityKeyName.trim() === ''"
              @click="saveSecurityKeyName"
            >
              {{ t('COREWEBCLIENT/ACTION_SAVE') }}
            </button>
            <button
              v-show="!state.securityKeyCanceled && state.securityKeySaveInProgress"
              type="button"
              class="button"
              disabled
            >
              {{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}
            </button>
            <button
              v-show="!state.securityKeyCanceled"
              type="button"
              class="button secondary_button"
              @click="closeCreateSecurityKey"
            >
              {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
            </button>
          </div>

          <div v-show="state.securityKeyCanceled" class="buttons">
            <button type="button" class="button" @click="registerSecurityKey">
              {{ t('TWOFACTORAUTH/ACTION_TRY_AGAIN') }}
            </button>
            <button type="button" class="button secondary_button" @click="closeCreateSecurityKey">
              {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
            </button>
          </div>

          <div v-show="state.securityKeyError" class="buttons">
            <button type="button" class="button" @click="closeCreateSecurityKey">
              {{ t('COREWEBCLIENT/ACTION_OK') }}
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<style lang="less">
@import '@/assets/styles/features/security/two-factor-settings.less';
</style>
