<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>{{ $t('additionalUserInformation') }}</ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <template
        v-for="(org, index) in oneSetupForAllVT
          ? [virtualTenantOrganizations[0]]
          : virtualTenantOrganizations"
        :key="org?.id"
      >
        <h1 v-if="!oneSetupForAllVT">{{ org.displayName }}</h1>
        <ion-list v-if="userData && userData.length > 0">
          <ion-item
            v-for="data in userData.filter(
              (d) => d.virtualTenantId === org.virtualTenantId
            )"
            :key="data.key + '_' + data.virtualTenantId + '_' + data.valueType"
          >
            <!-- BOOLEAN -->
            <ion-checkbox
              v-if="data.valueType === 'boolean'"
              v-model="data.value"
              @ionChange="updateData"
              >{{ AdditionalUserInformation[data.key] }}</ion-checkbox
            >

            <!-- ENUM -->
            <template v-else-if="isEnum(data)">
              <ion-label slot="start">
                {{ AdditionalUserInformation[data.key] }}
              </ion-label>
              <select
                v-model="data.value"
                @change="updateData"
                slot="end"
              >
                <option
                  v-for="(option, index) in data.allowedValues"
                  :key="index"
                  :value="option"
                >
                  {{ option }}
                </option>
              </select>
            </template>

            <!-- FALLBACK (string/unknown) -->
            <template v-else>
              <ion-label slot="start">
                {{ AdditionalUserInformation[data.key] || data.key }}
              </ion-label>
              <input
                slot="end"
                type="text"
                :value="String(data.value ?? '')"
                @input="(ev) => { data.value = (ev.target as HTMLInputElement).value; updateData() }"
                style="width:70%; padding:0.25rem;"
              />
            </template>
          </ion-item>
        </ion-list>
        <div
          class="info-box"
          v-if="
            userData.filter((d) => d.virtualTenantId === org.virtualTenantId).length == 0
          "
        >
          <p>{{ $t('additionalInfoNote') }}</p>
        </div>
      </template>
      <!-- Only show checkbox if allowedValues are the same for all VTs -->
      <div v-if="virtualTenantOrganizations.length > 1 && !hideOneSetupForAllVT">
        <ion-checkbox v-model="oneSetupForAllVT" labelPlacement="end">
          Use this information for all organizations
        </ion-checkbox>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonList,
  IonItem,
  IonCheckbox,
  IonLabel,
} from '@ionic/vue'
import { useApplicationStore } from '@/store/applications'
import { onMounted, ref } from 'vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useAppStore } from '@/store/app'
import { AdditionalUserInformation } from '@/common/enums'

const props = defineProps({
  application: { type: String, required: true },
  existingData: { type: Object, default: () => ({}) },
})

const appStore = useAppStore()
const metadata = ref(null)
const userData = ref<any[]>([])
const isApplicationEVO = ref(false)
const virtualTenantOrganizations = ref<any[]>([])
const oneSetupForAllVT = ref(true)
const hideOneSetupForAllVT = ref(false)
const emit = defineEmits(['updateAdditionalInfo'])

// Treat anything with allowedValues as enum (covers transient "string" type)
const isEnum = (d: any) =>
  d?.valueType === 'enum' || (Array.isArray(d?.allowedValues) && d.allowedValues.length > 0)

const updateData = () => {
  if (oneSetupForAllVT.value && virtualTenantOrganizations.value.length > 1) {
    const firstVTId = virtualTenantOrganizations.value[0]?.virtualTenantId
    const firstVTData = userData.value.filter((d) => d.virtualTenantId === firstVTId)
    virtualTenantOrganizations.value.forEach((vtOrg) => {
      if (vtOrg.virtualTenantId !== firstVTId) {
        userData.value = userData.value.map((d) => {
          if (d.virtualTenantId === vtOrg.virtualTenantId) {
            const match = firstVTData.find((fd) => fd.key === d.key)
            if (match) return { ...d, value: match.value }
          }
          return d
        })
      }
    })
  }
  emit('updateAdditionalInfo', userData.value)
}

onMounted(async () => {
  appStore.setLoading(true)
  const applicationStore = useApplicationStore()
  const isClassic = applicationStore.applicationIsClassic(props.application)

  if (isClassic) {
    const userStore = useUserCreationStore()
    virtualTenantOrganizations.value =
      userStore.getOrganizationsSortedByVirtualTenantIds(props.application)

    // Build a simple key->value map from existingData, regardless of shape
    const rawExisting = userStore.getApplicationMetaDataById(props.application)
    const existingValueMap: Record<string, any> =
      Array.isArray(rawExisting)
        ? rawExisting.reduce((m: any, a: any) => { if (a?.key) m[a.key] = a.value; return m }, {})
        : (rawExisting && typeof rawExisting === 'object' ? { ...rawExisting } : {})

    userData.value = []

    // ALWAYS fetch attribute definitions per VT and overlay values/defaults
    for (const vtOrg of virtualTenantOrganizations.value) {
      try {
        const response = await applicationStore.fetchApplicationMetaData(props.application, vtOrg)
        const attributes = Array.isArray(response?.attributes) ? response.attributes : []

        const fetched = attributes.map((a: any) => {
          const base = {
            ...a,
            id: `${a.key}_${vtOrg.virtualTenantId}`,
            attributeName: a.key,
            virtualTenantId: vtOrg.virtualTenantId,
          }
          const existing = Object.prototype.hasOwnProperty.call(existingValueMap, a.key)
            ? existingValueMap[a.key]
            : undefined

          const value =
            existing !== undefined
              ? existing
              : (a.defaultValue ??
                 (a.valueType === 'boolean'
                   ? false
                   : a.valueType === 'enum' && Array.isArray(a.allowedValues)
                   ? a.allowedValues[0]
                   : ''))

          return { ...base, value }
        })

        userData.value.push(...fetched)
      } catch {
        // swallow per-VT fetch failure to avoid blocking others
      }
    }
  }

  emit('updateAdditionalInfo', userData.value)

  // Keep oneSetupForAllVT only if all VTs have same allowedValues and values
  if (virtualTenantOrganizations.value.length > 1) {
    const keys = [...new Set(userData.value.map((d) => d.key))]
    let allSame = true
    let allowedValuesSame = true
    for (const key of keys) {
      const items = userData.value.filter((d) => d.key === key)
      const values = items.map((d) => d.value)
      if (values.length > 1 && values.some((v) => v !== values[0])) {
        allSame = false
        break
      }
      const avs = items.map((d) => JSON.stringify(d.allowedValues || []))
      if (avs.length > 1 && avs.some((v, i, arr) => arr.some((o, j) => i !== j && v !== o))) {
        allowedValuesSame = false
        break
      }
    }
    if (!allSame || !allowedValuesSame) {
      oneSetupForAllVT.value = false
      hideOneSetupForAllVT.value = true
    } else {
      hideOneSetupForAllVT.value = false
    }
  }

  appStore.setLoading(false)
})

defineExpose({
  updateData,
  oneSetupForAllVT,
  hideOneSetupForAllVT,
})
</script>

<style scoped lang="scss">
ion-grid {
  --ion-grid-gap: 1rem;
}
ion-modal.xxlarge ion-content ion-col {
  padding: 0 !important;
}
ion-modal.xxlarge ion-content ion-col:first-child {
  padding-right: 2rem !important;
}
select {
  margin-bottom: 0;
  padding: 0.25rem;
  width: 70%;
}

.info-box {
  padding: 1rem;
  background-color: rgb(0, 188, 212, 0.1);
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  font-size: 1.25rem;
  color: #005b7a;
}
.info-box p {
  font-size: 1rem;
}
.info-box p {
  display: inline-block;
  margin-bottom: 1.5rem;
}
</style>
