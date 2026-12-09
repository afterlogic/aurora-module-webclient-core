import { useMutation } from '@tanstack/vue-query'

import { postCoreMethod } from '../utils/coreApi'

export interface UpdateUserTimezoneParameters extends Record<string, unknown> {
  Timezone: string
}

export async function updateUserTimezone(
  timezone: string,
  signal?: AbortSignal,
): Promise<boolean> {
  const result = await postCoreMethod<UpdateUserTimezoneParameters>(
    'UpdateUserTimezone',
    { Timezone: timezone },
    signal,
  )

  return result === true
}

export function useUpdateUserTimezoneMutation() {
  return useMutation({
    mutationFn: (parameters: UpdateUserTimezoneParameters) =>
      updateUserTimezone(parameters.Timezone),
  })
}
