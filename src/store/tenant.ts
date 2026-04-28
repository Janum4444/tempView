import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import {mutations} from '@/graphql/mutations';
import { useAuthStore } from './auth';

export interface TenantForm {
  name: string
  displayName: string
  notificationName: string
  emailSenderAddress: string
  cognitoUserpoolId: string
  subdomain: string
  primaryColor?: string
  secondaryColor?: string
  logoUrl?: string
}

export const useTenantStore = defineStore('tenant', {
  state: () => ({
    isLoading: false,
    error: '',
    successMessage: '',
  }),
  getters: {
  },
  actions: {
    async uploadLogo(file: File) {
      try {
        this.isLoading = true
        this.error = ''

        const accessToken = useAuthStore().getAccessToken
        const apiDomain = import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN

        const res = await fetch(`${apiDomain}/tenants/logo`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`, // if needed
          },
          body: JSON.stringify({ tenantLogoKey: file.name }),
        })

        if (!res.ok) throw new Error('Failed to get presigned URL')

        const { presignedUrl } = await res.json()
        await this.uploadFileToS3(presignedUrl,file)
        const publicUrl = presignedUrl.split('?')[0]

        return publicUrl
      } catch (err: any) {
        this.error = err.message || 'Upload failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },
    async  uploadFileToS3(presignedUrl: string, file: File) {
      try {
        const mimeType = file.type;
        const response = await fetch(presignedUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': mimeType,
            'Access-Control-Allow-Origin': '*',
          },
        })
        if (!response.ok) {
          throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
        }
          } catch (error) {
        console.error('Error uploading file:', error);
      }
    },
    async createTenant(input: any) {
      try {
        this.isLoading = true
        this.error = ''
        this.successMessage = ''
        const response = await fetchRequest(mutations.CREATE_TENANT, { input })
        return response
      } catch (err: any) {
        this.error = err.message || 'Failed to create tenant'
        throw err
      } finally {
        this.isLoading = false
      }
    },
    async updateTenant(tenantId: string, tenantFormInput: any) {
        const response = await fetchRequest(
            mutations.UPDATE_TENANT,
            {
              id: tenantId,
              input: tenantFormInput
            }
          );
          
        if (response?.id) {
            // Success logic goes here
        } else {
            // failure logic goes here
        }
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
