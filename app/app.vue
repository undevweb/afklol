<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
<script setup lang="ts">

import {useUserStore} from "~/stores/UserStore";

const userStore = useUserStore();

onMounted(async () => {
  if(import.meta.client){
    await userStore.loadMe();
  }
});

</script>

