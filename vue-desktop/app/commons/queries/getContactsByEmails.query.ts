import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { buildContactsByEmailMap } from '@/commons/utils/parseContact'

const MAX_CONTACT_EMAIL_COUNT = 100

export interface GetContactsByEmailsParams {
  Storage: 'all'
  Emails: string[]
}

export function normalizeContactEmails(emails: string[]): string[] {
  return [...new Set(emails.filter((email) => email.trim() !== ''))].slice(0, MAX_CONTACT_EMAIL_COUNT)
}

export function useGetContactsByEmailsQuery(
  emails: Ref<string[]>,
  enabled: Ref<boolean>,
) {
  const normalizedEmails = computed(() => normalizeContactEmails(emails.value))
  const queryKey = computed(() => [
    'Contacts',
    'GetContactsByEmails',
    {
      Storage: 'all' as const,
      Emails: normalizedEmails.value,
    },
  ])

  const query = useQuery({
    queryKey,
    enabled: computed(() => enabled.value && normalizedEmails.value.length > 0),
    staleTime: 5 * 60 * 1000,
  })

  const contactsByEmail = computed(() =>
    buildContactsByEmailMap(query.data.value, normalizedEmails.value),
  )

  return {
    query,
    contactsByEmail,
    normalizedEmails,
  }
}
