import { queryClient } from '@/api-client'

import { getFullEmail, getEmailParts } from './addressUtils'

export const CONTACT_SORT_FIELD_FREQUENCY = 3

export const MIN_CONTACT_SUGGEST_LENGTH = 1

export function buildGetContactSuggestionsApiParams(
  search: string,
  parameters: ContactSuggestionsParameters = {},
) {
  return {
    Search: search,
    Storage: parameters.storage ?? 'all',
    SortField: CONTACT_SORT_FIELD_FREQUENCY,
    SortOrder: 1,
    WithGroups: parameters.addContactGroups ?? true,
    WithUserGroups: parameters.addUserGroups ?? true,
    WithoutTeamContactsDuplicates: true,
  }
}

export interface ContactSuggestionItem {
  label: string
  value: string
  name: string
  email: string
  frequency: number
  id: string
  storage: string
  uuid: string
  team: boolean
  sharedToAll: boolean
  isContactGroup: boolean
  isUserGroup?: boolean
  isAllUsersGroup?: boolean
  groupId?: string
  hasKey?: boolean
  encryptMessage?: boolean
  signMessage?: boolean
}

export interface ContactSuggestionsParameters {
  storage?: string
  addContactGroups?: boolean
  addUserGroups?: boolean
  addEmailsToGroups?: boolean
  withoutEmptyEmails?: boolean
  exceptEmails?: string[]
  getExceptEmails?: () => string[]
}

interface RawContactSuggestion {
  UUID?: string
  FullName?: string
  ViewEmail?: string
  Frequency?: number
  Storage?: string
  IsGroup?: boolean
  IsAll?: boolean
  Id?: string
  Name?: string
  Emails?: string
  ForSharedToAll?: boolean
  HasPgpPublicKey?: boolean
  PgpEncryptMessages?: boolean
  PgpSignMessages?: boolean
}

function trim(value: string): string {
  return value.trim()
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function isExcluded(email: string, exceptEmails: string[]): boolean {
  if (email === '') {
    return false
  }

  const normalizedEmail = normalizeEmail(email)

  return exceptEmails.some((entry) => normalizeEmail(entry) === normalizedEmail)
}

function parseGroupEmails(emails: string): string[] {
  return emails
    .split(/[,;]/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0)
}

function hasAvailableGroupMember(emails: string, exceptEmails: string[]): boolean {
  const members = parseGroupEmails(emails)

  if (members.length === 0) {
    return false
  }

  return members.some((email) => !isExcluded(email, exceptEmails))
}

function getExcludedEmails(parameters: ContactSuggestionsParameters): string[] {
  if (parameters.getExceptEmails) {
    return parameters.getExceptEmails()
  }

  return parameters.exceptEmails ?? []
}

function mapGroupSuggestion(
  item: RawContactSuggestion,
  parameters: ContactSuggestionsParameters,
): ContactSuggestionItem | null {
  if (!item.Name) {
    return null
  }

  if (!item.Emails && parameters.withoutEmptyEmails) {
    return null
  }

  const emails = item.Emails ?? ''
  const label = parameters.addEmailsToGroups ? `${item.Name} (${emails})` : item.Name
  const value = parameters.addEmailsToGroups ? emails : item.Name

  if (!hasAvailableGroupMember(emails, getExcludedEmails(parameters))) {
    return null
  }

  return {
    label,
    value,
    name: item.Name,
    email: emails,
    frequency: 0,
    id: item.Id ?? '',
    storage: 'group',
    uuid: item.Id ?? '',
    team: false,
    sharedToAll: false,
    isContactGroup: false,
    isUserGroup: true,
    isAllUsersGroup: item.IsAll === true,
    groupId: item.Id,
  }
}

function mapContactSuggestion(
  item: RawContactSuggestion,
  parameters: ContactSuggestionsParameters,
): ContactSuggestionItem | null {
  const exceptEmails = getExcludedEmails(parameters)
  let value = item.ViewEmail ?? ''
  let label = ''

  if (item.FullName && trim(item.FullName).length > 0) {
    if (item.ForSharedToAll) {
      value = item.FullName
    } else if (item.IsGroup) {
      label = `${item.FullName} (${item.ViewEmail ?? ''})`
      value = item.ViewEmail ?? ''
    } else {
      value = getFullEmail(item.FullName, item.ViewEmail ?? '')
    }
  }

  const email = item.ViewEmail ?? ''
  const withoutEmptyEmails = parameters.withoutEmptyEmails ?? false

  if (email && item.IsGroup) {
    if (!hasAvailableGroupMember(email, exceptEmails)) {
      return null
    }
  } else if (email && isExcluded(email, exceptEmails)) {
    return null
  }

  if (!email && withoutEmptyEmails) {
    return null
  }

  if (!email && !withoutEmptyEmails) {
    return {
      label: label || value,
      value,
      name: item.FullName ?? '',
      email,
      frequency: item.Frequency ?? 0,
      id: item.UUID ?? '',
      storage: item.Storage ?? '',
      uuid: item.UUID ?? '',
      team: item.Storage === 'team',
      sharedToAll: item.Storage === 'shared',
      isContactGroup: item.IsGroup === true,
      hasKey: item.HasPgpPublicKey === true,
      encryptMessage: item.PgpEncryptMessages === true,
      signMessage: item.PgpSignMessages === true,
    }
  }

  if (!email) {
    return null
  }

  return {
    label: label || value,
    value,
    name: item.FullName ?? '',
    email,
    frequency: item.Frequency ?? 0,
    id: item.UUID ?? '',
    storage: item.Storage ?? '',
    uuid: item.UUID ?? '',
    team: item.Storage === 'team',
    sharedToAll: item.Storage === 'shared',
    isContactGroup: item.IsGroup === true,
    hasKey: item.HasPgpPublicKey === true,
    encryptMessage: item.PgpEncryptMessages === true,
    signMessage: item.PgpSignMessages === true,
  }
}

export function isGroupSuggestionItem(item: ContactSuggestionItem): boolean {
  return item.isUserGroup === true || item.isContactGroup === true
}

export function recipientFromSuggestion(item: ContactSuggestionItem): {
  name: string
  email: string
  fullEmail: string
  hasKey?: boolean
  encryptMessage?: boolean
  signMessage?: boolean
  contactUuid?: string
} {
  const parts = getEmailParts(item.value)

  return {
    ...parts,
    hasKey: item.hasKey,
    encryptMessage: item.encryptMessage,
    signMessage: item.signMessage,
    contactUuid: item.uuid || item.id || undefined,
  }
}

function mapSuggestionItem(
  item: RawContactSuggestion,
  parameters: ContactSuggestionsParameters,
): ContactSuggestionItem | null {
  if (item.IsGroup && item.Name) {
    return mapGroupSuggestion(item, parameters)
  }

  return mapContactSuggestion(item, parameters)
}

export function parseContactSuggestionsResult(
  result: unknown,
  parameters: ContactSuggestionsParameters = {},
): ContactSuggestionItem[] {
  const list = (result as { List?: RawContactSuggestion[] } | null | undefined)?.List ?? []
  const suggestions = list
    .map((item: RawContactSuggestion) => mapSuggestionItem(item, parameters))
    .filter((item): item is ContactSuggestionItem => item !== null)

  return suggestions.sort(
    (left: ContactSuggestionItem, right: ContactSuggestionItem) =>
      right.frequency - left.frequency,
  )
}

export function createContactSuggestionsAutocompleteSource(
  parameters: ContactSuggestionsParameters,
): (request: { term: string }, response: (items: ContactSuggestionItem[]) => void) => void {
  return (request, response) => {
    const apiParameters = buildGetContactSuggestionsApiParams(request.term, parameters)

    void queryClient
      .fetchQuery({
        queryKey: ['Contacts', 'GetContactSuggestions', apiParameters],
      })
      .then((result) => {
        response(parseContactSuggestionsResult(result, parameters))
      })
      .catch(() => {
        response([])
      })
  }
}
