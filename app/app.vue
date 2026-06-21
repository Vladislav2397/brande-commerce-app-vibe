<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@features/auth/model/useAuth'

const { fetchUser } = useAuth()

onMounted(() => {
  fetchUser()
})
</script>
