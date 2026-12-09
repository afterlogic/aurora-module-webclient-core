import { registerMailEmlFileViewExpand } from '@/features/mail-eml/registerMailEmlFileViewExpand'
import { registerMailTnefFileViewExpand } from '@/features/mail-tnef/registerMailTnefFileViewExpand'
import { registerMailZipFileViewExpand } from '@/features/mail-zip/registerMailZipFileViewExpand'

export function registerFileViewExpandIntegrations(): void {
  registerMailZipFileViewExpand()
  registerMailTnefFileViewExpand()
  registerMailEmlFileViewExpand()
}
