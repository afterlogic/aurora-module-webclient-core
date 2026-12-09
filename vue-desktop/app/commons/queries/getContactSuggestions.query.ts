import { useQuery } from '@tanstack/vue-query'
import { computed, ref, type Ref } from 'vue'

import {
  buildGetContactSuggestionsApiParams,
  MIN_CONTACT_SUGGEST_LENGTH,
  parseContactSuggestionsResult,
  type ContactSuggestionItem,
  type ContactSuggestionsParameters,
} from '@/commons/utils/contactSuggestions'

export { MIN_CONTACT_SUGGEST_LENGTH }

export function useGetContactSuggestionsQuery(
  search: Ref<string>,
  parameters: Ref<ContactSuggestionsParameters>,
  enabled: Ref<boolean>,
  forceEnabled: Ref<boolean> = ref(false),
) {
  const trimmedSearch = computed(() => search.value.trim())
  const apiParameters = computed(() =>
    buildGetContactSuggestionsApiParams(trimmedSearch.value, parameters.value),
  )

  const query = useQuery({
    queryKey: computed(() => ['Contacts', 'GetContactSuggestions', apiParameters.value]),
    enabled: computed(
      () =>
        forceEnabled.value ||
        (enabled.value && trimmedSearch.value.length >= MIN_CONTACT_SUGGEST_LENGTH),
    ),
  })

  const suggestions = computed((): ContactSuggestionItem[] => {
    if (query.data.value == null) {
      return []
    }

    return parseContactSuggestionsResult(query.data.value, parameters.value)
  })

  return {
    query,
    suggestions,
  }
}
