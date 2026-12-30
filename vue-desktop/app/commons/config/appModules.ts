/**
 * Frontend module registry. Hash routes and client module names are fixed on the frontend.
 * Set `enabled: false` to disable a module in the app regardless of appData availability.
 */
export const APP_MODULES = {
  mail: {
    clientModule: 'MailWebclient',
    hashRoute: 'mail',
    enabled: true,
  },
  contacts: {
    clientModule: 'ContactsWebclient',
    hashRoute: 'contacts',
    enabled: true,
  },
  calendar: {
    clientModule: 'CalendarWebclient',
    hashRoute: 'calendar',
    enabled: true,
  },
  tasks: {
    clientModule: 'Tasks',
    hashRoute: 'tasks',
    enabled: true,
  },
  files: {
    clientModule: 'FilesWebclient',
    hashRoute: 'files',
    enabled: true,
  },
  settings: {
    clientModule: 'SettingsWebclient',
    hashRoute: 'settings',
    enabled: true,
  },
  chat: {
    clientModule: 'RocketChatWebclient',
    hashRoute: 'chat',
    enabled: true,
  },
  'tenant-adminpanel': {
    clientModule: 'TenantAdminPanelWebclient',
    hashRoute: 'tenant-adminpanel',
    enabled: true,
  },
} as const

export type AppModuleId = keyof typeof APP_MODULES

/** Header tabs only — settings is rendered separately in the tabs bar. */
export const HEADER_MODULE_IDS = (
  Object.keys(APP_MODULES) as AppModuleId[]
).filter((moduleId) => moduleId !== 'settings')

export const CLIENT_MODULE_TO_APP_MODULE_ID = Object.fromEntries(
  (Object.entries(APP_MODULES) as Array<[AppModuleId, (typeof APP_MODULES)[AppModuleId]]>)
    .filter(([moduleId]) => moduleId !== 'settings')
    .map(([moduleId, config]) => [config.clientModule, moduleId]),
) as Record<string, AppModuleId>
