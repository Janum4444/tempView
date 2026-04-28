<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>{{ $t('createUser') }}</ion-title>
      <UserModalHeader slot="end" class="application-header-crumb" />
      <ion-button @click="cancel" fill="clear" slot="end">
        <ion-icon :icon="closeOutline" color="default" />
      </ion-button>
    </ion-toolbar>
  </ion-header>
  <ion-content>
    <ion-grid>
      <ion-row class="row">
        <ion-col size="8" size-md="2.25" size-lg="2.25" class="row-col">
          <ion-card class="pading-24">
            <ion-card-title class="padding-bottom-24">{{
              $t('applications')
            }}</ion-card-title>
            <ion-card-content class="ion-padding-top">
              <div class="application-main-container stretch-card">
                <ion-grid>
                  <ion-row>
                    <ion-col size="0.5">
                      <ion-icon
                        class="ion-padding-top"
                        :icon="informationCircleOutline"
                        color="primary"
                      >
                      </ion-icon>
                    </ion-col>
                    <ion-col size="7.5">
                      <div class="info-container">
                        <p>
                          {{ $t('applicationSelectionInfo') }}
                        </p>
                        <br />
                        <p>{{ $t('forEachSelectedApplication') }}</p>
                        <br />
                        <p>
                          {{ $t('OrganizationSelectInfo') }}
                        </p>
                        <br />
                        <p>
                          {{ $t('roleSelectionInfo') }}
                        </p>
                        <br />
                        <p>
                          {{ $t('userLimitaionInfo') }}
                        </p>
                      </div>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </div>
            </ion-card-content>
          </ion-card>
        </ion-col>
        <ion-col class="row-col" size="8" size-md="5.50" size-lg="5.50"
          ><ion-card>
            <ion-card-title>{{ $t('selectApplicationForThisUser') }}</ion-card-title>
            <ion-card-content>
              <ion-grid class="padding-top-32 ion-margin-left">
                <ion-row class="ion-justify-content-around gap-20">
                  <ApplicationSelectionItem
                    v-for="{ id, added, icon, label } in applications"
                    :label="label"
                    :key="id"
                    :icon="icon"
                    :checked="added"
                    :id="id"
                    @checkedChange="onChecked"
                  />
                </ion-row>
              </ion-grid>
            </ion-card-content>
          </ion-card>
        </ion-col>
      </ion-row>
    </ion-grid>
  </ion-content>
  <ion-footer>
    <ion-toolbar>
      <div class="btn-mobile-layout">
        <ion-button class="ion-margin-horizontal" @click="cancel" fill="clear">{{
          $t('cancel')
        }}</ion-button>
        <div class="d-flex flex-row">
          <ion-button class="ion-margin-horizontal" fill="outline"
            >Secondary Button</ion-button
          >
          <div v-tooltip="!isAnySelected ? $t('selectAtleastOneApplication') : ''">
            <ion-button
              :disabled="!isAnySelected"
              class="btn-next"
              fill="solid"
              @click="cancel"
            >
              {{ $t('next') }}
            </ion-button>
          </div>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>
<script>
import { closeOutline, informationCircleOutline } from 'ionicons/icons'
import { modalController } from '@ionic/vue'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
import UserModalHeader from '@/components/shared/UserModalHeader.vue'
import asure_client from '@/assets/images/asure-central/client-lifecycle.png'
import asure_integration from '@/assets/images/asure-central/integration-management.png'
import asure_documents from '@/assets/images/asure-central/document-management.png'
import asure_tax from '@/assets/images/asure-central/tax-management.png'
import asure_payroll from '@/assets/images/asure-central/mangrove-payroll.png'
import asure_hr from '@/assets/images/asure-central/advanced-hr.png'
import asure_treasury from '@/assets/images/asure-central/treasury.png'
import asure_tlm from '@/assets/images/asure-central/time-attendance.png'
import asure_compliance from '@/assets/images/asure-central/compliance.png'
import asure_id from '@/assets/images/asure-central/user-managment.png'
import asure_benefits from '@/assets/images/asure-central/benefits.png'
export default {
  components: { ApplicationSelectionItem, UserModalHeader },
  data() {
    return {
      closeOutline,
      informationCircleOutline,
      applications: [
        {
          id: 1,
          added: false,
          icon: asure_client,
          label: 'Client Lifecycle Management',
        },
        { id: 2, added: false, icon: asure_hr, label: 'HR Management' },
        {
          id: 3,
          added: false,
          icon: asure_integration,
          label: 'Integration Services',
        },
        {
          id: 4,
          added: false,
          icon: asure_payroll,
          label: 'Evolution Payroll',
        },
        { id: 5, added: false, icon: asure_id, label: 'User Management' },
        {
          id: 6,
          added: false,
          icon: asure_treasury,
          label: 'Treasury Management',
        },
        {
          id: 7,
          added: false,
          icon: asure_documents,
          label: 'Document Management',
        },
        { id: 8, added: false, icon: asure_tlm, label: 'Time and Attendance' },
        { id: 9, added: false, icon: asure_tax, label: 'Tax Management' },
        {
          id: 10,
          added: false,
          icon: asure_compliance,
          label: 'Compliance Management',
        },
        {
          id: 11,
          added: false,
          icon: asure_payroll,
          label: 'Mangrove Payroll',
        },
        {
          id: 12,
          added: false,
          icon: asure_benefits,
          label: 'Benefits Management',
        },
      ],
    }
  },
  computed: {
    isAnySelected() {

      return this.applications.some((app) => app.added)
    },
    selectedapplications() {
      return this.applications.filter((app) => app.added)
    },
  },
  methods: {
    async cancel() {
    // if the modal is open, dismiss it
      if (modalController.getTop()) {
        await modalController.dismiss({ role: 'cancel' })
      }
    },
    onChecked(id, checked) {

      this.applications[id - 1].added = checked


    },
  },
}
</script>
<style lang="scss" scoped>
.application-main-container {
  background-color: #00bcd41a;
  padding-inline: 0.5rem;
}
.row {
  gap: 2rem;
  .row-col {
    flex: 1 1 auto !important;
    max-width: unset !important;
  }
}
ion-card {
  padding: 2rem !important;
}
ion-icon {
  font-size: 1.375rem;
}
.info-container {
  padding: 1rem;
  color: #006c93;
  p {
    font-weight: 400;
    line-height: 1.375rem;
  }
}
.stretch-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.equal-height-row {
  align-items: stretch;
}
ion-card-title {
  font-size: 1.2rem;
}
.btn-next {
  background-color: #006c93;
  --box-shadow: none;
  color: white;
  padding-inline: 2.25rem;
  max-width: 8.75rem;
  border-radius: 0.1875rem;
}
.btn-next[disabled] {
  background-color: gray;
  --background: gray;
  --box-shadow: none;
  --color: white;
  opacity: 1;
}

.gap-20 {
  gap: 1.25rem;
}
.padding-top-32 {
  padding-top: 2rem;
}
.pading-24 {
  padding: 1.5rem !important;
}
.padding-bottom-24 {
  padding-bottom: 1.5rem;
}
.btn-mobile-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
@media screen and (max-width: 576px) {
  .btn-mobile-layout {
    display: flex;
    flex-direction: column-reverse;
    align-items: center;
    justify-content: center;
  }
  .application-header-crumb {
    display: none;
  }
}
</style>
