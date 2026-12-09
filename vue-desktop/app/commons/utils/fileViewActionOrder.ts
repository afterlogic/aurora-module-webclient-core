import type { FileViewActionId } from '../types/fileViewItem'

export function getFileViewFirstAction(actions: FileViewActionId[]): FileViewActionId | '' {
  if (actions.length > 1) {
    return actions[0] ?? ''
  }

  return ''
}

export function getFileViewSecondAction(actions: FileViewActionId[]): FileViewActionId | '' {
  if (actions.length === 1) {
    return actions[0] ?? ''
  }

  if (actions.length > 1) {
    return actions[1] ?? ''
  }

  return ''
}
