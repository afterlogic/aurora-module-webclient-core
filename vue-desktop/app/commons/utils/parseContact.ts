import type { ContactCardInfo } from '@/commons/types/contact'

function readString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readPrimaryEmail(raw: Record<string, unknown>): string {
  const primaryEmail = typeof raw.PrimaryEmail === 'number' ? raw.PrimaryEmail : 0

  if (primaryEmail === 1) {
    return readString(raw.BusinessEmail)
  }

  if (primaryEmail === 2) {
    return readString(raw.OtherEmail)
  }

  return readString(raw.PersonalEmail)
}

function formatBirthday(raw: Record<string, unknown>): string {
  const month = typeof raw.BirthMonth === 'number' ? raw.BirthMonth : 0
  const day = typeof raw.BirthDay === 'number' ? raw.BirthDay : 0
  const year = typeof raw.BirthYear === 'number' ? raw.BirthYear : 0

  if (month === 0 && day === 0 && year === 0) {
    return ''
  }

  const parts: string[] = []

  if (month > 0) {
    parts.push(String(month))
  }

  if (day > 0) {
    parts.push(String(day))
  }

  if (year > 0) {
    parts.push(String(year))
  }

  return parts.join('/')
}

export function parseContactCardInfo(raw: unknown): ContactCardInfo | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const entry = raw as Record<string, unknown>
  const email = readPrimaryEmail(entry)

  if (email === '') {
    return null
  }

  return {
    uuid: readString(entry.UUID),
    email,
    displayName: readString(entry.FullName),
    firstName: readString(entry.FirstName),
    lastName: readString(entry.LastName),
    nickName: readString(entry.NickName),
    skype: readString(entry.Skype),
    facebook: readString(entry.Facebook),
    personalEmail: readString(entry.PersonalEmail),
    personalStreetAddress: readString(entry.PersonalAddress),
    personalCity: readString(entry.PersonalCity),
    personalState: readString(entry.PersonalState),
    personalZipCode: readString(entry.PersonalZip),
    personalCountry: readString(entry.PersonalCountry),
    personalWeb: readString(entry.PersonalWeb),
    personalFax: readString(entry.PersonalFax),
    personalPhone: readString(entry.PersonalPhone),
    personalMobile: readString(entry.PersonalMobile),
    businessEmail: readString(entry.BusinessEmail),
    businessCompany: readString(entry.BusinessCompany),
    businessDepartment: readString(entry.BusinessDepartment),
    businessJob: readString(entry.BusinessJobTitle),
    businessOffice: readString(entry.BusinessOffice),
    businessStreetAddress: readString(entry.BusinessAddress),
    businessCity: readString(entry.BusinessCity),
    businessState: readString(entry.BusinessState),
    businessZipCode: readString(entry.BusinessZip),
    businessCountry: readString(entry.BusinessCountry),
    businessWeb: readString(entry.BusinessWeb),
    businessFax: readString(entry.BusinessFax),
    businessPhone: readString(entry.BusinessPhone),
    otherEmail: readString(entry.OtherEmail),
    otherBirthday: formatBirthday(entry),
    otherNotes: readString(entry.Notes),
  }
}

export function buildContactsByEmailMap(
  rawContacts: unknown,
  requestedEmails: string[],
): Record<string, ContactCardInfo | null> {
  const contactsByEmail: Record<string, ContactCardInfo | null> = {}
  const parsedByEmail = new Map<string, ContactCardInfo>()

  if (Array.isArray(rawContacts)) {
    for (const rawContact of rawContacts) {
      const contact = parseContactCardInfo(rawContact)

      if (contact) {
        const existing = parsedByEmail.get(contact.email)

        if (!existing) {
          parsedByEmail.set(contact.email, contact)
        }
      }
    }
  }

  for (const email of requestedEmails) {
    contactsByEmail[email] = parsedByEmail.get(email) ?? null
  }

  return contactsByEmail
}

export function getContactEmailsString(contact: ContactCardInfo): string {
  return [...new Set([contact.email, contact.personalEmail, contact.businessEmail, contact.otherEmail].filter(Boolean))].join(',')
}

export function isExternalLink(value: string): boolean {
  return /^(https?:\/\/|www\.)/i.test(value)
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function formatFullEmail(displayName: string, email: string): string {
  const name = displayName.trim()
  const address = email.trim()

  if (address === '') {
    return ''
  }

  if (name === '') {
    return address
  }

  if (emailPattern.test(name) || name.includes(',')) {
    return `"${name}" <${address}>`
  }

  return `${name} <${address}>`
}
