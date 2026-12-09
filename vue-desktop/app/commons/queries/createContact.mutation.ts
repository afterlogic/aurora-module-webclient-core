import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { ContactsPrimaryEmail } from '@/commons/config/contacts'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export interface CreateContactFormValues {
  displayName: string
  email: string
  phone: string
  address: string
  skype: string
  facebook: string
}

export interface CreateContactParams {
  Contact: {
    PrimaryEmail: number
    FullName: string
    PersonalEmail: string
    PersonalPhone: string
    PersonalAddress: string
    Skype: string
    Facebook: string
    Storage: 'personal'
  }
}

export function buildCreateContactParams(values: CreateContactFormValues): CreateContactParams {
  return {
    Contact: {
      PrimaryEmail: ContactsPrimaryEmail.Personal,
      FullName: values.displayName,
      PersonalEmail: values.email,
      PersonalPhone: values.phone,
      PersonalAddress: values.address,
      Skype: values.skype,
      Facebook: values.facebook,
      Storage: 'personal',
    },
  }
}

async function postContactsMethod<Params extends Record<string, unknown>>(
  method: string,
  parameters: Params,
): Promise<unknown> {
  const response = await getAjax().post({
    module: 'Contacts',
    method,
    parameters,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('Contacts API request failed')
  }

  return response.Result
}

export function useCreateContactMutation() {
  return useMutation({
    mutationFn: (values: CreateContactFormValues) =>
      postContactsMethod(
        'CreateContact',
        buildCreateContactParams(values) as unknown as Record<string, unknown>,
      ),
  })
}
