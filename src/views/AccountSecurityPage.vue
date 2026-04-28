<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <ion-breadcrumbs>
            <ion-breadcrumb> Security </ion-breadcrumb>
          </ion-breadcrumbs>
        </div>
        <ion-grid>
          <ion-row>
            <ion-col size="8" size-md="2.5" size-lg="2.5">
              <ion-card>
                <ion-card-header>
                  <ion-card-title>Default Policy</ion-card-title>
                </ion-card-header>
              </ion-card>
            </ion-col>
            <ion-col size="8" size-md="2.5" size-lg="2.5">
              <ion-card>
                <ion-card-header>
                  <ion-card-title>Default MFA Policy</ion-card-title>
                </ion-card-header>
              </ion-card>
            </ion-col>
            <ion-col size="8" size-md="3" size-lg="3">
              <ion-card>
                <ion-card-header>
                  <ion-card-title>MFA Policies</ion-card-title>
                </ion-card-header>
              </ion-card>
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
    </ion-content>
  </ion-page>
</template>
<script lang="ts">
export default {
  data() {
    return {}
  },
  components: {},
  computed: {},
  methods: {},
  async created() {},
}
</script>
<style scoped lang="scss"></style>
