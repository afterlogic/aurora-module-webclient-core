import { NEW_CONTACT_PARAMS_STORAGE_KEY } from '@/commons/config/contacts'
import { sessionStorage } from '@/commons/utils/storages/storages'

export interface NewContactParams {
  displayName: string
  email: string
  phone: string
  address: string
  skype: string
  facebook: string
}

export function saveNewContactParams(params: NewContactParams): void {
  sessionStorage.setItem(NEW_CONTACT_PARAMS_STORAGE_KEY, JSON.stringify(params))
}

export function consumeNewContactParams(): NewContactParams | null {
  const raw = sessionStorage.getItem(NEW_CONTACT_PARAMS_STORAGE_KEY)

  sessionStorage.removeItem(NEW_CONTACT_PARAMS_STORAGE_KEY)

  if (raw == null || raw === '') {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<NewContactParams>

    return {
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
      skype: typeof parsed.skype === 'string' ? parsed.skype : '',
      facebook: typeof parsed.facebook === 'string' ? parsed.facebook : '',
    }
  } catch {
    return null
  }
}

export function buildContactsCreateHash(): string {
  return `#contacts/personal/p1/create-contact`
}
