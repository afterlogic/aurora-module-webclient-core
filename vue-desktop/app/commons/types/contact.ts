export interface ContactCardInfo {
  uuid: string
  email: string
  displayName: string
  firstName: string
  lastName: string
  nickName: string
  skype: string
  facebook: string
  personalEmail: string
  personalStreetAddress: string
  personalCity: string
  personalState: string
  personalZipCode: string
  personalCountry: string
  personalWeb: string
  personalFax: string
  personalPhone: string
  personalMobile: string
  businessEmail: string
  businessCompany: string
  businessDepartment: string
  businessJob: string
  businessOffice: string
  businessStreetAddress: string
  businessCity: string
  businessState: string
  businessZipCode: string
  businessCountry: string
  businessWeb: string
  businessFax: string
  businessPhone: string
  otherEmail: string
  otherBirthday: string
  otherNotes: string
}

export type ContactLookupState = ContactCardInfo | null | undefined
