import { useQueryClient } from '@tanstack/vue-query'

import CreateContactModal from '@/commons/components/modals/CreateContactModal.vue'
import { useModal } from '@/commons/composables/useModal'
import { isAppModuleConfigured } from '@/commons/utils/appModules'

export interface OpenCreateContactModalParams {
  displayName?: string
  email?: string
  onCreated?: () => void | Promise<void>
}

export function useCreateContactModal() {
  const modal = useModal()
  const queryClient = useQueryClient()

  async function openCreateContactModal(
    params: OpenCreateContactModalParams = {},
  ): Promise<boolean> {
    if (!isAppModuleConfigured('contacts')) {
      return false
    }

    try {
      await modal.openModal(
        CreateContactModal,
        {
          displayName: params.displayName ?? '',
          email: params.email ?? '',
        },
        {
          rootClass: 'contact_create_popup',
          closeOnBackdropClick: true,
          closeOnEscape: true,
        },
      )

      await queryClient.invalidateQueries({
        queryKey: ['Contacts', 'GetContactsByEmails'],
      })

      if (params.onCreated) {
        await params.onCreated()
      }

      return true
    } catch {
      return false
    }
  }

  return {
    openCreateContactModal,
  }
}
