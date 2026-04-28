<template>
  <img :src="imgUrl || 'https://ionicframework.com/docs/img/demos/avatar.svg'" />
  <button data-testid='uploadImage' class="btn btn-primary cloud" @click="uploadImage">{{ $t('uploadImage')}}</button>
  <input type="file" ref="fileInput" style="display: none" @change="handleFileUpload" accept="image/*">
</template>

<script lang="ts">
import { mapStores } from 'pinia'
import { useAuthStore } from '../../store/auth'

export default {
  name: "UploadImage",
  data() {
    return {
      imgUrl:''
    }
  },

  components: {
  },
  computed: {
    ...mapStores(useAuthStore),
  },
  methods:{
  uploadImage() {
    this.$refs.fileInput.click();
  },
  handleFileUpload(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
   this.imgUrl = e.target.result;
    };
    reader.readAsDataURL(file);
  }
},
}
</script>

<style scoped lang="scss">

.img-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  img {
    width: 6.25rem;
    height: 6.25rem;
    border-radius: 50%;
  }
  button {
    margin-top: 1.25rem;
  }
}

@media only screen and (max-width: 700px) {
  button{
    margin-top: 90px !important;
  }
}

</style>
