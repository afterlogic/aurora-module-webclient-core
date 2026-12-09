import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { getHeaderModulesOrder, isAppModuleConfigured } from '@/commons/utils/appModules'
import type { AppModuleId } from '@/commons/config/appModules'

export type AppHeaderItemType = 'link' | 'dropdown' | 'badge'

export interface AppHeaderDropdownOption {
  id: string
  label: string
}

export interface AppHeaderItemState {
  itemKey: string
  moduleId: AppModuleId
  insertAfterModuleId?: AppModuleId
  type: AppHeaderItemType
  /** Translation key resolved at render time via `t()`. */
  linkTextKey: string
  /**
   * Literal label override (email-as-tab-name, custom tab title, public names).
   * When non-empty, wins over `linkTextKey` in header tab components.
   */
  linkText: string
  hash: string
  className: string
  visible: boolean
  unseenCount: number
  allowChangeTitle: boolean
  getInactiveTitle?: () => string
  excludedHashes: string[]
  dropdownOptions: AppHeaderDropdownOption[]
  selectedDropdownId: string
  onDropdownOptionSelect?: (optionId: string) => void
  onContextMenu?: (event: MouseEvent) => void
  /** Legacy `recivedAnim` — brief tab highlight (~500ms) when something is received/saved. */
  recivedAnim: boolean
}

const HEADER_RECEIVED_ANIM_MS = 500

export type AppHeaderItemRegistration = Pick<AppHeaderItemState, 'moduleId' | 'type'> &
  Partial<Omit<AppHeaderItemState, 'moduleId' | 'type'>>

export type AppHeaderSupplementalItemRegistration = Omit<
  AppHeaderItemRegistration,
  'moduleId'
> & {
  itemKey: string
  insertAfterModuleId: AppModuleId
  moduleId?: AppModuleId
}

function areDropdownOptionsEqual(
  left: AppHeaderDropdownOption[],
  right: AppHeaderDropdownOption[],
): boolean {
  if (left.length !== right.length) {
    return false
  }

  return left.every((option, index) => {
    const other = right[index]

    return option.id === other?.id && option.label === other?.label
  })
}

function isHeaderItemPatchEqual(
  current: AppHeaderItemState,
  patch: Partial<Omit<AppHeaderItemState, 'moduleId'>>,
): boolean {
  for (const key of Object.keys(patch) as Array<keyof typeof patch>) {
    const nextValue = patch[key]

    if (nextValue === undefined) {
      continue
    }

    if (key === 'dropdownOptions') {
      if (
        !areDropdownOptionsEqual(
          nextValue as AppHeaderDropdownOption[],
          current.dropdownOptions,
        )
      ) {
        return false
      }

      continue
    }

    if (key === 'getInactiveTitle' || key === 'onDropdownOptionSelect' || key === 'onContextMenu') {
      // Function identity is unstable; still apply when the field was missing.
      if (nextValue != null && current[key] == null) {
        return false
      }

      continue
    }

    if (nextValue !== current[key]) {
      return false
    }
  }

  return true
}

function createDefaultItem(
  registration: AppHeaderItemRegistration,
): AppHeaderItemState {
  return {
    itemKey: registration.itemKey ?? registration.moduleId,
    moduleId: registration.moduleId,
    insertAfterModuleId: registration.insertAfterModuleId,
    type: registration.type,
    linkTextKey: registration.linkTextKey ?? '',
    linkText: registration.linkText ?? '',
    hash: registration.hash ?? '',
    className: registration.className ?? registration.moduleId,
    visible: registration.visible ?? true,
    unseenCount: registration.unseenCount ?? 0,
    allowChangeTitle: registration.allowChangeTitle ?? false,
    getInactiveTitle: registration.getInactiveTitle,
    excludedHashes: registration.excludedHashes ?? [],
    dropdownOptions: registration.dropdownOptions ?? [],
    selectedDropdownId: registration.selectedDropdownId ?? '',
    onDropdownOptionSelect: registration.onDropdownOptionSelect,
    onContextMenu: registration.onContextMenu,
    recivedAnim: registration.recivedAnim ?? false,
  }
}

export const useAppHeaderStore = defineStore('appHeader', () => {
  const items = ref<Record<AppModuleId, AppHeaderItemState>>({} as Record<AppModuleId, AppHeaderItemState>)
  const supplementalItems = ref<Record<string, AppHeaderItemState>>({})
  const receivedAnimTimeoutIds = new Map<AppModuleId, ReturnType<typeof setTimeout>>()

  const sortedItems = computed(() => {
    const order = getHeaderModulesOrder()
    const result: AppHeaderItemState[] = []

    for (const moduleId of order) {
      const item = items.value[moduleId]

      if (item?.visible) {
        result.push(item)
      }

      for (const supplementalItem of Object.values(supplementalItems.value)) {
        if (supplementalItem.insertAfterModuleId === moduleId && supplementalItem.visible) {
          result.push(supplementalItem)
        }
      }
    }

    return result
  })

  const hasHeaderItems = computed(() => sortedItems.value.length > 0)

  function registerItem(registration: AppHeaderItemRegistration): void {
    if (!isAppModuleConfigured(registration.moduleId)) {
      return
    }

    const created = createDefaultItem(registration)
    const existing = items.value[registration.moduleId]

    // Locale re-registration must not wipe runtime badge / title state.
    if (existing) {
      created.unseenCount = existing.unseenCount
      created.allowChangeTitle = existing.allowChangeTitle
      created.getInactiveTitle = existing.getInactiveTitle
      created.recivedAnim = existing.recivedAnim

      if (registration.type === undefined) {
        created.type = existing.type
      }

      if (registration.dropdownOptions === undefined) {
        created.dropdownOptions = existing.dropdownOptions
        created.selectedDropdownId = existing.selectedDropdownId
        created.onDropdownOptionSelect = existing.onDropdownOptionSelect
      }
    }

    items.value[registration.moduleId] = created
  }

  function updateItem(
    moduleId: AppModuleId,
    patch: Partial<Omit<AppHeaderItemState, 'moduleId'>>,
  ): void {
    const current = items.value[moduleId]

    if (!current) {
      return
    }

    if (isHeaderItemPatchEqual(current, patch)) {
      return
    }

    // Replace the map so computed `sortedItems` / tab consumers always re-evaluate.
    items.value = {
      ...items.value,
      [moduleId]: {
        ...current,
        ...patch,
      },
    }
  }

  /**
   * Legacy `HeaderItemView.recivedAnim(true)` with `autoResetToFalse: 500`.
   * Briefly highlights the module tab in the header tabs bar.
   */
  function triggerReceivedAnim(moduleId: AppModuleId): void {
    const current = items.value[moduleId]

    if (!current) {
      return
    }

    const existingTimeoutId = receivedAnimTimeoutIds.get(moduleId)

    if (existingTimeoutId != null) {
      clearTimeout(existingTimeoutId)
    }

    // Replace the map (same as updateItem) so header tab consumers re-render reliably.
    items.value = {
      ...items.value,
      [moduleId]: {
        ...current,
        recivedAnim: true,
      },
    }

    const timeoutId = setTimeout(() => {
      receivedAnimTimeoutIds.delete(moduleId)
      const item = items.value[moduleId]

      if (!item) {
        return
      }

      items.value = {
        ...items.value,
        [moduleId]: {
          ...item,
          recivedAnim: false,
        },
      }
    }, HEADER_RECEIVED_ANIM_MS)

    receivedAnimTimeoutIds.set(moduleId, timeoutId)
  }

  function unregisterItem(moduleId: AppModuleId): void {
    const existingTimeoutId = receivedAnimTimeoutIds.get(moduleId)

    if (existingTimeoutId != null) {
      clearTimeout(existingTimeoutId)
      receivedAnimTimeoutIds.delete(moduleId)
    }

    const next = { ...items.value }
    delete next[moduleId]
    items.value = next
  }

  function registerSupplementalItem(registration: AppHeaderSupplementalItemRegistration): void {
    if (!isAppModuleConfigured(registration.insertAfterModuleId)) {
      return
    }

    supplementalItems.value = {
      ...supplementalItems.value,
      [registration.itemKey]: createDefaultItem({
        ...registration,
        moduleId: registration.moduleId ?? registration.insertAfterModuleId,
      }),
    }
  }

  function updateSupplementalItem(
    itemKey: string,
    patch: Partial<Omit<AppHeaderItemState, 'moduleId'>>,
  ): void {
    const current = supplementalItems.value[itemKey]

    if (!current) {
      return
    }

    if (isHeaderItemPatchEqual(current, patch)) {
      return
    }

    supplementalItems.value = {
      ...supplementalItems.value,
      [itemKey]: {
        ...current,
        ...patch,
      },
    }
  }

  function unregisterSupplementalItem(itemKey: string): void {
    const next = { ...supplementalItems.value }
    delete next[itemKey]
    supplementalItems.value = next
  }

  return {
    items,
    supplementalItems,
    sortedItems,
    hasHeaderItems,
    registerItem,
    registerSupplementalItem,
    updateItem,
    updateSupplementalItem,
    triggerReceivedAnim,
    unregisterItem,
    unregisterSupplementalItem,
  }
})
