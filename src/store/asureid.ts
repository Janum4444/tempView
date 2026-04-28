import { HttpResponse, CapacitorHttp } from '@capacitor/core'
import i18n from '@/locale/i18n'
import { useAuthStore } from './auth'
import { useAppStore } from './app'

export interface Error {
  message: String
  code: Number
}
export interface JsonResponse {
  status: Number
  json: Object
  error: Error
}
export const asureIdActions = {
  initiateSMSVerification: async (
    phoneNumber: string,
    username: string,
    sessionId: string
  ) => {
    const authStore = useAuthStore()
    const appStore = useAppStore()
    const authToken = await authStore.getAccessToken;
    const options = {
      url: `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/initiate-sms`,
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        phoneNumber: phoneNumber,
        username: username,
        sessionId: sessionId,
      },
    }

    const result: HttpResponse = await CapacitorHttp.post(options)
    if (result.status !== 204) {
      appStore.addError({
        message: result.data.message,
        name: 'initiateSMSVerification'
      })
      throw new Error(result.data.message)
    } else {
      return true
    }
  },
  validateSMSVerification: async (
    phoneNumber: string,
    username: string,
    code: string
  ) => {
    const authStore = useAuthStore()
    const appStore = useAppStore()
    const authToken = await authStore.getAccessToken;
    const options = {
      url: `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/verify-otp`,
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
      data: {
        phoneNumber: phoneNumber,
        username: username,
        clientId: import.meta.env.VITE_APP_CLIENT_ID,
        code: code,
      },
    }

    const result: HttpResponse = await CapacitorHttp.post(options)
    if (!result.data.verified) {
      appStore.addError({
        message: i18n.global.t('accountSecurity.incorrectVerification'),
        name: "validateSMSVerification"
      })
    }
    return result.data.verified
  },
  updateAccountInformation: async (userInfo) => {
    const authStore = useAuthStore()
    const id = authStore.userInfo['custom:asure'].userId
    const authToken = await authStore.getAccessToken;
    if (id) {
      const data = {
        firstName: userInfo.firstName,
        lastName: userInfo.lastName,
        email: userInfo.email,
      }
      const options = {
        url: `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/users/${id}/self`,
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        data,
      }
      try {
        const result: HttpResponse = await CapacitorHttp.patch(options)
        if (
          result?.data?.data?.errors ||
          result?.data?.errors ||
          result?.data?.data?.hasOwnProperty('errors') ||
          result?.data?.hasOwnProperty('errors')
        ) {
          const appStore = useAppStore()
          appStore.addError({
            message: i18n.global.t('unableToUpdateAccountSettings'),
            name: "validateSMSVerification"
          })
          appStore.addError({ message: i18n.global.t('unableToUpdateAccountSettings'), name: "updateAccountInformation" })
        }
        return result.data
      } catch (error) {
        console.error('Error in update request:', error)
      }
    } else {
      return null
    }
  },
}
