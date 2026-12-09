import { computed, onMounted, ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import { getRawSetting } from '@/commons/utils/settings'
import { getUserPublicId } from '@/commons/utils/user'

import ChangePasswordPopup from '../components/modals/ChangePasswordPopup.vue'

interface DefaultMailAccount {
  accountId: number
  email: string
}

function parseDefaultMailAccount(): DefaultMailAccount | null {
  const rawAccounts = getRawSetting('Mail.Accounts')

  if (!Array.isArray(rawAccounts)) {
    return null
  }

  const userPublicId = getUserPublicId()

  for (const entry of rawAccounts) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const record = entry as Record<string, unknown>
    const email = typeof record.Email === 'string' ? record.Email : ''

    if (email === '' || email !== userPublicId) {
      continue
    }

    const accountId =
      typeof record.AccountID === 'number' ? record.AccountID : Number(record.AccountID)
    const extend =
      record.Extend && typeof record.Extend === 'object' && !Array.isArray(record.Extend)
        ? (record.Extend as Record<string, unknown>)
        : null

    if (
      !Number.isFinite(accountId) ||
      accountId <= 0 ||
      extend?.AllowChangePasswordOnMailServer !== true
    ) {
      return null
    }

    return { accountId, email }
  }

  return null
}

export function useChangePasswordSection() {
  const modal = useModal()
  const defaultAccount = ref<DefaultMailAccount | null>(parseDefaultMailAccount())

  const showChangePasswordButton = computed(() => defaultAccount.value != null)
  const changePasswordHintText = computed(() => {
    if (!defaultAccount.value) {
      return ''
    }

    return t('CHANGEPASSWORDWEBCLIENT/HINT_CHANGE_PASSWORD', {
      EMAIL: defaultAccount.value.email,
    })
  })

  function refreshDefaultAccount(): void {
    defaultAccount.value = parseDefaultMailAccount()
  }

  async function openChangePasswordPopup(): Promise<void> {
    const account = defaultAccount.value

    if (!account) {
      return
    }

    try {
      await modal.openModal(
        ChangePasswordPopup,
        {
          accountId: account.accountId,
          hasOldPassword: true,
        },
        {
          rootClass: 'popup',
          closeOnBackdropClick: true,
          closeOnEscape: true,
        },
      )
    } catch {
      // Modal dismissed.
    }
  }

  onMounted(() => {
    refreshDefaultAccount()
  })

  return {
    showChangePasswordButton,
    changePasswordHintText,
    openChangePasswordPopup,
  }
}
