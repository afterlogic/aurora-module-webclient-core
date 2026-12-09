import { ref } from 'vue'

const localeGeneration = ref(0)

export function getLocaleGeneration(): typeof localeGeneration {
  return localeGeneration
}

export function bumpLocaleGeneration(): void {
  localeGeneration.value += 1
}
