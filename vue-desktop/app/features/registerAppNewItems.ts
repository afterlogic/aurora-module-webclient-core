import type { Router } from 'vue-router'

import { registerCalendarNewItem } from '@/features/calendar/registerNewItem'
import { registerContactsNewItem } from '@/features/contacts/registerNewItem'
import { registerMailNewItem } from '@/features/mail/registerNewItem'
import { registerMailNotesNewItem } from '@/features/mail-notes/registerNewItem'
import { registerOfficeDocumentNewItem } from '@/features/office-document-editor/registerNewItem'
import { registerTasksNewItem } from '@/features/tasks/registerNewItem'

export function registerAppNewItems(router: Router): void {
  registerMailNewItem(router)
  registerMailNotesNewItem(router)
  registerContactsNewItem(router)
  registerCalendarNewItem(router)
  registerTasksNewItem(router)
  registerOfficeDocumentNewItem(router)
}
