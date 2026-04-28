import { defineStore } from 'pinia'
import { useAuthStore } from './auth';
import { genericAccountSettingsActions, IMigrateUserRequest, IUserCredentialValidationRequest } from './generic/accountSettings';
import { useAppStore } from './app';
import { toastController } from '@ionic/vue';
import { formatDate } from '@/utils/utils';


const MIGRATION_STATUSES = {
    "IN PROGRESS": "inProgress",
    "COMPLETED": "complete",
    "ALERT": "alert"
}
export const useAccountSettingsStore = defineStore('accountSettings', {
    state: () => ({
        mergedAccountList: []
    }),
    getters: {
        getAccountMerges: (state) => state.mergedAccountList,
        getStatusCounts: (state) => {
            const progressCount = state.mergedAccountList?.filter((obj) => obj.status === MIGRATION_STATUSES['IN PROGRESS'])?.length;
            const completeCount = state.mergedAccountList?.filter((obj) => obj.status === MIGRATION_STATUSES.COMPLETED)?.length;
            const alertCount = state.mergedAccountList?.filter((obj) => obj.status === MIGRATION_STATUSES.ALERT)?.length
            return {
                inProgress: progressCount,
                complete: completeCount,
                alert: alertCount
            }
        }
    },
    actions: {
        async initiateAccountMerge(request: IUserCredentialValidationRequest) {
            const appStore = useAppStore();
            appStore.setLoading(true);
            const response = await genericAccountSettingsActions.userCredentialValidation(request);
            if (response.isVerified) {
                const userDetails = await genericAccountSettingsActions.getUserDetailsForAccountMerge(request);
                if (userDetails?.legacyUser) {
                    const migrateUserRequest: IMigrateUserRequest = {
                        originalUsername: userDetails.legacyUser.username,
                        currentUsername: request.username,
                        legacyUserId: userDetails.legacyUser.id,
                        userAsureIdentityId: request.userAsureIdentityId, // This should be passed from the request
                        applicationId: request.applicationId,
                        origin: request.origin,
                        midmarketHcmClientId: request.midmarketHcmClientId,
                        midmarketHcmServiceId: request.midmarketHcmServiceId,
                        status: 'IN-PROGRESS',
                    }
                    const migrateResponse = await genericAccountSettingsActions.migrateUser(migrateUserRequest);
                    if (migrateResponse?.statusCode === 200) {
                        appStore.setLoading(false);
                        return {
                            ...request,
                            ...migrateUserRequest
                        };
                    } else {
                        await toastController.create({
                            message: migrateResponse?.developerMessage || 'Account Merge Failed Please try again ...',
                            duration: 3000
                        })
                    }
                } else {
                    await toastController.create({
                        message: response?.developerMessage || 'User details not found for account merge' ,
                        duration: 3000
                    })
                }
            } else {
                await toastController.create({
                    message: response?.developerMessage || 'User Credential Validation Failed' ,
                    duration: 3000
                });
            }
            appStore.setLoading(false);
            return response
        },
        async getAllAccountMigrations(cursor?: string) {
            try {
                const authStore = useAuthStore();
                const uuid = authStore.getAsureUserId;
                const response = await genericAccountSettingsActions.getAllAccountMigrations(uuid, cursor);
                const resultsList = response?.results || [];
                const applicationMapping = authStore.getApplicationsMapping;
                this.mergedAccountList = resultsList.map((obj) => ({
                    id: obj.id,
                    applicationId: applicationMapping ? applicationMapping[obj.applicationId]?.displayName || obj.applicationId : obj.applicationId,
                    applicationUsername: obj.applicationUsername,
                    status: MIGRATION_STATUSES[obj.migrationStatus],
                    mergeDate: obj.updatedAt ? formatDate(obj.updatedAt) : '',
                    domain: obj.originUri
                }))
            } catch (e) {
                await toastController.create({
                    message: e?.developerMessage || 'Failed to fetch account migrations',
                    duration: 3000
                });
            }
        },
    },
})
