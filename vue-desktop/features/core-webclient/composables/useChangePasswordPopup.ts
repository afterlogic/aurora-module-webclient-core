import { computed, onMounted, ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { useModalInstance } from '@/commons/composables/useModalInstance'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { logout } from '@/commons/composables/useLogout'
import { t } from '@/commons/i18n/i18n'
import { ModalDismissedError } from '@/commons/store/modal.types'
import { getBoolSetting, getNumberSetting } from '@/commons/utils/settings'

import { useChangeMailPasswordMutation } from '../queries/changeMailPassword.mutation'

export function useChangePasswordPopup(props: { accountId: number; hasOldPassword: boolean }) {
  const { resolve, reject, registerEnterHandler } = useModalInstance()
  const changePasswordMutation = useChangeMailPasswordMutation()
  const { showError, showReport } = useReportPanel()
  const modal = useModal()

  const currentPassword = ref('')
  const newPassword = ref('')
  const confirmPassword = ref('')

  const isSaving = computed(() => changePasswordMutation.isPending.value)
  const passwordMinLength = getNumberSetting('Core.PasswordMinLength', 0)
  const passwordMustBeComplex = getBoolSetting('Core.PasswordMustBeComplex', false)

  function cancelPopup(): void {
    if (isSaving.value) {
      return
    }

    reject(new ModalDismissedError())
  }

  function validatePassword(newPass: string, confirmPass: string): boolean {
    if (confirmPass !== newPass) {
      showError(t('COREWEBCLIENT/ERROR_PASSWORDS_DO_NOT_MATCH'))
      return false
    }

    if (passwordMinLength > 0 && newPass.length < passwordMinLength) {
      showError(
        t('COREWEBCLIENT/ERROR_PASSWORD_TOO_SHORT').replace('%N%', String(passwordMinLength)),
      )
      return false
    }

    if (
      passwordMustBeComplex &&
      (!/[0-9]/.test(newPass) || !/[!,%,&,@,#,$,^,*,?,_,~]/.test(newPass))
    ) {
      showError(t('COREWEBCLIENT/ERROR_PASSWORD_TOO_SIMPLE'))
      return false
    }

    return true
  }

  async function changePassword(): Promise<void> {
    const trimmedNewPassword = newPassword.value.trim()
    const trimmedConfirmPassword = confirmPassword.value.trim()

    if (!validatePassword(trimmedNewPassword, trimmedConfirmPassword)) {
      return
    }

    try {
      const result = await changePasswordMutation.mutateAsync({
        AccountId: props.accountId,
        CurrentPassword: currentPassword.value.trim(),
        NewPassword: trimmedNewPassword,
      })

      if (
        result &&
        typeof result === 'object' &&
        'RefreshToken' in (result as Record<string, unknown>) &&
        (result as Record<string, unknown>).RefreshToken
      ) {
        await modal.alert({
          message: `${t('CHANGEPASSWORDWEBCLIENT/REPORT_PASSWORD_CHANGED')} ${t('CHANGEPASSWORDWEBCLIENT/REPORT_REDIRECT_TO_LOGIN')}`,
        })
        await logout()
        resolve()
        return
      }

      if (props.hasOldPassword) {
        showReport(t('CHANGEPASSWORDWEBCLIENT/REPORT_PASSWORD_CHANGED'))
      } else {
        showReport(t('CHANGEPASSWORDWEBCLIENT/REPORT_PASSWORD_SET'))
      }

      resolve()
    } catch {
      showError(t('CHANGEPASSWORDWEBCLIENT/ERROR_PASSWORD_NOT_SAVED'))
    }
  }

  onMounted(() => {
    registerEnterHandler(() => {
      void changePassword()
    })
  })

  return {
    currentPassword,
    newPassword,
    confirmPassword,
    isSaving,
    cancelPopup,
    changePassword,
  }
}
