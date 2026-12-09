export const CONTACTS_HASH_MODULE = 'contacts'

export const CONTACTS_DEFAULT_STORAGE = 'personal'

export const ContactsPrimaryEmail = {
  Personal: 0,
  Business: 1,
  Other: 2,
} as const

export const ContactsPrimaryPhone = {
  Mobile: 0,
  Personal: 1,
  Business: 2,
} as const

export const ContactsPrimaryAddress = {
  Personal: 0,
  Business: 1,
} as const

export const SharedAddressbookAccess = {
  NoAccess: 0,
  Write: 1,
  Read: 2,
} as const

export const NEW_CONTACT_PARAMS_STORAGE_KEY = 'aurora_contacts_new_contact_params'

export const CONTACTS_LAST_STORAGE_KEY = 'aurora_contacts_last_storage'
