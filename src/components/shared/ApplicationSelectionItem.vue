<template>
    <div @click.self="onElementClick" :title="disabled ? 'Users in this organization are assigned to this application' : ''">
      <ion-checkbox :checked="checkboxStatus" @ionChange.stop.prevent="(event) => onCheckboxChange(event)" label-placement="end" :disabled="disabled">
       {{ label }}
      </ion-checkbox>
      <img class="icon-img" :src="icons[IconMap[id]]"></img>
    </div>
</template>
<script lang="ts">
import { defineComponent } from 'vue'
import { IonCheckbox } from '@ionic/vue'
import asure_id from '@/assets/svg/asure-central/asure_id.svg'
import asure_hr from '@/assets/svg/asure-central/asure_hr.svg'
import asure_payroll from '@/assets/svg/asure-central/asure_payroll.svg'
import asure_tlm from '@/assets/svg/asure-central/asure_tlm.svg'
import asure_treasury from '@/assets/svg/asure-central/asure_treasury.svg'
import asure_hireclick from '@/assets/svg/asure-central/asure_hireclick.svg'
import asure_tax from '@/assets/svg/asure-central/asure_tax.svg'
import asure_compliance from '@/assets/svg/asure-central/asure_compliance.svg'
import asure_central from '@/assets/svg/asure-central/asure_central.svg'
import asure_client from '@/assets/svg/asure-central/asure_client.svg'
import asure_integration from '@/assets/svg/asure-central/asure_integration.svg'
import my_asure from '@/assets/svg/asure-central/my_asure.svg'
import asure_account from '@/assets/svg/asure-central/asure_account.svg'
import asure_documents from '@/assets/svg/asure-central/asure_documents.svg'
import asure_taxportal from '@/assets/svg/asure-central/asure_taxportal.svg'
import { IconMap } from '@/common/Applications'

export default defineComponent({
  props: {
    label: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      required: true,
    },
    checked: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    id: {
      type: [String, Number],
      required: true,
    },
    isDisabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
       icons: {
        asure_id,
        asure_hr,
        asure_payroll,
        asure_tlm,
        asure_treasury,
        asure_hireclick,
        asure_tax,
        asure_compliance,
        asure_central,
        asure_client,
        asure_integration,
        my_asure,
        asure_account,
        asure_documents,
        asure_taxportal,
      },
      IconMap: IconMap,
      asure_account,
      asure_client,
      asure_compliance,
      asure_documents,
      asure_hr,
      asure_id,
      asure_integration,
      asure_hireclick,
      asure_payroll,
      asure_tax,
      asure_taxportal,
      asure_tlm,
      asure_treasury,
      my_asure,
      asure_central,
      checkboxStatus: false
    }
  },
  emits: ['update:checked', 'checkedChange'],
  methods: {
    onCheckboxChange(event: any) {
      event.stopPropagation() // prevent event bubbling
     this.checkboxStatus = event.target.checked // safe access
        this.$emit('checkedChange', this.id, this.checkboxStatus)
      
    },
    onElementClick() {
      // if disabled do nothing
      if (this.disabled) return
      this.checkboxStatus = !this.checkboxStatus
      // update props.checked and emit checkedChange
      this.$emit('checkedChange', this.id, this.checkboxStatus)
    }
  },
  mounted() {
    this.checkboxStatus = this.checked
  },
  components: {
    IonCheckbox,
  },
})
</script>
<style lang="scss" scoped>
ion-checkbox:focus {
  box-shadow: none !important;
}
div {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: .5rem 1rem;
  border-radius: 0.5rem;
  box-shadow: rgba(0, 0, 0, 0.2) 0px 3px 1px -2px, rgba(0, 0, 0, 0.14) 0px 2px 2px 0px, rgba(0, 0, 0, 0.12) 0px 1px 5px 0px;
  height: 100%;
}
img {
  width: auto;
  height: 51px;
}
</style>
