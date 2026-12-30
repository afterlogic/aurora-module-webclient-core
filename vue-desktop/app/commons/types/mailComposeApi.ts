import type { SaveFilesAsTempFileSourceItem } from '@/commons/queries/saveFilesAsTempFiles.mutation'

import type { ComposeAttachmentRouteItem, ComposeRouteData } from './composeRouteData'

export interface MailWebclientComposeApi {
  composeMessageWithData: (data: ComposeRouteData) => Promise<boolean>
  composeMessageWithAttachments: (files: ComposeAttachmentRouteItem[]) => Promise<boolean>
  composeMessageToAddresses: (toAddresses: string) => Promise<boolean>
  sendStorageFilesToCompose: (files: SaveFilesAsTempFileSourceItem[]) => Promise<boolean>
  attachContactVCard: (uuid: string, fileName?: string) => Promise<boolean>
  sendContactVCard: (
    uuid: string,
    displayName: string,
    email: string,
  ) => Promise<boolean>
}

declare global {
  interface Window {
    MailWebclientComposeApi?: MailWebclientComposeApi
  }
}
