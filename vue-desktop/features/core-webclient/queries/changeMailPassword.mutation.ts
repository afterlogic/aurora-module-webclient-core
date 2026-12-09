import { useMutation } from '@tanstack/vue-query'

import { postMailMethod } from '@/features/mail/utils/mailApi'

export interface ChangeMailPasswordParameters extends Record<string, unknown> {
  AccountId: number
  CurrentPassword: string
  NewPassword: string
}

export function useChangeMailPasswordMutation() {
  return useMutation({
    mutationFn: (parameters: ChangeMailPasswordParameters) => postMailMethod('ChangePassword', parameters),
  })
}
