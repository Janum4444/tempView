<script lang="ts" setup>
  import IntlTelInput from "intl-tel-input/vue/build/IntlTelInputWithUtils.mjs";
  import "intl-tel-input/styles";
  import { type Iso2 } from "intl-tel-input/data";
  import { onMounted,  ref, watch } from "vue";

  const defaultExcludedCountries: Iso2[] = import.meta.env.VITE_APP_EXCLUDED_ISO_3166_1_ALPHA2_COUNTRY_CODES.split(',') as Iso2[];

  const model = defineModel()

  const props = defineProps({
    placeholder: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    }
  });

  const emit = defineEmits([
    "changeNumber",
    "changeCountry",
    "changeValidity",
    "changeErrorCode",
    "changePristine",
  ]);
  const country = ref(null);
  const phoneNumber = ref(null);
  const isValid = ref(null);
  const isValidPrecise = ref(null);
  const errorCode = ref(null);
  const pristine = ref(true);

  const intlTelInputRef = ref(null);

  onMounted(() => {
    const instance = intlTelInputRef.value?.instance;

    phoneNumber.value = instance.getNumber();
    country.value = instance.getSelectedCountryData();
    isValid.value = instance.isValidNumber();
    errorCode.value = instance.getValidationError();

    // Ensure initial disabled state is applied to the underlying library
    if (instance && typeof instance.setDisabled === 'function') {
      instance.setDisabled(props.disabled === true);
    } else if (intlTelInputRef.value && typeof intlTelInputRef.value.setDisabled === 'function') {
      // Some wrapper exposes setDisabled on the wrapper
      intlTelInputRef.value.setDisabled(props.disabled === true);
    }

    emit('changeValidity', isValid.value);
    emit('changeErrorCode', errorCode.value);
  });

  // Watch for disabled prop changes and call the underlying instance setter
  watch(
    () => props.disabled,
    (val) => {
      const instance = intlTelInputRef.value?.instance;
      if (instance && typeof instance.setDisabled === 'function') {
        instance.setDisabled(val === true);
      } else if (intlTelInputRef.value && typeof intlTelInputRef.value.setDisabled === 'function') {
        intlTelInputRef.value.setDisabled(val === true);
      } else if (intlTelInputRef.value?.instance?.ui?.telInput) {
        // Fallback: set disabled attribute on the input element
        intlTelInputRef.value.instance.ui.telInput.disabled = val === true;
        if (intlTelInputRef.value.instance.ui.selectedCountry) {
          if (val) intlTelInputRef.value.instance.ui.selectedCountry.setAttribute('disabled', 'true');
          else intlTelInputRef.value.instance.ui.selectedCountry.removeAttribute('disabled');
        }
      }
    }
  );

  function handleChangeNumber(number: string) {
    const wasPristine = pristine.value;
    pristine.value = false;
    if (wasPristine) {
      emit('changePristine', pristine.value);
    }

    phoneNumber.value = number;
    emit('changeNumber', phoneNumber.value);

    // Keep validity in sync while typing so parents can block invalid partial input.
    isValid.value = intlTelInputRef.value?.instance?.isValidNumber?.() ?? false;
    emit('changeValidity', isValid.value);
  }

  function handleChangeCountry(countryData: any) {
    const wasPristine = pristine.value;
    pristine.value = false;
    if (wasPristine) {
      emit('changePristine', pristine.value);
    }

    country.value = countryData;
    emit('changeCountry', country.value);

    // Country changes can affect validity of the current number.
    isValid.value = intlTelInputRef.value?.instance?.isValidNumber?.() ?? false;
    emit('changeValidity', isValid.value);
  }

  function handleChangeValidity(valid: boolean) {
    isValid.value = intlTelInputRef.value?.instance.isValidNumber();
    emit('changeValidity', isValid.value);
  }

  function handleChangeErrorCode(code: number) {
    errorCode.value = code;
    emit('changeErrorCode', errorCode.value);
  }
</script>

<template>
  <IntlTelInput
    ref="intlTelInputRef"
    v-model="model"
    :disabled="props.disabled"
    :options="{
      initialCountry: 'US',
      excludedCountries: defaultExcludedCountries,
      placeholderNumberType: 'MOBILE',
      validationNumberTypes: ['MOBILE'],
      separateDialCode: false,
      formatAsYouType: true,
    }"
    @changeNumber="handleChangeNumber"
    @changeCountry="handleChangeCountry"
    @changeValidity="handleChangeValidity"
    @changeErrorCode="handleChangeErrorCode"
  />
</template>

<style scoped lang="scss">
:deep(.iti) {
  display: inline-block;
  --iti-border-color: var(--intl-input-border-color, #dddddd);
}

:deep(.iti input.iti__tel-input),
:deep(.iti input.iti__tel-input[type='text']),
:deep(.iti input.iti__tel-input[type='tel']) {
  box-sizing: border-box;
  padding: 0.5rem 1rem;
  border-width: 1px;
  border-style: solid;
  border-color: var(--intl-input-border-color, #dddddd) !important;
  border-radius: 4px;
  font-size: 0.875rem;
  min-height: 0 !important;
  outline: none !important;
  box-shadow: none !important;
}

:deep(.iti input.iti__tel-input:focus),
:deep(.iti input.iti__tel-input[type='text']:focus),
:deep(.iti input.iti__tel-input[type='tel']:focus),
:deep(.iti input.iti__tel-input:focus-visible),
:deep(.iti input.iti__tel-input[type='text']:focus-visible),
:deep(.iti input.iti__tel-input[type='tel']:focus-visible) {
  border-color: var(--intl-input-border-color, #dddddd) !important;
  outline: none !important;
  box-shadow: none !important;
}

:deep(.iti:focus-within input.iti__tel-input),
:deep(.iti:focus-within input.iti__tel-input[type='text']),
:deep(.iti:focus-within input.iti__tel-input[type='tel']) {
  border-color: var(--intl-input-border-color, #dddddd) !important;
}
</style>
