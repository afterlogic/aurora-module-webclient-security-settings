import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export async function postStandardResetPasswordMethod<Params extends Record<string, unknown>>(
  method: string,
  parameters: Params,
): Promise<unknown> {
  const response = await getAjax().post({
    module: 'StandardResetPassword',
    method,
    parameters,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('StandardResetPassword API request failed')
  }

  return response.Result
}
