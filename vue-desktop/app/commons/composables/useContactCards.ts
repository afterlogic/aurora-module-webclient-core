import { computed, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { QueryClient } from '@tanstack/vue-query'

import { useCreateContactModal } from '@/commons/composables/useCreateContactModal'
import { useGetContactsByEmailsQuery } from '@/commons/queries/getContactsByEmails.query'
import type { ContactCardInfo } from '@/commons/types/contact'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { buildContactsByEmailMap } from '@/commons/utils/parseContact'

export interface ContactCardsContext {
  enabled: Ref<boolean>
  allowComposeMessageToAddresses: Ref<boolean>
  allowSearchMessagesInCurrentFolder: Ref<boolean>
  contactsByEmail: ComputedRef<Record<string, ContactCardInfo | null>>
  isLoading: ComputedRef<boolean>
  activeCardEmail: Ref<string>
  activeCardAnchor: Ref<HTMLElement | null>
  setEmails: (emails: string[]) => void
  getContact: (email: string) => ContactCardInfo | null | undefined
  showCard: (email: string, anchor: HTMLElement) => void
  hideCard: () => void
  closeCard: () => void
  keepCardOpen: () => void
  openCreateContact: (displayName: string, email: string) => Promise<void>
  composeMessageToAddresses: ((fullEmail: string) => void) | null
  searchMessagesByEmail: ((search: string) => void) | null
}

const contactCardsKey: InjectionKey<ContactCardsContext> = Symbol('contactCards')

export function provideContactCards(options?: {
  composeMessageToAddresses?: (fullEmail: string) => void
  searchMessagesByEmail?: (search: string) => void
  allowComposeMessageToAddresses?: boolean
  allowSearchMessagesInCurrentFolder?: boolean
}): ContactCardsContext {
  const enabled = ref(isAppModuleConfigured('contacts'))
  const allowComposeMessageToAddresses = ref(
    options?.allowComposeMessageToAddresses ??
      (isAppModuleConfigured('mail') && options?.composeMessageToAddresses != null),
  )
  const allowSearchMessagesInCurrentFolder = ref(
    options?.allowSearchMessagesInCurrentFolder ?? options?.searchMessagesByEmail != null,
  )
  const requestedEmails = ref<string[]>([])
  const activeCardEmail = ref('')
  const activeCardAnchor = ref<HTMLElement | null>(null)
  const { openCreateContactModal } = useCreateContactModal()

  let hideTimeoutId = 0
  let showTimeoutId = 0

  const { contactsByEmail, query } = useGetContactsByEmailsQuery(
    requestedEmails,
    enabled,
  )

  const isLoading = computed(() => query.isFetching.value)

  function setEmails(emails: string[]): void {
    requestedEmails.value = emails
  }

  function getContact(email: string): ContactCardInfo | null | undefined {
    if (!enabled.value || email === '') {
      return undefined
    }

    return contactsByEmail.value[email]
  }

  function showCard(email: string, anchor: HTMLElement): void {
    if (!enabled.value || getContact(email) == null) {
      return
    }

    clearTimeout(hideTimeoutId)
    clearTimeout(showTimeoutId)

    showTimeoutId = window.setTimeout(() => {
      const offset = anchor.getBoundingClientRect()

      if (offset.left + offset.top === 0) {
        return
      }

      activeCardEmail.value = email
      activeCardAnchor.value = anchor
    }, 180)
  }

  function hideCard(): void {
    clearTimeout(showTimeoutId)

    hideTimeoutId = window.setTimeout(() => {
      activeCardEmail.value = ''
      activeCardAnchor.value = null
    }, 200)
  }

  function closeCard(): void {
    clearTimeout(showTimeoutId)
    clearTimeout(hideTimeoutId)
    activeCardEmail.value = ''
    activeCardAnchor.value = null
  }

  function keepCardOpen(): void {
    clearTimeout(hideTimeoutId)
  }

  async function openCreateContact(displayName: string, email: string): Promise<void> {
    if (!enabled.value) {
      return
    }

    await openCreateContactModal({
      displayName,
      email,
    })
  }

  const context: ContactCardsContext = {
    enabled,
    allowComposeMessageToAddresses,
    allowSearchMessagesInCurrentFolder,
    contactsByEmail: computed(() => contactsByEmail.value),
    isLoading,
    activeCardEmail,
    activeCardAnchor,
    setEmails,
    getContact,
    showCard,
    hideCard,
    closeCard,
    keepCardOpen,
    openCreateContact,
    composeMessageToAddresses: options?.composeMessageToAddresses ?? null,
    searchMessagesByEmail: options?.searchMessagesByEmail ?? null,
  }

  provide(contactCardsKey, context)

  return context
}

export function useContactCards(): ContactCardsContext | null {
  return inject(contactCardsKey, null)
}

export function useContactCardsRequired(): ContactCardsContext {
  const context = useContactCards()

  if (!context) {
    throw new Error('useContactCardsRequired must be used within a contact cards provider')
  }

  return context
}

export async function prefetchContactsByEmails(
  queryClient: QueryClient,
  emails: string[],
): Promise<Record<string, ContactCardInfo | null>> {
  const normalizedEmails = [...new Set(emails.filter((email) => email.trim() !== ''))].slice(0, 100)

  if (normalizedEmails.length === 0) {
    return {}
  }

  const result = await queryClient.fetchQuery({
    queryKey: [
      'Contacts',
      'GetContactsByEmails',
      {
        Storage: 'all' as const,
        Emails: normalizedEmails,
      },
    ],
  })

  return buildContactsByEmailMap(result, normalizedEmails)
}
