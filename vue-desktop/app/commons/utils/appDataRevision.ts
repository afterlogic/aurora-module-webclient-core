import { ref } from 'vue'

const appDataRevision = ref(0)

export function notifyAppDataChanged(): void {
  appDataRevision.value += 1
}

export function getAppDataRevision(): typeof appDataRevision {
  return appDataRevision
}
