import { useAuthStore } from "@/store/auth";

export interface IUserCredentialValidationRequest {
  username: string;
  password: string;
  applicationId: string;
  origin: string;
  midmarketHcmClientId: string;
  midmarketHcmServiceId: string;
  userAsureIdentityId?: string;
}

export interface IMigrateUserRequest {
    originalUsername: string;
    currentUsername: string;
    legacyUserId: string;
    userAsureIdentityId: string;
    applicationId: string;
    origin: string;
    midmarketHcmClientId: string;
    midmarketHcmServiceId: string;
    status: string;
}


export const genericAccountSettingsActions = {
    userCredentialValidation: async (requestBody: IUserCredentialValidationRequest): Promise<any> => {
      const authStore = useAuthStore();
        return await fetch(
          `${
            import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
          }/migrations/user-credentials-validation`,
          {
            method: 'POST',
            headers: {
               'x-asure-tenant-id': authStore.getTenantId
            },
            body: JSON.stringify(requestBody),
          }
        )
          .then((fetchedResponse) => {
            throw Promise.resolve(fetchedResponse.json())
          })
          .then((jsonResponse) => {
            return jsonResponse
          })
          .catch((error) => {
            return error
          })
      },

      getUserDetailsForAccountMerge: async (requestBody: IUserCredentialValidationRequest): Promise<any> => {
        const authStore = useAuthStore();
        return await fetch(
          `${
            import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
          }/migrations/user-detail`,
          {
            method: 'POST',
            headers: {
               'x-asure-tenant-id':  authStore.getTenantId
            },
            body: JSON.stringify(requestBody),
          }
        )
          .then((fetchedResponse) => {
            throw Promise.resolve(fetchedResponse.json())
          })
          .then((jsonResponse) => {
            return jsonResponse
          })
          .catch((error) => {
            return error
          })
      },
      migrateUser: async (requestBody: IMigrateUserRequest): Promise<any> => {
        const authStore = useAuthStore();
        return await fetch(
          `${
            import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
          }/migrations/migrate-user`,
          {
            method: 'POST',
            headers: {
               'x-asure-tenant-id': authStore.getTenantId
            },
            body: JSON.stringify(requestBody),
          }
        )
          .then((fetchedResponse) => {
            throw Promise.resolve(fetchedResponse.json())
          })
          .then((jsonResponse) => {
            return jsonResponse
          })
          .catch((error) => {
            return error
          })
      },
      getAllAccountMigrations: async (identityUserId: string, cursor?: string): Promise<any> => {
        const auth = useAuthStore();
        const authToken = await auth.getAccessToken;
        let URL = `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
          }/jit/account-migration/${identityUserId}/self`;
        if (cursor) {
          URL = `${URL}?cursor=${cursor}`
        }
        return await fetch(URL,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${authToken}`,
            }
          }
        )
          .then((fetchedResponse) => {
            throw Promise.resolve(fetchedResponse.json())
          })
          .then((jsonResponse) => {
            return jsonResponse
          })
          .catch((error) => {
            return error
          })
      },
}